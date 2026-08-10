/**
 * Checklist PDF export — load after app.js and vendor/pdf-lib.min.js
 * Attaches window.StoreChecklistPdf
 */
import { buildChecklistPdfPayload } from "./src/export/checklist-pdf-payload.js";
import { collectPhotoIdsFromPayload, resolvePhotos } from "./src/export/photo-resolver.js";
import { renderChecklistPdf } from "./src/export/checklist-pdf-render.js";
import { buildChecklistPrintHtml, openPrintHtml } from "./src/export/checklist-print.js";
import { checklistPdfFilename } from "./src/export/pdf-labels.js";

let _pdfPromise = null;

function getApp() {
  if (!window.StoreApp) throw new Error("StoreApp required — load app.js first");
  return window.StoreApp;
}

function getSchemas() {
  return {
    daily: window.StoreDailyChecklist || null,
    weekly: window.StoreWeeklyChecklist || null,
    master: window.StoreMasterChecklist || null,
    getAudit: (id) => (window.StoreAudits && window.StoreAudits.getAudit(id)) || null,
  };
}

function buildPayload(params) {
  const App = getApp();
  App.flushPendingSave();
  const db = App.loadDB();
  const schemas = getSchemas();
  if (params.kind === "daily" && !schemas.daily) throw new Error("Daily checklist schema not loaded");
  if (params.kind === "weekly" && !schemas.weekly) throw new Error("Weekly checklist schema not loaded");
  if (params.kind === "master" && !schemas.master) throw new Error("Master checklist schema not loaded");
  if (params.kind === "specialty" && (!params.auditId || !schemas.getAudit(params.auditId))) {
    throw new Error("Specialty audit schema not loaded");
  }
  return buildChecklistPdfPayload({
    kind: params.kind,
    sessionKey: params.sessionKey,
    auditId: params.auditId,
    db,
    schemas,
    opts: params.opts || {},
  });
}

async function resolvePayloadPhotos(payload, onProgress) {
  const App = getApp();
  const entries = collectPhotoIdsFromPayload(payload, payload.options.maxTotalPhotos);
  if (!payload.options.includePhotos || !entries.length) return [];
  return resolvePhotos(entries, (id) => App.getPhotoRecord(id), {
    yieldFn: () => new Promise((r) => setTimeout(r, 0)),
    onProgress,
  });
}

async function exportChecklistPdf(params) {
  if (_pdfPromise) return _pdfPromise;
  _pdfPromise = (async () => {
    const App = getApp();
    if (!window.PDFLib) throw new Error("PDFLib not loaded — include vendor/pdf-lib.min.js");
    const payload = buildPayload(params);
    App.toast("Preparing PDF…");
    const photos = await resolvePayloadPhotos(payload, (n, total) => {
      App.toast("Loading photos " + n + "/" + total + "…");
    });
    const bytes = await renderChecklistPdf(payload, photos, window.PDFLib, {
      onProgress: (n, total) => {
        if (total > 3) App.toast("Building PDF photo " + n + "/" + total + "…");
      },
    });
    const name = checklistPdfFilename(App.storeSlug(), payload.kind, payload.sessionKey);
    App.downloadBytes(name, bytes, "application/pdf");
    App.toast("PDF downloaded");
    return bytes;
  })();
  try {
    return await _pdfPromise;
  } finally {
    _pdfPromise = null;
  }
}

async function printChecklistPreview(params) {
  const App = getApp();
  const payload = buildPayload(params);
  const photos = await resolvePayloadPhotos(payload);
  const html = buildChecklistPrintHtml(payload, photos);
  openPrintHtml(html);
}

async function exportWithPin(params) {
  const App = getApp();
  if (!(await App.requirePin("Export checklist PDF"))) {
    App.toast("Export cancelled — PIN required");
    return null;
  }
  return exportChecklistPdf(params);
}

function wireExportButtons(root, spec) {
  const App = getApp();
  const dl = root.querySelector(spec.downloadSelector);
  const pr = root.querySelector(spec.printSelector);
  const onlyBad = root.querySelector(spec.onlyBadSelector);

  function opts() {
    return {
      onlyBadItems: onlyBad ? !!onlyBad.checked : false,
      includePhotos: true,
    };
  }

  function params() {
    const p = { kind: spec.kind, sessionKey: spec.getSessionKey(), opts: opts() };
    if (spec.auditId) p.auditId = spec.auditId;
    return p;
  }

  if (dl) {
    dl.onclick = async () => {
      dl.disabled = true;
      try {
        const db = App.loadDB();
        if (db.settings.pinEnabled) {
          const out = await exportWithPin(params());
          if (out == null) return;
        } else {
          await exportChecklistPdf(params());
        }
      } catch (e) {
        console.warn("PDF export failed", e);
        App.toast(e.message || "PDF export failed");
      } finally {
        dl.disabled = false;
      }
    };
  }
  if (pr) {
    pr.onclick = async () => {
      pr.disabled = true;
      try {
        await printChecklistPreview(params());
      } catch (e) {
        console.warn("Print preview failed", e);
        App.toast(e.message || "Print preview failed");
      } finally {
        pr.disabled = false;
      }
    };
  }
}

window.StoreChecklistPdf = {
  buildPayload,
  exportChecklistPdf,
  printChecklistPreview,
  exportWithPin,
  wireExportButtons,
};

window.dispatchEvent(new Event("store-checklist-pdf-ready"));

export {
  buildPayload,
  exportChecklistPdf,
  printChecklistPreview,
  exportWithPin,
  wireExportButtons,
};
