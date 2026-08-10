/** Shared page bootstrap — use after app.js */
(function () {
  function bootPage(StoreApp, options) {
    options = options || {};
    StoreApp.wireSettingsBasics();
    if (options.nav) StoreApp.renderBottomNav(options.nav);
    if (StoreApp.checkStorageHealth) StoreApp.checkStorageHealth();
    if (StoreApp.wireDebugPanel) StoreApp.wireDebugPanel();
    if (window.StoreAlerts && !window.StoreAlertsApi) {
      window.StoreAlertsApi = StoreAlerts.init(StoreApp);
      StoreAlertsApi.checkBackupOverdue();
    }
    if (StoreApp.maybeEmitDailyIncomplete) StoreApp.maybeEmitDailyIncomplete();
    if (typeof options.onReady === "function") options.onReady(StoreApp);
    return StoreApp;
  }

  window.StoreBoot = { bootPage };
})();
