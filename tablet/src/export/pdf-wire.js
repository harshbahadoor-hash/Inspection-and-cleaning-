/** Wait for StoreChecklistPdf module then wire export buttons */
export function whenChecklistPdfReady(fn) {
  if (typeof window !== "undefined" && window.StoreChecklistPdf) {
    fn(window.StoreChecklistPdf);
    return;
  }
  if (typeof window !== "undefined") {
    window.addEventListener("store-checklist-pdf-ready", () => fn(window.StoreChecklistPdf), { once: true });
  }
}
