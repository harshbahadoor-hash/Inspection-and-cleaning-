import { KPI_CACHE_TTL_MS } from "../constants.js";
import { DOMAIN_EVENTS } from "../domain/event-bus.js";

/** Incremental KPI cache — invalidate on domain events */
export function createKpiCache(computeFn, eventBus) {
  let _cache = null;
  let _cacheKey = "";
  let _cacheAt = 0;

  function fingerprint(db) {
    return [
      db.actions?.length,
      db.pest?.length,
      db.settings?.lastBackupISO,
      Object.keys(db.daily || {}).length,
      Object.keys(db.weekly || {}).length,
    ].join("|");
  }

  function get(db) {
    db = db || {};
    const fp = fingerprint(db);
    const now = Date.now();
    if (_cache && _cacheKey === fp && now - _cacheAt < KPI_CACHE_TTL_MS) {
      return _cache;
    }
    _cache = computeFn(db);
    _cacheKey = fp;
    _cacheAt = now;
    return _cache;
  }

  function invalidate() {
    _cache = null;
    _cacheKey = "";
    _cacheAt = 0;
  }

  if (eventBus) {
    eventBus.on(DOMAIN_EVENTS.KPI_INVALIDATE, invalidate);
    eventBus.on(DOMAIN_EVENTS.DB_SAVED, invalidate);
  }

  return { get, invalidate };
}
