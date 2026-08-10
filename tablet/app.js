/* Store Inspection Tablet — shared core v6 (alerts + schema engine) */
(function () {
  const DB_KEY = "storeInspect.v1";
  const BAK_KEY = "storeInspect.v1.bak";
  const PHOTO_DB = "storeInspectPhotos";
  const BACKUP_FORMAT = "store-inspect-backup";
  const BACKUP_VERSION = 6;
  const IMPORT_MAX_BYTES = 25 * 1024 * 1024;
  const IMPORT_MAX_DEPTH = 12;
  const IMPORT_MAX_NODES = 50_000;
  const BACKUP_GRACE_DAYS = 3;
  const PHOTO_ZIP_BATCH = 15;
  const SAVE_DEBOUNCE_MS = 300;
  const STORAGE_WARN_BYTES = 4 * 1024 * 1024;
  const KPI_CACHE_TTL_MS = 5000;
  const MIDDAY_IDS = ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "m9", "m10", "m11"];
  const SOURCE_PREFIX = {
    daily: "daily:",
    weekly: "weekly:",
    spec: "spec:",
    pest: "pest:",
    entry: "entry:",
    station: "station:",
    dead: "dead:",
    manual: "manual:",
    inv20: "inv20:",
    spot: "spot:",
    quiz: "quiz:",
  };

  let _saveChain = Promise.resolve();
  let _photoDbPromise = null;
  let _latestDb = null;
  let _crossTabWired = false;
  let _saveDebounceTimer = null;
  let _storageWarned = false;
  let _kpiCache = null;
  let _kpiCacheKey = "";
  let _kpiCacheAt = 0;
  let _writesBlocked = false;

  const EventBus = (function () {
    const subs = new Map();
    return {
      on(ev, fn) {
        if (!subs.has(ev)) subs.set(ev, new Set());
        subs.get(ev).add(fn);
      },
      emit(ev, payload) {
        (subs.get(ev) || []).forEach((fn) => {
          try { fn(payload); } catch (e) { console.warn("EventBus", ev, e); }
        });
        (subs.get("*") || []).forEach((fn) => {
          try { fn(Object.assign({ event: ev }, payload || {})); } catch (e) { console.warn("EventBus *", e); }
        });
      },
    };
  })();
  const EVENTS = {
    DB_SAVED: "db.saved",
    ACTION_CREATED: "action.created",
    ACTION_DONE: "action.done",
    ACTION_REOPEN: "action.reopen",
    P0_OPEN: "action.p0_open",
    KPI_INVALIDATE: "kpi.invalidate",
    STORAGE_WARN: "storage.warn",
    DAILY_INCOMPLETE: "inspection.daily_incomplete",
    PEST_SIGHTING: "pest.sighting",
    BACKUP_OVERDUE: "backup.overdue",
  };
  EventBus.on(EVENTS.KPI_INVALIDATE, () => { _kpiCache = null; _kpiCacheKey = ""; });
  EventBus.on(EVENTS.DB_SAVED, () => { _kpiCache = null; _kpiCacheKey = ""; });
  const NOTE_CHIPS = [
    "Boxes in aisle",
    "Bales blocking",
    "Droppings found",
    "Chewed pack",
    "Expired food",
    "Wet carton",
    "Bad smell",
    "Oil leak",
    "Door gap",
    "Dust heavy",
    "Needs quarantine",
    "Needs deep clean",
  ];
  const STORE_ZONES = [
    "Food rack / fridge",
    "Pooja section",
    "Checkout / counter",
    "Aisle 1",
    "Aisle 2",
    "Aisle 3",
    "Stockroom",
    "Receiving / back door",
    "Toilet / drain",
    "Exterior / shutter",
    "Ceiling / roof void",
    "Other",
  ];

  function todayISO() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function nowTime() {
    const d = new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  function defaultDB() {
    return {
      version: 6,
      settings: {
        storeName: "",
        storeId: "",
        organizationId: "",
        managerPinHash: "",
        managerPinSalt: "",
        pinEnabled: false,
        simpleMode: false,
        staffList: [],
        staffRoles: {},
        lastBackupISO: "",
        installISO: "",
        language: "en",
        remindMidday: true,
        middayHour: 12,
        notifyMidday: false,
        alertPhone: "",
        alertWhatsApp: "",
        alertEmail: "",
        alertOnP0: true,
        alertUsePush: true,
        alertAutoWhatsApp: false,
      },
      daily: {},
      weekly: {},
      master: {},
      actions: [],
      pest: [],
      deadStock: [],
      disposal: [],
      scorecards: {},
      stations: [],
      specialty: {},
      quizzes: {},
      returns: [],
      auditLog: [],
      webhookSubscriptions: [],
      alertOutbox: [],
      alertDeadLetter: [],
    };
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return defaultDB();
      const parsed = JSON.parse(raw);
      return migrate(parsed);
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

  function bytesFromB64(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function b64FromBytes(bytes) {
    let s = "";
    bytes.forEach((b) => { s += String.fromCharCode(b); });
    return btoa(s);
  }

  async function hashPin(plain, saltB64) {
    if (!plain || !crypto.subtle) return { hash: "", salt: "" };
    const enc = new TextEncoder();
    const salt = saltB64 ? bytesFromB64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
    const key = await crypto.subtle.importKey("raw", enc.encode(plain), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
      key,
      256
    );
    return { hash: b64FromBytes(new Uint8Array(bits)), salt: b64FromBytes(salt) };
  }

  async function verifyPin(plain, settings) {
    if (!settings || !settings.managerPinHash) return false;
    if (!crypto.subtle) return false;
    const { hash } = await hashPin(plain, settings.managerPinSalt);
    return hash === settings.managerPinHash;
  }

  async function setManagerPin(plain, db, autoSave) {
    db = db || loadDB();
    if (!plain) return db;
    const { hash, salt } = await hashPin(plain);
    db.settings.managerPinHash = hash;
    db.settings.managerPinSalt = salt;
    delete db.settings.managerPin;
    delete db._pinMigratePending;
    if (autoSave !== false) saveDB(db);
    return db;
  }

  async function ensurePinMigrated(db) {
    db = db || loadDB();
    const pending = db._pinMigratePending || db.settings.managerPin;
    if (!pending || db.settings.managerPinHash) {
      delete db.settings.managerPin;
      return db;
    }
    const { hash, salt } = await hashPin(pending);
    db.settings.managerPinHash = hash;
    db.settings.managerPinSalt = salt;
    delete db.settings.managerPin;
    delete db._pinMigratePending;
    saveDB(db);
    return db;
  }

  function sanitizeForExport(data) {
    const copy = typeof structuredClone === "function" ? structuredClone(data) : JSON.parse(JSON.stringify(data));
    if (copy.settings) {
      delete copy.settings.managerPin;
      delete copy.settings.managerPinHash;
      delete copy.settings.managerPinSalt;
    }
    if (Array.isArray(copy.webhookSubscriptions)) {
      copy.webhookSubscriptions = copy.webhookSubscriptions.map((sub) => {
        const row = Object.assign({}, sub);
        if (row.secret) row.secret = "[REDACTED]";
        return row;
      });
    }
    delete copy._pinMigratePending;
    return copy;
  }

  function validateImportPayload(payload) {
    let nodes = 0;
    function walk(obj, depth) {
      if (depth > IMPORT_MAX_DEPTH) throw new Error("Import nested too deeply");
      if (obj == null || typeof obj !== "object") return;
      nodes++;
      if (nodes > IMPORT_MAX_NODES) throw new Error("Import structure too large");
      if (Array.isArray(obj)) {
        obj.forEach((v) => walk(v, depth + 1));
        return;
      }
      Object.values(obj).forEach((v) => walk(v, depth + 1));
    }
    walk(payload, 0);
  }

  function auditLogEntry(db, entry) {
    db.auditLog = db.auditLog || [];
    const row = {
      id: uid(),
      ts: new Date().toISOString(),
      ...entry,
    };
    db.auditLog.unshift(row);
    if (db.auditLog.length > 500) db.auditLog.length = 500;
    if (entry.action) EventBus.emit("audit." + entry.action, row);
  }

  function migrate(db) {
    const base = defaultDB();
    db = db || {};
    db.settings = Object.assign({}, base.settings, db.settings || {});
    db.daily = db.daily || {};
    db.weekly = db.weekly || {};
    db.master = db.master || {};
    db.actions = db.actions || [];
    db.pest = db.pest || [];
    db.deadStock = db.deadStock || [];
    db.disposal = db.disposal || [];
    db.scorecards = db.scorecards || {};
    db.stations = db.stations || [];
    db.specialty = db.specialty || {};
    db.quizzes = db.quizzes || {};
    db.returns = db.returns || [];
    db.auditLog = db.auditLog || [];
    db.webhookSubscriptions = db.webhookSubscriptions || [];
    db.alertOutbox = db.alertOutbox || [];
    db.alertDeadLetter = db.alertDeadLetter || [];
    if (db.settings.remindMidday == null) db.settings.remindMidday = true;
    if (db.settings.middayHour == null) db.settings.middayHour = 12;
    if (db.settings.notifyMidday == null) db.settings.notifyMidday = false;
    if (db.settings.storeId == null) db.settings.storeId = "";
    if (db.settings.organizationId == null) db.settings.organizationId = "";
    if (db.settings.alertPhone == null) db.settings.alertPhone = "";
    if (db.settings.alertWhatsApp == null) db.settings.alertWhatsApp = "";
    if (db.settings.alertEmail == null) db.settings.alertEmail = "";
    if (db.settings.alertOnP0 == null) db.settings.alertOnP0 = true;
    if (db.settings.alertUsePush == null) db.settings.alertUsePush = true;
    if (db.settings.alertAutoWhatsApp == null) db.settings.alertAutoWhatsApp = false;
    if (db.settings.staffRoles == null) db.settings.staffRoles = {};
    if (!db.settings.storeId && db.settings.storeName) {
      db.settings.storeId = db.settings.storeName.replace(/[^\w\-]+/g, "_").toLowerCase();
    }
    if (db.settings.managerPin && !db.settings.managerPinHash) {
      db._pinMigratePending = db.settings.managerPin;
      delete db.settings.managerPin;
    }
    if (!db.settings.installISO) db.settings.installISO = todayISO();
    db.version = Math.max(6, db.version || 6);
    return db;
  }

  function storageSizeBytes() {
    try {
      return new Blob([localStorage.getItem(DB_KEY) || ""]).size;
    } catch { return 0; }
  }

  function checkStorageHealth() {
    const size = storageSizeBytes();
    if (size >= STORAGE_WARN_BYTES && !_storageWarned) {
      _storageWarned = true;
      toast("Storage nearly full — export backup and archive old master sessions");
      EventBus.emit(EVENTS.STORAGE_WARN, { sizeBytes: size });
    }
    return size;
  }

  function syncSaveDB(db) {
    if (_writesBlocked) {
      setSavePill("Other tab wrote — reload", false);
      return false;
    }
    try {
      const prev = localStorage.getItem(DB_KEY);
      if (prev) localStorage.setItem(BAK_KEY, prev);
      localStorage.setItem(DB_KEY, JSON.stringify(db));
      checkStorageHealth();
      setSavePill("Auto-saved " + nowTime(), true);
      EventBus.emit(EVENTS.DB_SAVED, { version: db.version });
      return true;
    } catch (err) {
      console.warn("saveDB storage error", err);
      setSavePill("Storage full — export!", false);
      toast("Storage full. Export backup, then delete old photos/items.");
      return false;
    }
  }

  function saveDB(db) {
    _latestDb = db;
    clearTimeout(_saveDebounceTimer);
    _saveDebounceTimer = setTimeout(() => {
      _saveChain = _saveChain.then(() => {
        while (_latestDb) {
          const toWrite = _latestDb;
          _latestDb = null;
          syncSaveDB(toWrite);
        }
      });
    }, SAVE_DEBOUNCE_MS);
    return _saveChain;
  }

  function saveDBImmediate(db) {
    clearTimeout(_saveDebounceTimer);
    _latestDb = null;
    return syncSaveDB(db);
  }

  function flushPendingSave() {
    if (_writesBlocked) return false;
    if (_latestDb) {
      const pending = _latestDb;
      _latestDb = null;
      clearTimeout(_saveDebounceTimer);
      return syncSaveDB(pending);
    }
    return true;
  }

  function uid() {
    if (crypto.randomUUID) {
      return "id_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16);
    }
    return "id_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(msg) {
    let el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 1800);
  }

  function setSavePill(text, saved) {
    document.querySelectorAll(".save-pill").forEach((pill) => {
      pill.textContent = text;
      pill.classList.toggle("saved", !!saved);
      pill.classList.toggle("error", saved === false);
    });
  }

  function downloadText(filename, text, type) {
    const safe = filename.replace(/[^\w.\-]+/g, "_");
    const blob = new Blob([text], { type: type || "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safe;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function storeSlug() {
    return (loadDB().settings.storeName || "Store").replace(/[^\w\-]+/g, "_");
  }

  function exportRecord(kind, data) {
    const stamp = todayISO();
    const safeData = kind === "ALL" ? sanitizeForExport(data) : data;
    const envelope = {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      kind,
      exportedAt: new Date().toISOString(),
      store: loadDB().settings.storeName,
      data: safeData,
    };
    downloadText(
      storeSlug() + "_" + kind + "_" + stamp + ".json",
      JSON.stringify(envelope, null, 2),
      "application/json"
    );
    const db = loadDB();
    auditLogEntry(db, { action: "export", detail: kind });
    db.settings.lastBackupISO = stamp;
    saveDBImmediate(db);
    toast("Exported JSON");
  }

  function exportTextSummary() {
    const text = buildTextSummary();
    downloadText(storeSlug() + "_SUMMARY_" + todayISO() + ".txt", text, "text/plain");
    if (navigator.share) {
      navigator.share({ title: "Store inspection summary", text }).catch(() => {});
    }
    const db = loadDB();
    db.settings.lastBackupISO = todayISO();
    saveDB(db);
    toast("Summary ready");
    return text;
  }

  function deepMergeRecords(currentMap, incomingMap) {
    const out = Object.assign({}, currentMap || {});
    Object.keys(incomingMap || {}).forEach((key) => {
      out[key] = Object.assign({}, out[key] || {}, incomingMap[key] || {});
    });
    return out;
  }

  const SETTINGS_SECRET_KEYS = ["managerPin", "managerPinHash", "managerPinSalt", "pinEnabled"];

  function validateWebhookUrl(url) {
    try {
      const u = new URL(String(url || "").trim());
      if (u.protocol === "javascript:" || u.protocol === "file:" || u.protocol === "data:") return false;
      if (u.protocol === "https:") return true;
      if (u.protocol === "http:" && (u.hostname === "localhost" || u.hostname === "127.0.0.1")) return true;
      return false;
    } catch {
      return false;
    }
  }

  function sanitizeWebhookSubscriptions(subs) {
    return (subs || []).filter((s) => s && s.url && validateWebhookUrl(s.url));
  }

  async function importJSON(text, opts) {
    opts = opts || {};
    if (text.length > IMPORT_MAX_BYTES) throw new Error("File too large");
    const incoming = JSON.parse(text);
    const payload =
      incoming.data && (incoming.kind === "ALL" || incoming.format === BACKUP_FORMAT)
        ? incoming.data
        : incoming.data || incoming;
    if (!payload || typeof payload !== "object") throw new Error("Invalid file");
    validateImportPayload(payload);

    const current = loadDB();
    if (current.settings.pinEnabled && current.settings.managerPinHash && !opts.pinVerified) {
      throw new Error("PIN_REQUIRED");
    }

    const merged = migrate(Object.assign({}, current));
    merged.actions = mergeById(current.actions, payload.actions || []);
    merged.pest = mergeById(current.pest, payload.pest || []);
    merged.deadStock = mergeById(current.deadStock, payload.deadStock || []);
    merged.disposal = mergeById(current.disposal, payload.disposal || []);
    merged.returns = mergeById(current.returns || [], payload.returns || []);
    merged.daily = deepMergeRecords(current.daily, payload.daily);
    merged.weekly = deepMergeRecords(current.weekly, payload.weekly);
    merged.master = deepMergeRecords(current.master, payload.master);
    merged.scorecards = deepMergeRecords(current.scorecards, payload.scorecards);
    merged.quizzes = deepMergeRecords(current.quizzes || {}, payload.quizzes || {});

    if (opts.mergeAlerts !== false && payload.webhookSubscriptions) {
      const incoming = sanitizeWebhookSubscriptions(payload.webhookSubscriptions);
      merged.webhookSubscriptions = mergeById(current.webhookSubscriptions || [], incoming);
    }
    if (opts.mergeAlertQueue === true) {
      if (payload.alertOutbox) {
        merged.alertOutbox = mergeById(current.alertOutbox || [], payload.alertOutbox);
      }
      if (payload.alertDeadLetter) {
        merged.alertDeadLetter = mergeById(current.alertDeadLetter || [], payload.alertDeadLetter);
      }
    }

    if (payload.settings) {
      merged.settings = Object.assign({}, current.settings);
      Object.keys(payload.settings).forEach((k) => {
        if (SETTINGS_SECRET_KEYS.indexOf(k) >= 0) return;
        merged.settings[k] = payload.settings[k];
      });
    }

    if (payload.specialty) {
      merged.specialty = merged.specialty || {};
      Object.keys(payload.specialty).forEach((aid) => {
        merged.specialty[aid] = merged.specialty[aid] || {};
        Object.keys(payload.specialty[aid] || {}).forEach((sk) => {
          merged.specialty[aid][sk] = Object.assign({}, current.specialty[aid]?.[sk] || {}, payload.specialty[aid][sk] || {});
        });
      });
    }

    auditLogEntry(merged, {
      action: "import",
      detail: incoming.kind || incoming.format || "raw",
      version: incoming.version || null,
    });
    saveDBImmediate(merged);
    toast("Import merged");
    return merged;
  }

  function mergeById(a, b) {
    const map = {};
    (a || []).forEach((x) => {
      if (x && x.id) map[x.id] = x;
    });
    (b || []).forEach((x) => {
      if (!x || !x.id) {
        console.warn("mergeById: skipped row without id");
        return;
      }
      map[x.id] = Object.assign({}, map[x.id] || {}, x);
    });
    return Object.values(map).sort((x, y) => (y.dateFound || y.date || "").localeCompare(x.dateFound || x.date || ""));
  }

  async function requirePin(reason) {
    const db = await ensurePinMigrated(loadDB());
    if (!db.settings.pinEnabled || !db.settings.managerPinHash) return true;
    if (!crypto.subtle) {
      toast("PIN requires HTTPS — open app via secure URL");
      return false;
    }
    const entered = prompt((reason || "Manager PIN required") + "\nEnter PIN:");
    if (entered == null) return false;
    const ok = await verifyPin(entered, db.settings);
    if (!ok) toast("PIN incorrect");
    return ok;
  }

  function markActionDone(actionId, note, by) {
    const db = loadDB();
    const item = db.actions.find((x) => x.id === actionId);
    if (!item) return false;
    item.status = "done";
    item.completedAt = todayISO() + "T" + nowTime();
    item.completedBy = by || "Manager";
    if (note) item.action = (item.action || "") + " | Verified: " + note;
    auditLogEntry(db, { action: "action_done", detail: item.id, severity: item.severity });
    saveDB(db);
    EventBus.emit(EVENTS.ACTION_DONE, { action: item });
    EventBus.emit(EVENTS.KPI_INVALIDATE, {});
    return true;
  }

  function reopenAction(actionId) {
    const db = loadDB();
    const item = db.actions.find((x) => x.id === actionId);
    if (!item) return false;
    item.status = "open";
    item.completedAt = "";
    auditLogEntry(db, { action: "action_reopen", detail: item.id, severity: item.severity });
    saveDB(db);
    EventBus.emit(EVENTS.ACTION_REOPEN, { action: item });
    if (item.severity === "P0" || item.severity === "P1") {
      EventBus.emit(EVENTS.P0_OPEN, { action: item, transition: "reopened" });
    }
    EventBus.emit(EVENTS.KPI_INVALIDATE, {});
    return true;
  }

  function isUrgentSeverity(severity) {
    return severity === "P0" || severity === "P1";
  }

  // SYNC_WITH tablet/src/domain/action-p0-gate.js
  function actionShouldEmitP0Open(prev, item) {
    if (!item || item.status === "done") return false;
    if (!isUrgentSeverity(item.severity)) return false;
    if (!prev) return true;
    if (prev.status === "done") return true;
    if (!isUrgentSeverity(prev.severity)) return true;
    if (prev.severity !== item.severity && item.severity === "P0") return true;
    return false;
  }

  function snapshotAction(item) {
    if (!item) return null;
    return { status: item.status, severity: item.severity };
  }

  function upsertAction(partial) {
    const db = loadDB();
    let item;
    let prev = null;
    if (partial.sourceId) {
      item = db.actions.find((a) => a.sourceId === partial.sourceId);
    }
    if (item) {
      prev = snapshotAction(item);
      Object.assign(item, partial, { id: item.id });
      if (partial.status === "done" && !item.completedAt) {
        item.completedAt = todayISO() + "T" + nowTime();
      }
    } else {
      item = {
        id: uid(),
        dateFound: todayISO(),
        problem: "",
        severity: "P2",
        location: "",
        action: "",
        owner: "",
        deadline: todayISO(),
        status: "open",
        sourceId: "",
        photoIds: [],
        completedAt: "",
        completedBy: "",
        ...partial,
      };
      db.actions.unshift(item);
      EventBus.emit(EVENTS.ACTION_CREATED, { action: item });
    }
    saveDB(db);
    if (actionShouldEmitP0Open(prev, item)) {
      EventBus.emit(EVENTS.P0_OPEN, {
        action: item,
        transition: prev ? (prev.status === "done" ? "reopened" : "escalated") : "created",
      });
    }
    EventBus.emit(EVENTS.KPI_INVALIDATE, {});
    return item;
  }

  function addAction(partial) {
    return upsertAction(partial);
  }

  function severityFromValue(value) {
    if (value === "critical" || value === "yes") return "P0";
    if (value === "major" || value === "issue" || value === "no") return "P1";
    return "P2";
  }

  function isBadValue(value, mode) {
    if (mode === "yesno") return value === "yes"; // alerts: yes = found problem
    if (mode === "done") return value === "issue";
    return value === "critical" || value === "major";
  }

  function isEntryAgeBad(entry) {
    return entry
      && entry.kind === "entry"
      && entry.risk === "High"
      && entry.status !== "sealed"
      && entry.date
      && entry.date <= daysAgoISO(7);
  }

  function ensureEntryAgeActions(db) {
    const key = "entryAgeActions:" + todayISO();
    if (sessionStorage.getItem(key)) return 0;
    sessionStorage.setItem(key, "1");
    db = db || loadDB();
    let count = 0;
    (db.pest || []).forEach((s) => {
      if (!isEntryAgeBad(s)) return;
      upsertAction({
        sourceId: "entry-age:" + s.id,
        problem: "High-risk pest entry open >7 days: " + s.type,
        severity: "P1",
        location: (s.zone ? s.zone + " · " : "") + (s.location || ""),
        action: s.perm || "Complete permanent seal",
        owner: "Manager",
        deadline: todayISO(),
      });
      count++;
    });
    return count;
  }

  function maybeUpsertFromCheck(opts) {
    // opts: { sourceId, text, value, note, mode, owner, location, alertYesIsBad }
    const mode = opts.mode || "status";
    let bad = false;
    if (mode === "yesno" && opts.alertYesIsBad) bad = opts.value === "yes";
    else if (mode === "yesno") bad = opts.value === "no"; // food date/pack
    else bad = isBadValue(opts.value, mode);
    if (!bad) return null;
    const note = (opts.note || "").trim();
    const owner = typeof opts.owner === "function" ? opts.owner() : opts.owner;
    return upsertAction({
      sourceId: opts.sourceId,
      problem: opts.text,
      severity: severityFromValue(opts.value),
      location: opts.location || "",
      action: note || "Investigate and correct",
      owner: owner || "Duty staff",
      deadline: todayISO(),
      status: "open",
    });
  }

  async function makeThumbDataUrl(dataUrl, maxSize) {
    maxSize = maxSize || 200;
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.55));
      };
      img.onerror = reject;
      img.src = dataUrl;
    });
  }

  function openPhotoDB() {
    if (!_photoDbPromise) {
      _photoDbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(PHOTO_DB, 2);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("photos")) db.createObjectStore("photos", { keyPath: "id" });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          _photoDbPromise = null;
          reject(req.error);
        };
      });
    }
    return _photoDbPromise;
  }

  async function savePhotoBlob(dataUrl) {
    const id = uid();
    try {
      let thumbDataUrl = "";
      try { thumbDataUrl = await makeThumbDataUrl(dataUrl); } catch (e) { console.warn("thumb failed", e); }
      const db = await openPhotoDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("photos", "readwrite");
        tx.objectStore("photos").put({ id, dataUrl, thumbDataUrl, createdAt: new Date().toISOString() });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return id;
    } catch (e) {
      console.warn("savePhotoBlob failed", e);
      toast("Photo storage unavailable");
      return null;
    }
  }

  async function getPhotoRecord(id) {
    try {
      const db = await openPhotoDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("photos", "readonly");
        const req = tx.objectStore("photos").get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      console.warn("getPhotoRecord failed", e);
      return null;
    }
  }

  async function getPhoto(id) {
    const rec = await getPhotoRecord(id);
    return rec ? rec.dataUrl : null;
  }

  async function getPhotoThumb(id) {
    const rec = await getPhotoRecord(id);
    if (!rec) return null;
    return rec.thumbDataUrl || rec.dataUrl;
  }

  async function listAllPhotos() {
    try {
      const db = await openPhotoDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("photos", "readonly");
        const req = tx.objectStore("photos").getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      console.warn("listAllPhotos failed", e);
      return [];
    }
  }

  function dataUrlToUint8(dataUrl) {
    const parts = String(dataUrl || "").split(",");
    const b64 = parts[1] || "";
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function crc32Table() {
    if (crc32Table._t) return crc32Table._t;
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[i] = c >>> 0;
    }
    crc32Table._t = table;
    return table;
  }

  function crc32(bytes) {
    let c = 0xffffffff;
    const table = crc32Table();
    for (let i = 0; i < bytes.length; i++) c = table[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function u16(n) {
    return new Uint8Array([n & 255, (n >>> 8) & 255]);
  }

  function u32(n) {
    return new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]);
  }

  function concatBytes(parts) {
    const len = parts.reduce((s, p) => s + p.length, 0);
    const out = new Uint8Array(len);
    let o = 0;
    parts.forEach((p) => {
      out.set(p, o);
      o += p.length;
    });
    return out;
  }

  function buildZip(files) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    const enc = new TextEncoder();
    files.forEach((f) => {
      const nameBytes = enc.encode(f.name);
      const data = f.data instanceof Uint8Array ? f.data : enc.encode(String(f.data || ""));
      const crc = crc32(data);
      const local = concatBytes([
        u32(0x04034b50),
        u16(20),
        u16(0),
        u16(0),
        u16(0),
        u16(0),
        u32(crc),
        u32(data.length),
        u32(data.length),
        u16(nameBytes.length),
        u16(0),
        nameBytes,
        data,
      ]);
      localParts.push(local);
      const central = concatBytes([
        u32(0x02014b50),
        u16(20),
        u16(20),
        u16(0),
        u16(0),
        u16(0),
        u16(0),
        u32(crc),
        u32(data.length),
        u32(data.length),
        u16(nameBytes.length),
        u16(0),
        u16(0),
        u16(0),
        u16(0),
        u32(0),
        u32(offset),
        nameBytes,
      ]);
      centralParts.push(central);
      offset += local.length;
    });
    const centralDir = concatBytes(centralParts);
    const end = concatBytes([
      u32(0x06054b50),
      u16(0),
      u16(0),
      u16(files.length),
      u16(files.length),
      u32(centralDir.length),
      u32(offset),
      u16(0),
    ]);
    return concatBytes(localParts.concat([centralDir, end]));
  }

  function downloadBytes(filename, bytes, mime) {
    const safe = filename.replace(/[^\w.\-]+/g, "_");
    const blob = new Blob([bytes], { type: mime || "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safe;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function exportPhotosZip() {
    const photos = await listAllPhotos();
    if (!photos.length) {
      toast("No photos stored on this tablet");
      return false;
    }
    const cap = 200;
    const slice = photos.length > cap ? photos.slice(0, cap) : photos;
    if (photos.length > cap) toast("Exporting first " + cap + " of " + photos.length + " photos");
    const files = [
      {
        name: "manifest.json",
        data: new TextEncoder().encode(
          JSON.stringify(
            {
              store: loadDB().settings.storeName,
              exportedAt: new Date().toISOString(),
              count: slice.length,
              totalOnDevice: photos.length,
              photos: slice.map((p) => ({ id: p.id, createdAt: p.createdAt || "" })),
            },
            null,
            2
          )
        ),
      },
    ];
    for (let i = 0; i < slice.length; i += PHOTO_ZIP_BATCH) {
      const batch = slice.slice(i, i + PHOTO_ZIP_BATCH);
      batch.forEach((p, j) => {
        const idx = i + j + 1;
        const bytes = dataUrlToUint8(p.dataUrl);
        const name = "photos/" + String(idx).padStart(3, "0") + "_" + (p.id || "img") + ".jpg";
        files.push({ name, data: bytes });
      });
      await new Promise((r) => setTimeout(r, 0));
    }
    const zip = buildZip(files);
    downloadBytes(storeSlug() + "_PHOTOS_" + todayISO() + ".zip", zip, "application/zip");
    const db = loadDB();
    db.settings.lastBackupISO = todayISO();
    saveDB(db);
    toast("Photos ZIP exported (" + slice.length + ")");
    return true;
  }

  function blankInventoryRow() {
    return { sku: "", zone: "", physical: "", system: "", note: "" };
  }

  function ensureInventoryCounts(state, n) {
    n = n || 20;
    state.counts = state.counts || [];
    while (state.counts.length < n) state.counts.push(blankInventoryRow());
    if (state.counts.length > n) state.counts = state.counts.slice(0, n);
    return state.counts;
  }

  function inventoryAccuracy(counts) {
    const all = counts || [];
    const filledRows = all.filter((r) => String(r.sku || "").trim());
    if (!filledRows.length) {
      return { filled: 0, matched: 0, compared: 0, mismatches: 0, mismatchRows: [], pct: null, rows: filledRows };
    }
    let matched = 0;
    let compared = 0;
    const mismatches = [];
    all.forEach((r, idx) => {
      if (!String(r.sku || "").trim()) return;
      const p = r.physical === "" || r.physical == null ? null : Number(r.physical);
      const s = r.system === "" || r.system == null ? null : Number(r.system);
      if (p == null || s == null || Number.isNaN(p) || Number.isNaN(s)) return;
      compared++;
      if (p === s) matched++;
      else mismatches.push({ index: idx + 1, row: r, delta: p - s });
    });
    return {
      filled: filledRows.length,
      matched,
      compared,
      mismatches: mismatches.length,
      mismatchRows: mismatches,
      pct: compared ? Math.round((matched / compared) * 100) : null,
      rows: filledRows,
    };
  }

  function pestHeatmap(db, days) {
    db = db || loadDB();
    days = days == null ? 30 : days;
    const since = daysAgoISO(days);
    const counts = {};
    STORE_ZONES.forEach((z) => (counts[z] = 0));
    counts.Other = counts.Other || 0;
    (db.pest || []).forEach((p) => {
      if (p.kind !== "sighting") return;
      if ((p.date || "") < since) return;
      let zone = (p.zone || "").trim();
      if (!zone) {
        const loc = (p.location || "").trim();
        zone = STORE_ZONES.find((z) => loc.toLowerCase().includes(z.toLowerCase().split("/")[0].trim())) || "Other";
      }
      if (!STORE_ZONES.includes(zone)) zone = "Other";
      counts[zone] = (counts[zone] || 0) + 1;
    });
    return STORE_ZONES.map((z) => ({ label: z, value: counts[z] || 0 })).sort((a, b) => b.value - a.value);
  }

  function middayIncomplete(db) {
    db = db || loadDB();
    const daily = db.daily[todayISO()];
    if (!daily || !daily.items) return true;
    return MIDDAY_IDS.some((k) => !daily.items[k] || !daily.items[k].value);
  }

  function reminderStatus(db) {
    db = db || loadDB();
    if (!db.settings.remindMidday) return { show: false };
    const hour = new Date().getHours();
    const target = Number(db.settings.middayHour);
    const t = Number.isFinite(target) ? target : 12;
    if (hour < t) return { show: false, reason: "before" };
    if (!middayIncomplete(db)) return { show: false, reason: "done" };
    return {
      show: true,
      message: "Midday checklist still incomplete — walk aisles, food, and pest hotspots now.",
      hour: t,
    };
  }

  function maybeEmitDailyIncomplete(db) {
    db = db || loadDB();
    const st = reminderStatus(db);
    if (!st.show) return;
    const key = "dailyIncompleteAlert:" + todayISO();
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    EventBus.emit(EVENTS.DAILY_INCOMPLETE, { hour: st.hour, date: todayISO() });
  }

  async function maybeNotifyMidday() {
    const db = loadDB();
    const st = reminderStatus(db);
    if (!st.show || !db.settings.notifyMidday) return;
    if (!("Notification" in window)) return;
    if (Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch (e) {
        console.warn("notification permission failed", e);
      }
    }
    if (Notification.permission !== "granted") return;
    const key = "middayNotify:" + todayISO();
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    try {
      new Notification((db.settings.storeName || "Store") + " · Midday check", {
        body: st.message,
        tag: "store-midday",
      });
    } catch (e) {
      console.warn("midday notification failed", e);
    }
  }

  function compressImageFile(file, maxW, quality) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const scale = Math.min(1, (maxW || 900) / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", quality || 0.62));
      };
      img.onerror = reject;
      img.src = url;
    });
  }

  function renderRating(container, value, onChange, mode) {
    const db = loadDB();
    container.innerHTML = "";
    let options;
    if (mode === "yesno") {
      options = [
        { v: "yes", label: "YES", cls: "yes" },
        { v: "no", label: "NO", cls: "no" },
      ];
      container.className = "rating-row binary";
    } else if (mode === "done") {
      if (db.settings.simpleMode) {
        options = [
          { v: "done", label: "OK", cls: "done" },
          { v: "issue", label: "PROBLEM", cls: "issue" },
          { v: "na", label: "N/A", cls: "na" },
        ];
      } else {
        options = [
          { v: "done", label: "DONE", cls: "done" },
          { v: "issue", label: "ISSUE", cls: "issue" },
          { v: "na", label: "N/A", cls: "na" },
        ];
      }
      container.className = "rating-row done";
    } else {
      if (db.settings.simpleMode) {
        options = [
          { v: "pass", label: "OK", cls: "pass" },
          { v: "minor", label: "FIX SOON", cls: "minor" },
          { v: "major", label: "SERIOUS", cls: "major" },
          { v: "critical", label: "URGENT", cls: "critical" },
        ];
      } else {
        options = [
          { v: "pass", label: "PASS", cls: "pass" },
          { v: "minor", label: "MINOR", cls: "minor" },
          { v: "major", label: "MAJOR", cls: "major" },
          { v: "critical", label: "CRITICAL", cls: "critical" },
        ];
      }
      container.className = "rating-row";
    }
    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rate-btn" + (value === opt.v ? " active " + opt.cls : "");
      btn.textContent = opt.label;
      btn.setAttribute("aria-pressed", value === opt.v ? "true" : "false");
      btn.addEventListener("click", () => onChange(opt.v));
      container.appendChild(btn);
    });
  }

  function createCheckItem(opts) {
    const wrap = document.createElement("div");
    wrap.className = "check-item";
    wrap.dataset.id = opts.id;
    if (opts.cue) {
      const cue = document.createElement("div");
      cue.className = "walk-cue";
      cue.textContent = opts.cue;
      wrap.appendChild(cue);
    }
    const q = document.createElement("div");
    q.className = "q";
    q.textContent = opts.text;
    wrap.appendChild(q);
    const row = document.createElement("div");
    wrap.appendChild(row);

    const extras = document.createElement("div");
    extras.className = "check-extras hidden";
    const chips = document.createElement("div");
    chips.className = "chip-row";
    NOTE_CHIPS.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = c;
      b.addEventListener("click", () => {
        note.value = (note.value ? note.value + "; " : "") + c;
        fireUpdate();
      });
      chips.appendChild(b);
    });
    const note = document.createElement("textarea");
    note.className = "notes";
    note.placeholder = "What / where / action";
    note.value = opts.note || "";
    extras.appendChild(chips);
    extras.appendChild(note);

    if (opts.enablePhoto) {
      const photoWrap = document.createElement("div");
      photoWrap.className = "photo-row";
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.capture = "environment";
      input.className = "photo-input";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-secondary btn-small";
      btn.textContent = "Add photo";
      btn.onclick = () => input.click();
      const thumb = document.createElement("div");
      thumb.className = "photo-thumbs";
      input.onchange = async () => {
        const file = input.files && input.files[0];
        if (!file) return;
        const dataUrl = await compressImageFile(file);
        const id = await savePhotoBlob(dataUrl);
        if (!id) return;
        const ids = (opts.getPhotoIds && opts.getPhotoIds()) || [];
        ids.push(id);
        if (opts.onPhotos) opts.onPhotos(ids);
        renderThumbs(ids);
        toast("Photo saved");
      };
      async function renderThumbs(ids) {
        thumb.innerHTML = "";
        for (const id of ids || []) {
          const src = await getPhotoThumb(id);
          if (!src) continue;
          const img = document.createElement("img");
          img.src = src;
          img.alt = "evidence";
          thumb.appendChild(img);
        }
      }
      photoWrap.appendChild(btn);
      photoWrap.appendChild(input);
      photoWrap.appendChild(thumb);
      extras.appendChild(photoWrap);
      renderThumbs(opts.getPhotoIds && opts.getPhotoIds());
    }

    wrap.appendChild(extras);

    function showExtras(val) {
      const mode = opts.mode || "status";
      let bad = false;
      if (mode === "yesno" && opts.alertYesIsBad) bad = val === "yes";
      else if (mode === "yesno") bad = val === "no";
      else bad = val === "critical" || val === "major" || val === "issue";
      extras.classList.toggle("hidden", !bad && !note.value);
      if (bad) extras.classList.remove("hidden");
    }

    function fireUpdate(fromRating) {
      const val = opts.getValue();
      opts.onUpdate({ value: val, note: note.value, fromRating: !!fromRating });
      if (opts.autoAction) {
        maybeUpsertFromCheck({
          sourceId: opts.sourceId || opts.id,
          text: opts.text,
          value: val,
          note: note.value,
          mode: opts.mode,
          owner: opts.owner,
          location: opts.location,
          alertYesIsBad: opts.alertYesIsBad,
        });
      }
    }

    const paint = (val) => {
      renderRating(
        row,
        val,
        (next) => {
          opts.onUpdate({ value: next, note: note.value, fromRating: true });
          paint(next);
          showExtras(next);
          if (opts.autoAction) {
            maybeUpsertFromCheck({
              sourceId: opts.sourceId || opts.id,
              text: opts.text,
              value: next,
              note: note.value,
              mode: opts.mode,
              owner: opts.owner,
              location: opts.location,
              alertYesIsBad: opts.alertYesIsBad,
            });
          }
        },
        opts.mode || "status"
      );
      showExtras(val);
    };

    let t;
    note.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(() => fireUpdate(false), 280);
    });
    note.addEventListener("blur", () => fireUpdate(false));

    paint(opts.value || "");
    return wrap;
  }

  function countAnswered(map, ids) {
    let n = 0;
    ids.forEach((id) => {
      if (map[id] && map[id].value) n += 1;
    });
    return n;
  }

  function updateProgress(elBar, elText, answered, total) {
    const pct = total ? Math.round((answered / total) * 100) : 0;
    if (elBar) elBar.style.width = pct + "%";
    if (elText) elText.textContent = answered + "/" + total + " · " + pct + "%";
    return pct;
  }

  function wireCrossTabWarning() {
    if (_crossTabWired) return;
    _crossTabWired = true;
    window.addEventListener("storage", (e) => {
      if (e.key !== DB_KEY || !e.newValue) return;
      _writesBlocked = true;
      _latestDb = null;
      toast("Another tab updated data — reload to avoid overwrite");
      setSavePill("Other tab wrote — reload", false);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible" || !_writesBlocked) return;
      flushPendingSave();
      if (confirm("Another tab updated store data. Reload now to see latest changes? Unsaved edits in this tab may be lost.")) {
        location.reload();
      }
    });
  }

  function wireSettingsBasics() {
    wireCrossTabWarning();
    checkStorageHealth();
    wireDebugPanel();
    const db = loadDB();
    document.querySelectorAll("[data-store-name]").forEach((el) => {
      el.textContent = db.settings.storeName || "Store Inspection";
    });
  }

  function renderBottomNav(active) {
    const nav = document.createElement("nav");
    nav.className = "bottom-bar bottom-nav";
    const items = [
      { id: "home", href: "./index.html", label: "Home" },
      { id: "daily", href: "./daily.html", label: "Daily" },
      { id: "pest", href: "./pest.html", label: "Pest" },
      { id: "actions", href: "./actions.html", label: "Actions" },
      { id: "more", href: "./more.html", label: "More" },
    ];
    items.forEach((it) => {
      const a = document.createElement("a");
      a.href = it.href;
      a.className = "nav-item" + (active === it.id ? " active" : "");
      a.innerHTML = "<span>" + escapeHtml(it.label) + "</span>";
      nav.appendChild(a);
    });
    document.body.appendChild(nav);
  }

  function daysAgoISO(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function bandMaster(total) {
    if (total == null) return "—";
    if (total <= 30) return "Critical";
    if (total <= 45) return "Poor";
    if (total <= 60) return "Improve";
    if (total <= 69) return "Good";
    return "Excellent";
  }

  function bandWeekly(total) {
    if (total == null) return "—";
    if (total <= 14) return "Critical";
    if (total <= 21) return "Poor";
    if (total <= 28) return "Improve";
    if (total <= 32) return "Good";
    return "Excellent";
  }

  function suggestScoreFromValues(values, maxScore) {
    maxScore = maxScore == null ? 5 : maxScore;
    const vals = (values || []).filter(Boolean);
    if (!vals.length) return null;
    let score = maxScore;
    if (vals.some((v) => v === "critical")) score = Math.min(score, 1);
    else if (vals.filter((v) => v === "major").length >= 2) score = Math.min(score, 2);
    else if (vals.some((v) => v === "major")) score = Math.min(score, 3);
    else if (vals.filter((v) => v === "minor").length >= 3) score = Math.min(score, 3);
    else if (vals.some((v) => v === "minor")) score = Math.min(score, 4);
    const passRate = vals.filter((v) => v === "pass" || v === "done" || v === "yes").length / vals.length;
    if (passRate >= 0.95 && score > 4) score = 5;
    return score;
  }

  function wireDebugPanel() {
    if (sessionStorage.getItem("storeInspect.debug") !== "1") return;
    let panel = document.getElementById("debugPanel");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "debugPanel";
      panel.style.cssText = "position:fixed;bottom:60px;left:8px;right:8px;max-height:120px;overflow:auto;background:#111;color:#9f9;font:11px monospace;padding:8px;z-index:9999;border-radius:8px;opacity:0.92";
      document.body.appendChild(panel);
    }
    const db = loadDB();
    const log = (db.auditLog || []).slice(0, 5).map((e) => e.action + ":" + (e.detail || "")).join(" | ");
    panel.textContent = "storage=" + Math.round(storageSizeBytes() / 1024) + "KB · actions=" + (db.actions || []).length + " · log: " + log;
  }

  function computeKpisRaw(db) {
    const open = db.actions.filter((a) => a.status !== "done");
    const p0p1 = open.filter((a) => a.severity === "P0" || a.severity === "P1");
    const overdue = open.filter((a) => a.deadline && a.deadline < todayISO());
    const daily = db.daily[todayISO()];
    const weeklies = Object.values(db.weekly || {}).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    const masters = Object.values(db.master || {}).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    const pest7 = (db.pest || []).filter((p) => p.kind === "sighting" && (p.date || "") >= daysAgoISO(7));
    const deadRs = (db.deadStock || []).reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.unitCost) || 0), 0);
    const writeRs = (db.deadStock || [])
      .filter((r) => r.decision === "DISPOSE" || r.decision === "QUARANTINE")
      .reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.unitCost) || 0), 0);
    const dailyStreak = calcDailyStreak(db);
    const specialtyDueCount = typeof dueAuditsSummary === "function" ? dueAuditsSummary().filter((x) => x.due.due).length : 0;
    return {
      open: open.length,
      p0p1: p0p1.length,
      overdue: overdue.length,
      dailyProgress: daily ? daily.progress || 0 : 0,
      weeklyScore: weeklies[0] ? weeklies[0].total : null,
      masterScore: masters[0] ? masters[0].total : null,
      masterBand: masters[0] ? bandMaster(masters[0].total) : "—",
      weeklyBand: weeklies[0] ? bandWeekly(weeklies[0].total) : "—",
      pest7: pest7.length,
      deadRs: Math.round(deadRs),
      writeRs: Math.round(writeRs),
      dailyStreak,
      specialtyDueCount,
      buyFood: (weeklies[0] && weeklies[0].buyFood) || (masters[0] && masters[0].buyFood) || "",
      lastBackupISO: db.settings.lastBackupISO || "",
    };
  }

  function kpiFingerprint(db) {
    return [db.actions.length, db.pest.length, db.settings.lastBackupISO, Object.keys(db.daily).length].join("|");
  }

  function computeKpis(db) {
    db = db || loadDB();
    const fp = kpiFingerprint(db);
    const now = Date.now();
    if (_kpiCache && _kpiCacheKey === fp && now - _kpiCacheAt < KPI_CACHE_TTL_MS) return _kpiCache;
    _kpiCache = computeKpisRaw(db);
    _kpiCacheKey = fp;
    _kpiCacheAt = now;
    return _kpiCache;
  }

  function calcDailyStreak(db) {
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const day = daysAgoISO(i);
      const d = db.daily[day];
      if (d && (d.progress || 0) >= 80) streak += 1;
      else if (i === 0) continue;
      else break;
    }
    return streak;
  }

  function weeklySeries(db, n) {
    n = n || 12;
    const entries = Object.values(db.weekly || {})
      .filter((w) => w && w.date)
      .sort((a, b) => (a.date || "").localeCompare(b.date || ""))
      .slice(-n);
    return entries.map((w) => ({
      label: (w.date || "").slice(5),
      value: w.total != null ? w.total : null,
    }));
  }

  function dailyCompletionSeries(db, n) {
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const day = daysAgoISO(i);
      const d = db.daily[day];
      out.push({ label: day.slice(5), value: d ? d.progress || 0 : 0 });
    }
    return out;
  }

  function pestSeries(db, n) {
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const day = daysAgoISO(i);
      const count = (db.pest || []).filter((p) => p.kind === "sighting" && p.date === day).length;
      out.push({ label: day.slice(5), value: count });
    }
    return out;
  }

  function actionAging(db) {
    const open = db.actions.filter((a) => a.status !== "done");
    return {
      P0: open.filter((a) => a.severity === "P0").length,
      P1: open.filter((a) => a.severity === "P1").length,
      P2: open.filter((a) => a.severity === "P2").length,
      P3: open.filter((a) => a.severity === "P3").length,
      P4: open.filter((a) => a.severity === "P4").length,
    };
  }

  function staffSelect(el, current) {
    const db = loadDB();
    el.innerHTML = "";
    const opt0 = document.createElement("option");
    opt0.value = "";
    opt0.textContent = "Select staff";
    el.appendChild(opt0);
    (db.settings.staffList || []).forEach((name) => {
      const o = document.createElement("option");
      o.value = name;
      o.textContent = name;
      if (name === current) o.selected = true;
      el.appendChild(o);
    });
    const other = document.createElement("option");
    other.value = "__other__";
    other.textContent = "Other…";
    el.appendChild(other);
  }

  function ensureSingleAccordion(root) {
    root.addEventListener("toggle", (e) => {
      const t = e.target;
      if (t.tagName !== "DETAILS" || !t.open) return;
      root.querySelectorAll("details.section").forEach((d) => {
        if (d !== t) d.open = false;
      });
    });
  }

  function listSpecialtySessions(auditId) {
    const db = loadDB();
    const bag = (db.specialty || {})[auditId] || {};
    return Object.keys(bag).sort().reverse();
  }

  function getSpecialty(auditId, sessionKey) {
    const db = loadDB();
    db.specialty = db.specialty || {};
    db.specialty[auditId] = db.specialty[auditId] || {};
    return db.specialty[auditId][sessionKey] || null;
  }

  function specialtySessionIncomplete(state, audit) {
    if (!state || !audit) return false;
    const ids = [];
    audit.sections.forEach((sec) => sec.items.forEach((_, i) => ids.push(sec.id + "_" + i)));
    return countAnswered(state.items || {}, ids) < ids.length;
  }

  function resolveSpecialtySessionKey(auditId, audit) {
    const date = todayISO();
    const sameDayKeys = listSpecialtySessions(auditId)
      .filter((k) => k.startsWith(date + "_"))
      .sort();
    for (let i = sameDayKeys.length - 1; i >= 0; i--) {
      const s = getSpecialty(auditId, sameDayKeys[i]);
      if (specialtySessionIncomplete(s, audit)) return sameDayKeys[i];
    }
    return date + "_" + (sameDayKeys.length + 1);
  }

  function saveSpecialty(auditId, sessionKey, state) {
    const db = loadDB();
    db.specialty = db.specialty || {};
    db.specialty[auditId] = db.specialty[auditId] || {};
    db.specialty[auditId][sessionKey] = state;
    saveDB(db);
  }

  function latestSpecialty(auditId) {
    const keys = listSpecialtySessions(auditId);
    if (!keys.length) return null;
    return { key: keys[0], state: getSpecialty(auditId, keys[0]) };
  }

  function specialtyDue(audit, latest) {
    if (!latest || !latest.state) return { due: true, label: "Never run", level: "due" };
    const last = latest.state.date || (latest.key || "").slice(0, 10);
    if (!last) return { due: true, label: "Never run", level: "due" };
    const days = audit.cadenceDays || 7;
    const next = new Date(last + "T00:00:00");
    next.setDate(next.getDate() + days);
    const today = new Date(todayISO() + "T00:00:00");
    if (today >= next) return { due: true, label: "Due now", level: "due" };
    const diff = Math.ceil((next - today) / 86400000);
    return { due: false, label: "OK · next in " + diff + "d", level: "ok" };
  }

  function scoreSpecialty(state, scoreMax) {
    const vals = Object.values(state.items || {}).map((x) => x && x.value).filter(Boolean);
    if (!vals.length) return 0;
    const pts = vals.map((v) => {
      if (v === "pass" || v === "done" || v === "yes") return 1;
      if (v === "minor") return 0.6;
      if (v === "major" || v === "issue" || v === "no") return 0.25;
      if (v === "critical") return 0;
      if (v === "na") return null;
      return 0.5;
    }).filter((x) => x != null);
    if (!pts.length) return 0;
    const avg = pts.reduce((a, b) => a + b, 0) / pts.length;
    return Math.round(avg * (scoreMax || 20));
  }

  function specialtySeries(auditId, n) {
    const keys = listSpecialtySessions(auditId).slice(0, n).reverse();
    return keys.map((k) => {
      const s = getSpecialty(auditId, k);
      return { label: (s && s.date ? s.date : k).slice(5), value: s && s.total != null ? s.total : null };
    });
  }

  function dueAuditsSummary() {
    if (!window.StoreAudits) return [];
    return StoreAudits.allAudits().map((a) => {
      const latest = latestSpecialty(a.id);
      const due = specialtyDue(a, latest);
      return { audit: a, latest, due };
    });
  }

  function buildTextSummary(db) {
    db = db || loadDB();
    const open = db.actions.filter((a) => a.status !== "done");
    const p0 = open.filter((a) => a.severity === "P0" || a.severity === "P1");
    const overdue = open.filter((a) => a.deadline && a.deadline < todayISO());
    const daily = db.daily[todayISO()];
    const weeklies = Object.values(db.weekly || {}).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    const masters = Object.values(db.master || {}).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    const lastW = weeklies[0];
    const lastM = masters[0];
    const pestWeek = (db.pest || []).filter((p) => p.kind === "sighting" && (p.date || "") >= daysAgoISO(7));
    const deadRs = (db.deadStock || []).reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.unitCost) || 0), 0);
    const writeRs = (db.deadStock || [])
      .filter((r) => r.decision === "DISPOSE" || r.decision === "QUARANTINE")
      .reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.unitCost) || 0), 0);
    const due = dueAuditsSummary().filter((x) => x.due.due);
    const lines = [
      "STORE INSPECTION SUMMARY",
      "Store: " + (db.settings.storeName || "—"),
      "Date: " + todayISO() + " " + nowTime(),
      "",
      "TODAY DAILY: " + (daily && daily.progress != null ? daily.progress + "%" : "not started"),
      "LAST WEEKLY: " + (lastW && lastW.total != null ? lastW.total + "/35" : "—"),
      "LAST MASTER: " + (lastM && lastM.total != null ? lastM.total + "/75 (" + bandMaster(lastM.total) + ")" : "—"),
      "",
      "OPEN ACTIONS: " + open.length,
      "P0/P1 OPEN: " + p0.length,
      "OVERDUE: " + overdue.length,
      "PEST SIGHTINGS (7d): " + pestWeek.length,
      "DEAD STOCK COST Rs: " + Math.round(deadRs),
      "WRITE-OFF/QUARANTINE Rs: " + Math.round(writeRs),
      "SPECIALTY AUDITS DUE: " + due.length,
      "",
      "DUE AUDITS:",
    ];
    due.slice(0, 8).forEach((d, i) => lines.push(i + 1 + ". " + d.audit.name));
    if (!due.length) lines.push("(none)");
    const inv = latestSpecialty("inventory20");
    if (inv && inv.state && inv.state.accuracyPct != null) {
      lines.push("", "LAST INVENTORY×20 ACCURACY: " + inv.state.accuracyPct + "%");
    }
    const heat = pestHeatmap(db, 30).filter((x) => x.value > 0).slice(0, 3);
    if (heat.length) {
      lines.push("", "TOP PEST ZONES (30d):");
      heat.forEach((h, i) => lines.push(i + 1 + ". " + h.label + " ×" + h.value));
    }
    lines.push("", "TOP OPEN P0/P1:");
    p0.slice(0, 8).forEach((a, i) => {
      lines.push(i + 1 + ". [" + a.severity + "] " + (a.problem || "") + " @ " + (a.location || "") + " due " + (a.deadline || "—"));
    });
    if (!p0.length) lines.push("(none)");
    lines.push("", "Would I buy food here? " + ((lastW && lastW.buyFood) || (lastM && lastM.buyFood) || "—"));
    return lines.join("\n");
  }

  function globalSearch(query, limit) {
    query = (query || "").trim().toLowerCase();
    limit = limit || 40;
    if (!query || query.length < 2) return [];
    const db = loadDB();
    const out = [];
    function push(type, id, title, meta, href) {
      if (out.length >= limit) return;
      out.push({ type, id, title, meta, href });
    }
    (db.actions || []).forEach((a) => {
      const hay = [a.problem, a.location, a.action, a.owner, a.severity].join(" ").toLowerCase();
      if (hay.includes(query)) push("action", a.id, a.problem || "(action)", (a.severity || "") + " · " + (a.location || ""), "./actions.html");
    });
    (db.pest || []).forEach((p) => {
      const hay = [p.what, p.zone, p.location, p.kind].join(" ").toLowerCase();
      if (hay.includes(query)) push("pest", p.id, (p.kind || "pest") + ": " + (p.what || ""), (p.date || "") + " · " + (p.zone || ""), "./pest.html");
    });
    (db.deadStock || []).forEach((r) => {
      const hay = [r.product, r.location, r.condition, r.decision].join(" ").toLowerCase();
      if (hay.includes(query)) push("deadstock", r.id, r.product || "(item)", (r.decision || "") + " · Rs " + Math.round((Number(r.qty) || 0) * (Number(r.unitCost) || 0)), "./deadstock.html");
    });
    Object.keys(db.daily || {}).forEach((day) => {
      if (day.includes(query)) push("daily", day, "Daily " + day, (db.daily[day].progress || 0) + "%", "./daily.html");
    });
    return out;
  }

  function buildComplianceReportData(db) {
    db = db || loadDB();
    const k = computeKpis(db);
    const open = (db.actions || []).filter((a) => a.status !== "done");
    const weeklies = Object.values(db.weekly || {}).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    const masters = Object.values(db.master || {}).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    return {
      generatedAt: new Date().toISOString(),
      storeName: db.settings.storeName || "Store",
      storeId: db.settings.storeId || "",
      organizationId: db.settings.organizationId || "",
      periodLabel: todayISO(),
      kpis: k,
      weeklyTrend: weeklySeries(db, 8),
      pestHeatmap: pestHeatmap(db, 30).filter((x) => x.value > 0),
      openActions: open.slice(0, 25),
      lastWeekly: weeklies[0] || null,
      lastMaster: masters[0] || null,
      summaryText: buildTextSummary(db),
    };
  }

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch((e) => console.warn("SW register failed", e));
  }

  window.addEventListener("pagehide", () => flushPendingSave());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushPendingSave();
  });

  window.StoreApp = {
    NOTE_CHIPS,
    STORE_ZONES,
    BACKUP_FORMAT,
    BACKUP_VERSION,
    MIDDAY_IDS,
    SOURCE_PREFIX,
    todayISO,
    nowTime,
    daysAgoISO,
    loadDB,
    saveDB,
    saveDBImmediate,
    flushPendingSave,
    storageSizeBytes,
    checkStorageHealth,
    EventBus,
    EVENTS,
    uid,
    escapeHtml,
    toast,
    setSavePill,
    downloadText,
    downloadBytes,
    exportRecord,
    exportTextSummary,
    exportPhotosZip,
    buildTextSummary,
    buildComplianceReportData,
    globalSearch,
    auditLogEntry,
    importJSON,
    requirePin,
    setManagerPin,
    ensurePinMigrated,
    verifyPin,
    sanitizeForExport,
    validateImportPayload,
    markActionDone,
    reopenAction,
    addAction,
    upsertAction,
    actionShouldEmitP0Open,
    isUrgentSeverity,
    validateWebhookUrl,
    ensureEntryAgeActions,
    isEntryAgeBad,
    maybeUpsertFromCheck,
    renderRating,
    createCheckItem,
    countAnswered,
    updateProgress,
    wireSettingsBasics,
    wireCrossTabWarning,
    wireDebugPanel,
    renderBottomNav,
    bandMaster,
    bandWeekly,
    suggestScoreFromValues,
    computeKpis,
    weeklySeries,
    dailyCompletionSeries,
    pestSeries,
    pestHeatmap,
    actionAging,
    staffSelect,
    ensureSingleAccordion,
    compressImageFile,
    savePhotoBlob,
    getPhoto,
    getPhotoThumb,
    getPhotoRecord,
    listAllPhotos,
    storeSlug,
    blankInventoryRow,
    ensureInventoryCounts,
    inventoryAccuracy,
    reminderStatus,
    maybeEmitDailyIncomplete,
    middayIncomplete,
    maybeNotifyMidday,
    listSpecialtySessions,
    getSpecialty,
    saveSpecialty,
    latestSpecialty,
    specialtyDue,
    specialtySessionIncomplete,
    resolveSpecialtySessionKey,
    scoreSpecialty,
    specialtySeries,
    dueAuditsSummary,
  };
})();
