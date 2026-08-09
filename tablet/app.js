/* Shared tablet app helpers */
(function () {
  const DB_KEY = "storeInspect.v1";

  function todayISO() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
  }

  function loadDB() {
    try {
      return JSON.parse(localStorage.getItem(DB_KEY)) || defaultDB();
    } catch {
      return defaultDB();
    }
  }

  function defaultDB() {
    return {
      settings: { storeName: "", managerPin: "" },
      daily: {},
      weekly: {},
      master: {},
      actions: [],
      pest: [],
      deadStock: [],
    };
  }

  function saveDB(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function uid() {
    return "id_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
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
    el._t = setTimeout(() => el.classList.remove("show"), 1600);
  }

  function setSavePill(text, saved) {
    const pill = document.querySelector(".save-pill");
    if (!pill) return;
    pill.textContent = text;
    pill.classList.toggle("saved", !!saved);
  }

  function downloadText(filename, text, type) {
    const blob = new Blob([text], { type: type || "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportRecord(kind, data) {
    const db = loadDB();
    const store = (db.settings.storeName || "Store").replace(/\s+/g, "_");
    const stamp = todayISO();
    downloadText(`${store}_${kind}_${stamp}.json`, JSON.stringify({ kind, exportedAt: new Date().toISOString(), store: db.settings.storeName, data }, null, 2));
    toast("Exported");
  }

  function addAction(partial) {
    const db = loadDB();
    const item = {
      id: uid(),
      dateFound: todayISO(),
      problem: "",
      severity: "P2",
      location: "",
      action: "",
      owner: "",
      deadline: "",
      status: "open",
      ...partial,
    };
    db.actions.unshift(item);
    saveDB(db);
    return item;
  }

  function renderRating(container, value, onChange, mode) {
    // mode: status | yesno | done
    container.innerHTML = "";
    let options;
    if (mode === "yesno") {
      options = [
        { v: "yes", label: "YES", cls: "yes" },
        { v: "no", label: "NO", cls: "no" },
      ];
      container.className = "rating-row binary";
    } else if (mode === "done") {
      options = [
        { v: "done", label: "DONE", cls: "done" },
        { v: "issue", label: "ISSUE", cls: "issue" },
        { v: "na", label: "N/A", cls: "na" },
      ];
      container.className = "rating-row done";
    } else {
      options = [
        { v: "pass", label: "PASS", cls: "pass" },
        { v: "minor", label: "MINOR", cls: "minor" },
        { v: "major", label: "MAJOR", cls: "major" },
        { v: "critical", label: "CRIT", cls: "critical" },
      ];
      container.className = "rating-row";
    }
    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rate-btn" + (value === opt.v ? ` active ${opt.cls}` : "");
      btn.textContent = opt.label;
      btn.addEventListener("click", () => onChange(opt.v));
      container.appendChild(btn);
    });
  }

  function createCheckItem(opts) {
    // opts: { id, text, mode, value, note, onUpdate }
    const wrap = document.createElement("div");
    wrap.className = "check-item";
    wrap.dataset.id = opts.id;
    const q = document.createElement("div");
    q.className = "q";
    q.textContent = opts.text;
    const row = document.createElement("div");
    const note = document.createElement("textarea");
    note.className = "notes";
    note.placeholder = "Notes / action (required for Major/Critical/Issue)";
    note.value = opts.note || "";
    const paint = (val) => {
      renderRating(row, val, (next) => {
        opts.onUpdate({ value: next, note: note.value });
        paint(next);
        if ((next === "critical" || next === "major" || next === "issue" || next === "no") && note.value.trim()) {
          // optional nudge only
        }
      }, opts.mode || "status");
    };
    note.addEventListener("change", () => opts.onUpdate({ value: opts.getValue(), note: note.value }));
    note.addEventListener("blur", () => opts.onUpdate({ value: opts.getValue(), note: note.value }));
    wrap.appendChild(q);
    wrap.appendChild(row);
    wrap.appendChild(note);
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
    if (elText) elText.textContent = `${answered}/${total} · ${pct}%`;
  }

  function wireSettingsBasics() {
    const db = loadDB();
    document.querySelectorAll("[data-store-name]").forEach((el) => {
      el.textContent = db.settings.storeName || "Store Inspection";
    });
  }

  // Register SW when served over http(s)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  window.StoreApp = {
    todayISO,
    loadDB,
    saveDB,
    uid,
    toast,
    setSavePill,
    downloadText,
    exportRecord,
    addAction,
    renderRating,
    createCheckItem,
    countAnswered,
    updateProgress,
    wireSettingsBasics,
  };
})();
