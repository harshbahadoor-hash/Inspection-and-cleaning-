import { escapeHtml } from "../utils/escape-html.js";
import { sanitizePdfText } from "./pdf-labels.js";

function esc(str) {
  return escapeHtml(String(str || ""));
}

/**
 * Build printable HTML document for checklist + photos (browser print fallback).
 */
export function buildChecklistPrintHtml(payload, photoEntries) {
  const sections = (payload.sections || [])
    .map((sec) => {
      const rows = (sec.items || [])
        .map(
          (item) => `
        <tr class="${item.bad ? "bad" : ""}">
          <td>${esc(item.valueLabel)}</td>
          <td>${esc(item.text)}</td>
          <td>${esc(item.note)}</td>
          <td>${(item.photoIds || []).length ? "📷 " + item.photoIds.length : ""}</td>
        </tr>`
        )
        .join("");
      return `
      <section class="sec">
        <h2>${esc(sec.title)}</h2>
        ${sec.cue ? `<p class="cue">${esc(sec.cue)}</p>` : ""}
        <table><thead><tr><th>Status</th><th>Item</th><th>Notes</th><th>Photos</th></tr></thead>
        <tbody>${rows}</tbody></table>
      </section>`;
    })
    .join("");

  const footer = (payload.footer || [])
    .map((ff) => `<p><strong>${esc(ff.title)}:</strong> ${esc(ff.valueLabel || ff.value)}${ff.note ? "<br><span class='hint'>" + esc(ff.note) + "</span>" : ""}</p>`)
    .join("");

  const photos = (photoEntries || [])
    .map((entry, i) => {
      const src = entry.record && (entry.record.dataUrl || entry.record.thumbDataUrl);
      return `
      <section class="photo-page">
        <h3>Photo ${i + 1} of ${photoEntries.length}</h3>
        <p class="hint">${esc(entry.sectionTitle)} · ${esc(entry.itemText)}</p>
        ${entry.note ? `<p>${esc(entry.note)}</p>` : ""}
        ${src ? `<img src="${src}" alt="Evidence" />` : `<p class="missing">Photo unavailable</p>`}
      </section>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"/>
<title>${esc(payload.title)} · ${esc(payload.sessionKey)}</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 24px; color: #111; }
  h1 { margin: 0 0 8px; color: #0b3d2e; }
  .meta { color: #444; font-size: 14px; margin-bottom: 20px; }
  .sec { margin-bottom: 24px; break-inside: avoid; }
  .sec h2 { background: #0b3d2e; color: #fff; padding: 8px 12px; margin: 0 0 8px; font-size: 15px; }
  .cue { font-size: 13px; color: #555; margin: 0 0 8px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #f4f4f4; }
  tr.bad td:first-child { color: #b91c1c; font-weight: 700; }
  .photo-page { break-before: page; margin-top: 24px; }
  .photo-page img { max-width: 100%; max-height: 80vh; border: 1px solid #ddd; }
  .missing { color: #b91c1c; }
  .hint { color: #666; font-size: 13px; }
  @media print { .no-print { display: none; } body { margin: 12px; } }
</style>
</head><body>
  <div class="no-print" style="margin-bottom:16px">
    <button onclick="window.print()">Print / Save PDF</button>
  </div>
  <h1>${esc(payload.title)}</h1>
  <div class="meta">
    ${esc(payload.store.name)} · Session ${esc(payload.sessionKey)}<br/>
    Generated ${esc((payload.generatedAt || "").slice(0, 16).replace("T", " "))}
    ${payload.meta.inspector || payload.meta.staffName ? "<br/>Inspector: " + esc(payload.meta.inspector || payload.meta.staffName) : ""}
    ${payload.meta.shift ? " · Shift: " + esc(payload.meta.shift) : ""}
    ${payload.meta.total != null ? "<br/>Score: " + esc(payload.meta.total) + "/" + esc(payload.meta.scoreMax) : ""}
  </div>
  ${footer ? `<section class="sec"><h2>Additional</h2>${footer}</section>` : ""}
  ${sections}
  ${photos ? `<h2 style="break-before:page;margin-top:32px">Photo evidence</h2>${photos}` : ""}
</body></html>`;
}

export function openPrintHtml(html) {
  const w = window.open("", "_blank", "noopener");
  if (!w) {
    throw new Error("Popup blocked — allow popups for print preview");
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
}
