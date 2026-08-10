import {
  DB_KEY,
  BAK_KEY,
  SAVE_DEBOUNCE_MS,
  STORAGE_WARN_BYTES,
} from "../constants.js";
import { DOMAIN_EVENTS } from "../domain/event-bus.js";

/** @typedef {{ load(): object, save(db: object): Promise<boolean>, getSizeBytes(): number }} StoragePort */

export function createLocalStorageAdapter(deps) {
  const { migrate, defaultDB, setSavePill, nowTime, toast, eventBus } = deps;
  let _saveChain = Promise.resolve();
  let _latestDb = null;
  let _debounceTimer = null;
  let _warnedStorage = false;

  function load() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return defaultDB();
      return migrate(JSON.parse(raw));
    } catch (e) {
      console.warn("loadDB failed, trying backup", e);
      try {
        const bak = localStorage.getItem(BAK_KEY);
        if (bak) return migrate(JSON.parse(bak));
      } catch (e2) {
        console.warn("backup load failed", e2);
      }
      return defaultDB();
    }
  }

  function getSizeBytes() {
    try {
      const raw = localStorage.getItem(DB_KEY) || "";
      return new Blob([raw]).size;
    } catch {
      return 0;
    }
  }

  function checkStorageSize(db) {
    const size = getSizeBytes();
    if (size >= STORAGE_WARN_BYTES && !_warnedStorage) {
      _warnedStorage = true;
      toast("Storage nearly full — export backup and archive old master sessions");
      eventBus?.emit(DOMAIN_EVENTS.STORAGE_WARN, { sizeBytes: size });
    }
    return size;
  }

  function syncSave(db) {
    try {
      const prev = localStorage.getItem(DB_KEY);
      if (prev) localStorage.setItem(BAK_KEY, prev);
      localStorage.setItem(DB_KEY, JSON.stringify(db));
      checkStorageSize(db);
      setSavePill("Auto-saved " + nowTime(), true);
      eventBus?.emit(DOMAIN_EVENTS.DB_SAVED, { version: db.version });
      return true;
    } catch (err) {
      console.warn("saveDB storage error", err);
      setSavePill("Storage full — export!", false);
      toast("Storage full. Export backup, then delete old photos/items.");
      return false;
    }
  }

  function save(db) {
    _latestDb = db;
    clearTimeout(_debounceTimer);
    _debounceTimer = setTimeout(() => {
      _saveChain = _saveChain.then(() => {
        while (_latestDb) {
          const toWrite = _latestDb;
          _latestDb = null;
          syncSave(toWrite);
        }
      });
    }, SAVE_DEBOUNCE_MS);
    return _saveChain;
  }

  function saveImmediate(db) {
    clearTimeout(_debounceTimer);
    _latestDb = null;
    return syncSave(db);
  }

  return /** @type {StoragePort & { saveImmediate, getSizeBytes }} */ ({
    load,
    save,
    saveImmediate,
    getSizeBytes,
  });
}

/** Future Supabase sync — stub implements port contract */
export function createSyncAdapterStub() {
  return {
    async push() {
      return { ok: false, reason: "sync_not_configured" };
    },
    async pull() {
      return { ok: false, reason: "sync_not_configured" };
    },
  };
}

export function createStoragePort(localAdapter, syncStub) {
  return {
    local: localAdapter,
    sync: syncStub,
    load: () => localAdapter.load(),
    save: (db) => localAdapter.save(db),
    saveImmediate: (db) => localAdapter.saveImmediate(db),
    getSizeBytes: () => localAdapter.getSizeBytes(),
  };
}
