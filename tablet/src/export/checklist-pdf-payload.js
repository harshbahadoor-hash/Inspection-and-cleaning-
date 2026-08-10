import { isBadValue, valueLabel, sanitizePdfText } from "./pdf-labels.js";

function basePayload(kind, sessionKey, store, opts) {
  return {
    kind,
    sessionKey,
    title: opts.title || kind,
    generatedAt: new Date().toISOString(),
    store: {
      name: store.name || "Store",
      storeId: store.storeId || "",
      organizationId: store.organizationId || "",
    },
    meta: {},
    sections: [],
    footer: [],
    options: {
      includePhotos: opts.includePhotos !== false,
      onlyBadItems: !!opts.onlyBadItems,
      maxPhotosPerItem: opts.maxPhotosPerItem || 4,
      maxTotalPhotos: opts.maxTotalPhotos || 60,
      photoQuality: opts.photoQuality || "appendix",
    },
  };
}

function mapItem(id, text, cue, value, note, photoIds, mode, alertYesIsBad) {
  const bad = isBadValue(value, mode, alertYesIsBad);
  return {
    id,
    text: text || "",
    cue: cue || "",
    value: value || "",
    valueLabel: valueLabel(value, mode, alertYesIsBad),
    note: note || "",
    photoIds: (photoIds || []).slice(0, 4),
    mode: mode || "status",
    alertYesIsBad: !!alertYesIsBad,
    bad,
  };
}

function filterSections(sections, onlyBadItems) {
  if (!onlyBadItems) return sections;
  return sections
    .map((sec) => {
      const items = (sec.items || []).filter((it) => it.bad);
      if (!items.length) return null;
      return Object.assign({}, sec, { items });
    })
    .filter(Boolean);
}

function buildDailyPayload(sessionKey, db, schema, store, opts) {
  const state = (db.daily || {})[sessionKey];
  if (!state) throw new Error("No daily checklist for " + sessionKey);
  const out = basePayload("daily", sessionKey, store, Object.assign({ title: "Daily Opening / Closing Checklist" }, opts));
  out.meta = {
    staffName: state.staffName || "",
    shift: state.shift || "",
    progress: state.progress || 0,
    alertNotes: state.alertNotes || "",
  };
  const sections = schema.sections || {};
  Object.keys(sections).forEach((key) => {
    if (key === "food") return;
    const sec = sections[key];
    const mode = sec.mode || (key === "alerts" ? "yesno" : "done");
    const alertYesIsBad = sec.alertYesIsBad !== false && key === "alerts";
    const items = (sec.items || []).map((it) => {
      const cur = (state.items || {})[it.id] || {};
      const pids = ((state.photoIds || {})[it.id]) || [];
      return mapItem(it.id, it.text, it.cue, cur.value, cur.note, pids, mode, alertYesIsBad || sec.alertYesIsBad);
    });
    out.sections.push({ id: key, title: sec.title || key, cue: "", items });
  });
  const foodSec = sections.food;
  if (foodSec) {
    const hints = foodSec.hints || [];
    const foodItems = (state.food || []).map((row, i) => {
      const label = (row.product || "").trim() || "Food item " + (i + 1);
      const hint = hints[i] || "";
      const parts = [];
      if (row.dateOk) parts.push("Date: " + valueLabel(row.dateOk, "yesno", false));
      if (row.packOk) parts.push("Pack: " + valueLabel(row.packOk, "yesno", false));
      const bad = row.dateOk === "no" || row.packOk === "no";
      return {
        id: "food_" + i,
        text: label + (hint ? " (" + hint + ")" : ""),
        cue: hint,
        value: bad ? "no" : row.dateOk && row.packOk ? "yes" : "",
        valueLabel: bad ? "FAIL" : row.dateOk && row.packOk ? "PASS" : "—",
        note: row.action || "",
        photoIds: [],
        mode: "yesno",
        bad,
      };
    });
    out.sections.push({ id: "food", title: foodSec.title || "Food spot-check", items: foodItems });
  }
  out.sections = filterSections(out.sections, out.options.onlyBadItems);
  return out;
}

function buildWeeklyPayload(sessionKey, db, schema, store, opts) {
  const state = (db.weekly || {})[sessionKey];
  if (!state) throw new Error("No weekly checklist for " + sessionKey);
  const out = basePayload("weekly", sessionKey, store, Object.assign({ title: schema.title || "Weekly Store Inspection" }, opts));
  out.meta = {
    inspector: state.inspector || "",
    total: state.total || 0,
    scoreMax: schema.scoreMax || 35,
    overrideReason: state.overrideReason || "",
    scores: state.scores || {},
  };
  (schema.sections || []).forEach((sec) => {
    const items = (sec.items || []).map((it) => {
      const cur = (state.items || {})[it.id] || {};
      const pids = ((state.photoIds || {})[it.id]) || [];
      return mapItem(it.id, it.text, "", cur.value, cur.note, pids, sec.mode || "status", false);
    });
    out.sections.push({ id: sec.id, title: sec.title, cue: sec.cue || "", items });
  });
  (schema.footerFields || []).forEach((ff) => {
    const val = state[ff.stateKey];
    out.footer.push({
      id: ff.id,
      title: ff.title,
      value: val || "",
      valueLabel: ff.mode === "yesno" ? valueLabel(val, "yesno", false) : sanitizePdfText(val, 500),
      note: ff.noteKey ? state[ff.noteKey] || "" : ff.actionKey ? state[ff.actionKey] || "" : "",
    });
  });
  out.sections = filterSections(out.sections, out.options.onlyBadItems);
  return out;
}

function buildMasterPayload(sessionKey, db, schema, store, opts) {
  const state = (db.master || {})[sessionKey];
  if (!state) throw new Error("No master session for " + sessionKey);
  const out = basePayload("master", sessionKey, store, Object.assign({ title: schema.title || "Master Full Store Audit" }, opts));
  out.meta = {
    inspector: state.inspector || "",
    total: state.total || 0,
    scoreMax: schema.scoreMax || 75,
    scores: state.scores || {},
    archived: !!state.archived,
  };
  (schema.sections || []).forEach((sec) => {
    const items = (sec.items || []).map((it) => {
      const cur = (state.items || {})[it.id] || {};
      const pids = ((state.photoIds || {})[it.id]) || [];
      return mapItem(it.id, it.text, "", cur.value, cur.note, pids, sec.mode || "status", false);
    });
    out.sections.push({ id: sec.id, title: sec.title, cue: sec.cue || "", items });
  });
  (schema.footerFields || []).forEach((ff) => {
    const val = state[ff.stateKey];
    out.footer.push({
      id: ff.id,
      title: ff.title,
      value: val || "",
      valueLabel: ff.mode === "yesno" ? valueLabel(val, "yesno", false) : sanitizePdfText(val, 800),
      note: "",
    });
  });
  out.sections = filterSections(out.sections, out.options.onlyBadItems);
  return out;
}

function buildSpecialtyPayload(auditId, sessionKey, db, audit, store, opts) {
  const state = ((db.specialty || {})[auditId] || {})[sessionKey];
  if (!state) throw new Error("No specialty session " + auditId + " / " + sessionKey);
  if (!audit) throw new Error("Unknown audit " + auditId);
  const out = basePayload("specialty", sessionKey, store, Object.assign({ title: audit.name || auditId, auditId }, opts));
  out.meta = {
    inspector: state.inspector || "",
    sessionNote: state.sessionNote || "",
    total: state.total || 0,
    scoreMax: audit.scoreMax || state.max || 0,
    summary: state.summary || "",
    cadence: audit.cadence || "",
  };
  (audit.sections || []).forEach((sec) => {
    const items = (sec.items || []).map((text, i) => {
      const id = sec.id + "_" + i;
      const cur = (state.items || {})[id] || {};
      const pids = ((state.photoIds || {})[id]) || [];
      const label = typeof text === "string" ? text : text.text || "";
      return mapItem(id, label, sec.cue || "", cur.value, cur.note, pids, "status", false);
    });
    out.sections.push({ id: sec.id, title: sec.title || sec.id, cue: sec.cue || "", items });
  });
  if (auditId === "inventory20" && state.counts) {
    const rows = (state.counts || []).filter((r) => (r.sku || "").trim());
    if (rows.length) {
      out.sections.push({
        id: "inventory_counts",
        title: "Inventory count sheet",
        items: rows.map((r, i) => ({
          id: "inv_" + i,
          text: sanitizePdfText(r.sku, 80),
          cue: r.zone || "",
          value: r.physical !== "" && r.system !== "" && Number(r.physical) !== Number(r.system) ? "issue" : "pass",
          valueLabel: r.physical !== "" && r.system !== "" ? "Phys " + r.physical + " / Sys " + r.system : "—",
          note: r.note || "",
          photoIds: [],
          bad: r.physical !== "" && r.system !== "" && Number(r.physical) !== Number(r.system),
        })),
      });
    }
  }
  out.sections = filterSections(out.sections, out.options.onlyBadItems);
  return out;
}

/**
 * @param {object} params
 * @param {string} params.kind - daily|weekly|master|specialty
 * @param {string} params.sessionKey
 * @param {string} [params.auditId] - required for specialty
 * @param {object} params.db - full store DB
 * @param {object} params.schemas - { daily, weekly, master, getAudit(id) }
 * @param {object} [params.opts]
 */
export function buildChecklistPdfPayload(params) {
  const kind = params.kind;
  const sessionKey = params.sessionKey;
  const db = params.db || {};
  const schemas = params.schemas || {};
  const opts = params.opts || {};
  const store = {
    name: (db.settings && db.settings.storeName) || "Store",
    storeId: (db.settings && db.settings.storeId) || "",
    organizationId: (db.settings && db.settings.organizationId) || "",
  };
  if (kind === "daily") {
    if (!schemas.daily) throw new Error("Daily schema required");
    return buildDailyPayload(sessionKey, db, schemas.daily, store, opts);
  }
  if (kind === "weekly") {
    if (!schemas.weekly) throw new Error("Weekly schema required");
    return buildWeeklyPayload(sessionKey, db, schemas.weekly, store, opts);
  }
  if (kind === "master") {
    if (!schemas.master) throw new Error("Master schema required");
    return buildMasterPayload(sessionKey, db, schemas.master, store, opts);
  }
  if (kind === "specialty") {
    const auditId = params.auditId;
    if (!auditId) throw new Error("auditId required for specialty");
    const audit = schemas.getAudit ? schemas.getAudit(auditId) : null;
    return buildSpecialtyPayload(auditId, sessionKey, db, audit, store, opts);
  }
  throw new Error("Unknown checklist kind: " + kind);
}

export function countPayloadItems(payload) {
  let n = 0;
  (payload.sections || []).forEach((s) => {
    n += (s.items || []).length;
  });
  return n;
}

export function countPayloadPhotos(payload) {
  let n = 0;
  (payload.sections || []).forEach((s) => {
    (s.items || []).forEach((it) => {
      n += (it.photoIds || []).length;
    });
  });
  return n;
}
