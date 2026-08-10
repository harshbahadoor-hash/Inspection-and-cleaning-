/**
 * ES module entry — architecture layer (bundled to tablet/dist/modules.bundle.js for validation).
 * Production pages use tablet/app.js (v6) which mirrors these enhancements.
 */
export * from "./constants.js";
export { EventBus, DOMAIN_EVENTS } from "./domain/event-bus.js";
export { createActionService } from "./domain/action-service.js";
export { createInspectionService } from "./domain/inspection-service.js";
export { createPestService, pestHeatmap } from "./domain/pest-service.js";
export {
  createLocalStorageAdapter,
  createSyncAdapterStub,
  createStoragePort,
} from "./storage/port.js";
export { createKpiCache } from "./kpi/cache.js";
export { makeThumbnailDataUrl, photoDisplayUrl } from "./photos/thumbnails.js";
export { exportStrategies } from "./export/strategies.js";
export { bootPage, initServiceWorker } from "./ui/boot.js";

export const ARCHITECTURE_VERSION = 6;
