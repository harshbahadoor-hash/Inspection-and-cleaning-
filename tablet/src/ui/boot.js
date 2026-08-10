/** Shared page bootstrap — wire nav, settings, storage warnings, debug panel */
export function bootPage(StoreApp, options = {}) {
  const { nav = "home", onReady } = options;
  StoreApp.wireSettingsBasics();
  if (nav) StoreApp.renderBottomNav(nav);
  StoreApp.checkStorageHealth?.();
  StoreApp.wireDebugPanel?.();
  StoreApp.maybeEmitDailyIncomplete?.();
  if (typeof onReady === "function") onReady(StoreApp);
  return StoreApp;
}

export function initServiceWorker() {
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch((e) => console.warn("SW register failed", e));
  }
}
