/* Store Inspection Tablet — shared core v4 */
(function () {
  const DB_KEY = "storeInspect.v1";
  const BAK_KEY = "storeInspect.v1.bak";
  const PHOTO_DB = "storeInspectPhotos";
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
      version: 4,
      settings: {
        storeName: "",
        managerPin: "",
        pinEnabled: false,
        simpleMode: false,
        staffList: [],
        lastBackupISO: "",
        language: "en",
        remindMidday: true,
        middayHour: 12,
        notifyMidday: false,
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
    };
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return defaultDB();
      const parsed = JSON.parse(raw);
      return migrate(parsed);
    } catch (e) {
      try {
        const bak = localStorage.getItem(BAK_KEY);
        if (bak) return migrate(JSON.parse(bak));
      } catch (_) {}
      return defaultDB();
    }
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
    if (db.settings.remindMidday == null) db.settings.remindMidday = true;
    if (db.settings.middayHour == null) db.settings.middayHour = 12;
    if (db.settings.notifyMidday == null) db.settings.notifyMidday = false;
    db.version = Math.max(4, db.version || 4);
    return db;
  }

  function saveDB(db) {
    try {
      const prev = localStorage.getItem(DB_KEY);
      if (prev) localStorage.setItem(BAK_KEY, prev);
      localStorage.setItem(DB_KEY, JSON.stringify(db));
      setSavePill("Auto-saved " + nowTime(), true);
      return true;
    } catch (err) {
      setSavePill("Storage full — export!", false);
      toast("Storage full. Export backup, then delete old photos/items.");
      return false;
    }
  }

  function uid() {
    return "id_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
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
    downloadText(
      storeSlug() + "_" + kind + "_" + stamp + ".json",
      JSON.stringify({ kind, exportedAt: new Date().toISOString(), store: loadDB().settings.storeName, data }, null, 2),
      "application/json"
    );
    const db = loadDB();
    db.settings.lastBackupISO = stamp;
    saveDB(db);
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

  function importJSON(text) {
    const incoming = JSON.parse(text);
    const payload = incoming.data && incoming.kind === "ALL" ? incoming.data : incoming.data || incoming;
    if (!payload || typeof payload !== "object") throw new Error("Invalid file");
    const current = loadDB();
    const merged = migrate(Object.assign({}, current, payload));
    // merge arrays by id where possible
    merged.actions = mergeById(current.actions, payload.actions || []);
    merged.pest = mergeById(current.pest, payload.pest || []);
    merged.deadStock = mergeById(current.deadStock, payload.deadStock || []);
    merged.disposal = mergeById(current.disposal, payload.disposal || []);
    if (payload.settings) merged.settings = Object.assign({}, current.settings, payload.settings);
    if (payload.daily) merged.daily = Object.assign({}, current.daily, payload.daily);
    if (payload.weekly) merged.weekly = Object.assign({}, current.weekly, payload.weekly);
    if (payload.master) merged.master = Object.assign({}, current.master, payload.master);
    if (payload.scorecards) merged.scorecards = Object.assign({}, current.scorecards, payload.scorecards);
    if (payload.specialty) {
      merged.specialty = merged.specialty || {};
      Object.keys(payload.specialty).forEach((aid) => {
        merged.specialty[aid] = Object.assign({}, current.specialty[aid] || {}, payload.specialty[aid] || {});
      });
    }
    if (payload.quizzes) merged.quizzes = Object.assign({}, current.quizzes || {}, payload.quizzes || {});
    if (payload.returns) merged.returns = mergeById(current.returns || [], payload.returns || []);
    saveDB(merged);
    toast("Import merged");
    return merged;
  }

  function mergeById(a, b) {
    const map = {};
    (a || []).forEach((x) => (map[x.id] = x));
    (b || []).forEach((x) => {
      if (!x || !x.id) return;
      map[x.id] = Object.assign({}, map[x.id] || {}, x);
    });
    return Object.values(map).sort((x, y) => (y.dateFound || y.date || "").localeCompare(x.dateFound || x.date || ""));
  }

  function requirePin(reason) {
    const db = loadDB();
    if (!db.settings.pinEnabled || !db.settings.managerPin) return true;
    const entered = prompt((reason || "Manager PIN required") + "\nEnter PIN:");
    if (entered === db.settings.managerPin) return true;
    toast("PIN incorrect");
    return false;
  }

  function upsertAction(partial) {
    const db = loadDB();
    let item;
    if (partial.sourceId) {
      item = db.actions.find((a) => a.sourceId === partial.sourceId);
    }
    if (item) {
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
    }
    saveDB(db);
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

  function openPhotoDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(PHOTO_DB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("photos")) db.createObjectStore("photos", { keyPath: "id" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function savePhotoBlob(dataUrl) {
    const id = uid();
    try {
      const db = await openPhotoDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction("photos", "readwrite");
        tx.objectStore("photos").put({ id, dataUrl, createdAt: new Date().toISOString() });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return id;
    } catch (e) {
      toast("Photo storage unavailable");
      return null;
    }
  }

  async function getPhoto(id) {
    try {
      const db = await openPhotoDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("photos", "readonly");
        const req = tx.objectStore("photos").get(id);
        req.onsuccess = () => resolve(req.result ? req.result.dataUrl : null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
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
    } catch {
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
    const files = [
      {
        name: "manifest.json",
        data: new TextEncoder().encode(
          JSON.stringify(
            {
              store: loadDB().settings.storeName,
              exportedAt: new Date().toISOString(),
              count: photos.length,
              photos: photos.map((p) => ({ id: p.id, createdAt: p.createdAt || "" })),
            },
            null,
            2
          )
        ),
      },
    ];
    photos.forEach((p, i) => {
      const bytes = dataUrlToUint8(p.dataUrl);
      const name = "photos/" + String(i + 1).padStart(3, "0") + "_" + (p.id || "img") + ".jpg";
      files.push({ name, data: bytes });
    });
    const zip = buildZip(files);
    downloadBytes(storeSlug() + "_PHOTOS_" + todayISO() + ".zip", zip, "application/zip");
    const db = loadDB();
    db.settings.lastBackupISO = todayISO();
    saveDB(db);
    toast("Photos ZIP exported (" + photos.length + ")");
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
    const middayIds = ["m1", "m2", "m3", "m4", "m5", "m6", "m7"];
    return middayIds.some((k) => !daily.items[k] || !daily.items[k].value);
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

  async function maybeNotifyMidday() {
    const db = loadDB();
    const st = reminderStatus(db);
    if (!st.show || !db.settings.notifyMidday) return;
    if (!("Notification" in window)) return;
    if (Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch (_) {}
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
    } catch (_) {}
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
          const src = await getPhoto(id);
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

  function wireSettingsBasics() {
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

  function computeKpis(db) {
    db = db || loadDB();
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
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const day = daysAgoISO(i);
      // find weekly entries near that week — simplify: use exact date match or closest
      const w = db.weekly[day];
      out.push({ label: day.slice(5), value: w && w.total != null ? w.total : null });
    }
    return out;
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

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  window.StoreApp = {
    NOTE_CHIPS,
    STORE_ZONES,
    todayISO,
    nowTime,
    daysAgoISO,
    loadDB,
    saveDB,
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
    importJSON,
    requirePin,
    addAction,
    upsertAction,
    maybeUpsertFromCheck,
    renderRating,
    createCheckItem,
    countAnswered,
    updateProgress,
    wireSettingsBasics,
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
    listAllPhotos,
    storeSlug,
    blankInventoryRow,
    ensureInventoryCounts,
    inventoryAccuracy,
    reminderStatus,
    middayIncomplete,
    maybeNotifyMidday,
    listSpecialtySessions,
    getSpecialty,
    saveSpecialty,
    latestSpecialty,
    specialtyDue,
    scoreSpecialty,
    specialtySeries,
    dueAuditsSummary,
  };
})();
