import { sanitizePdfText } from "./pdf-labels.js";
import { embedPhotoInPdf, jpegDimensions } from "./photo-resolver.js";

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 48;
const FOOTER_H = 28;
const LINE = 13;
const HEADER_COLOR = { r: 0.043, g: 0.239, b: 0.18 };

function wrapLines(text, maxChars) {
  text = sanitizePdfText(text, 5000);
  if (!text) return [""];
  const words = text.split(" ");
  const lines = [];
  let line = "";
  words.forEach((w) => {
    const next = line ? line + " " + w : w;
    if (next.length > maxChars) {
      if (line) lines.push(line);
      line = w.length > maxChars ? w.slice(0, maxChars) : w;
    } else {
      line = next;
    }
  });
  if (line) lines.push(line);
  return lines;
}

/**
 * @param {object} payload
 * @param {Array} photoEntries - from resolvePhotos()
 * @param {object} PDFLib - pdf-lib module (PDFDocument, StandardFonts, rgb)
 * @param {object} [hooks] - { onProgress(n, total) }
 */
export async function renderChecklistPdf(payload, photoEntries, PDFLib, hooks) {
  hooks = hooks || {};
  const { PDFDocument, StandardFonts, rgb } = PDFLib;
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  let page = pdfDoc.addPage([PAGE_W, PAGE_H]);
  let y = PAGE_H - MARGIN;
  let pageNum = 1;

  function footer() {
    const ft = sanitizePdfText(
      `Page ${pageNum} · ${payload.store.name} · ${payload.sessionKey} · Store Inspection`,
      120
    );
    page.drawText(ft, { x: MARGIN, y: 20, size: 8, font, color: rgb(0.4, 0.4, 0.4) });
  }

  function newPage() {
    footer();
    page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    pageNum += 1;
    y = PAGE_H - MARGIN;
  }

  function ensureSpace(need) {
    if (y - need < MARGIN + FOOTER_H) newPage();
  }

  function drawText(text, x, size, bold, color) {
    page.drawText(sanitizePdfText(text, 500), {
      x,
      y,
      size,
      font: bold ? fontBold : font,
      color: color || rgb(0, 0, 0),
    });
    y -= size + 4;
  }

  function drawSectionBar(title) {
    ensureSpace(28);
    page.drawRectangle({
      x: MARGIN,
      y: y - 4,
      width: PAGE_W - MARGIN * 2,
      height: 20,
      color: rgb(HEADER_COLOR.r, HEADER_COLOR.g, HEADER_COLOR.b),
    });
    page.drawText(sanitizePdfText(title, 80), {
      x: MARGIN + 8,
      y: y,
      size: 11,
      font: fontBold,
      color: rgb(1, 1, 1),
    });
    y -= 26;
  }

  // Cover
  drawText(payload.title, MARGIN, 18, true);
  drawText(payload.store.name + (payload.store.storeId ? " · ID " + payload.store.storeId : ""), MARGIN, 11, false);
  drawText("Session: " + payload.sessionKey, MARGIN, 11, false);
  drawText("Generated: " + (payload.generatedAt || "").slice(0, 19).replace("T", " "), MARGIN, 11, false);
  if (payload.meta.inspector || payload.meta.staffName) {
    drawText("Inspector: " + (payload.meta.inspector || payload.meta.staffName), MARGIN, 11, false);
  }
  if (payload.meta.shift) drawText("Shift: " + payload.meta.shift, MARGIN, 11, false);
  if (payload.meta.total != null && payload.meta.scoreMax) {
    drawText("Score: " + payload.meta.total + " / " + payload.meta.scoreMax, MARGIN, 11, false);
  }
  if (payload.meta.progress) drawText("Progress: " + payload.meta.progress + "%", MARGIN, 11, false);
  if (payload.meta.sessionNote) drawText("Note: " + payload.meta.sessionNote, MARGIN, 11, false);
  if (payload.meta.summary) {
    y -= 4;
    wrapLines(payload.meta.summary, 70).forEach((ln) => {
      ensureSpace(LINE);
      drawText(ln, MARGIN, 10, false);
    });
  }
  y -= 8;

  // Sections table
  (payload.sections || []).forEach((sec) => {
    drawSectionBar(sec.title + (sec.cue ? " — " + sec.cue : ""));
    (sec.items || []).forEach((item, idx) => {
      const statusColor =
        item.bad || item.valueLabel === "CRITICAL" || item.valueLabel === "FAIL"
          ? rgb(0.75, 0.1, 0.1)
          : item.valueLabel === "PASS" || item.valueLabel === "DONE"
            ? rgb(0.08, 0.45, 0.28)
            : rgb(0.2, 0.2, 0.2);
      ensureSpace(LINE * 2);
      const num = String(idx + 1) + ".";
      page.drawText(num, { x: MARGIN, y, size: 9, font, color: rgb(0.3, 0.3, 0.3) });
      const textLines = wrapLines(item.text, 58);
      textLines.forEach((ln, li) => {
        if (li > 0) {
          ensureSpace(LINE);
        }
        page.drawText(ln, { x: MARGIN + 18, y, size: 10, font: fontBold, color: rgb(0, 0, 0) });
        if (li === 0) {
          page.drawText(sanitizePdfText(item.valueLabel, 20), {
            x: PAGE_W - MARGIN - 72,
            y,
            size: 10,
            font: fontBold,
            color: statusColor,
          });
          const photoCount = (item.photoIds || []).length;
          if (photoCount) {
            page.drawText(photoCount + " photo" + (photoCount > 1 ? "s" : ""), {
              x: PAGE_W - MARGIN - 52,
              y,
              size: 8,
              font,
              color: rgb(0.3, 0.3, 0.3),
            });
          }
        }
        y -= LINE;
      });
      if (item.note) {
        ensureSpace(LINE);
        wrapLines("Note: " + item.note, 65).forEach((ln) => {
          page.drawText(ln, { x: MARGIN + 18, y, size: 9, font, color: rgb(0.35, 0.35, 0.35) });
          y -= LINE - 2;
        });
      }
      y -= 2;
    });
    y -= 6;
  });

  // Footer fields
  if ((payload.footer || []).length) {
    drawSectionBar("Additional responses");
    (payload.footer || []).forEach((ff) => {
      ensureSpace(LINE * 2);
      drawText(ff.title + ": " + (ff.valueLabel || ff.value || "—"), MARGIN, 10, true);
      if (ff.note) {
        wrapLines(ff.note, 70).forEach((ln) => {
          ensureSpace(LINE);
          drawText(ln, MARGIN + 12, 9, false);
        });
      }
    });
  }

  // Photo appendix
  if (payload.options.includePhotos !== false && photoEntries.length) {
    newPage();
    drawSectionBar("Photo evidence appendix");
    let pi = 0;
    for (const entry of photoEntries) {
      pi += 1;
      if (hooks.onProgress) hooks.onProgress(pi, photoEntries.length);
      newPage();
      drawText("Photo " + pi + " of " + photoEntries.length, MARGIN, 12, true);
      drawText(sanitizePdfText(entry.sectionTitle + " · " + entry.itemText, 100), MARGIN, 10, false);
      if (entry.note) drawText("Note: " + sanitizePdfText(entry.note, 200), MARGIN, 9, false);
      if (entry.record && entry.record.createdAt) {
        drawText("Captured: " + entry.record.createdAt.slice(0, 16).replace("T", " "), MARGIN, 8, false);
      }
      y -= 6;
      if (entry.missing || !entry.record || !entry.record.dataUrl) {
        drawText("[Photo unavailable — ID " + entry.id + "]", MARGIN, 10, false, rgb(0.6, 0.2, 0.2));
        continue;
      }
      try {
        const img = await embedPhotoInPdf(pdfDoc, entry.record.dataUrl);
        const dims = await jpegDimensions(entry.record.dataUrl);
        const maxW = PAGE_W - MARGIN * 2;
        const maxH = y - MARGIN - FOOTER_H;
        let w = dims.width;
        let h = dims.height;
        const scale = Math.min(maxW / w, maxH / h, 1);
        w *= scale;
        h *= scale;
        ensureSpace(h + 10);
        page.drawImage(img, { x: MARGIN, y: y - h, width: w, height: h });
        y -= h + 12;
      } catch (e) {
        console.warn("PDF embed photo failed", entry.id, e);
        drawText("[Photo embed failed]", MARGIN, 10, false, rgb(0.6, 0.2, 0.2));
      }
    }
  }

  footer();
  return pdfDoc.save();
}
