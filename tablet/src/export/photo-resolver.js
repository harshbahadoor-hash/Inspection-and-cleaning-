/** Batch-resolve photo IDs from IndexedDB records (browser) or injected map (tests) */

const PHOTO_PDF_BATCH = 5;

export function collectPhotoIdsFromPayload(payload, maxTotal) {
  maxTotal = maxTotal || 60;
  const seen = new Set();
  const ordered = [];
  (payload.sections || []).forEach((sec) => {
    (sec.items || []).forEach((item) => {
      (item.photoIds || []).forEach((id) => {
        if (!id || seen.has(id)) return;
        seen.add(id);
        ordered.push({ id, itemId: item.id, sectionTitle: sec.title, itemText: item.text, note: item.note });
      });
    });
  });
  return ordered.slice(0, maxTotal);
}

export async function resolvePhotos(entries, getPhotoRecord, opts) {
  opts = opts || {};
  const out = [];
  const yieldFn = opts.yieldFn || (() => Promise.resolve());
  for (let i = 0; i < entries.length; i += PHOTO_PDF_BATCH) {
    const batch = entries.slice(i, i + PHOTO_PDF_BATCH);
    for (const entry of batch) {
      let record = null;
      try {
        record = await getPhotoRecord(entry.id);
      } catch (e) {
        console.warn("photo resolve failed", entry.id, e);
      }
      out.push({
        ...entry,
        record,
        missing: !record,
      });
    }
    await yieldFn();
  }
  return out;
}

export function dataUrlToUint8(dataUrl) {
  const parts = String(dataUrl || "").split(",");
  const b64 = parts[1] || "";
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function dataUrlMime(dataUrl) {
  const m = String(dataUrl || "").match(/^data:([^;,]+)/);
  return m ? m[1].toLowerCase() : "image/jpeg";
}

/** Embed JPEG or PNG bytes into pdf-lib document */
export async function embedPhotoInPdf(pdfDoc, dataUrl) {
  const bytes = dataUrlToUint8(dataUrl);
  const mime = dataUrlMime(dataUrl);
  if (mime.includes("png")) return pdfDoc.embedPng(bytes);
  return pdfDoc.embedJpg(bytes);
}

export function jpegDimensions(dataUrl) {
  return new Promise((resolve) => {
    if (typeof Image === "undefined") {
      resolve({ width: 800, height: 600 });
      return;
    }
    const img = new Image();
    img.onload = () => resolve({ width: img.width || 800, height: img.height || 600 });
    img.onerror = () => resolve({ width: 800, height: 600 });
    img.src = dataUrl;
  });
}
