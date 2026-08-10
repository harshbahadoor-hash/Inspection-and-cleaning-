import { SOURCE_PREFIX } from "../constants.js";

/** Pest domain — sighting dedupe, unsafe dead-stock rules */
export function createPestService() {
  function sightingSourceId(rowId) {
    return SOURCE_PREFIX.pest + "sighting:" + rowId;
  }

  function unsafeDeadStockCondition(cond, decision) {
    const c = (cond || "").toLowerCase();
    const flags = ["mould", "mold", "pest", "mouse", "chew", "expir", "rotten", "contaminat"];
    return decision === "CLEARANCE" && flags.some((f) => c.includes(f));
  }

  function normalizeClearanceDecision(condition, decision) {
    if (unsafeDeadStockCondition(condition, decision)) return "QUARANTINE";
    return decision;
  }

  return { sightingSourceId, unsafeDeadStockCondition, normalizeClearanceDecision };
}

export function pestHeatmap(db, days, STORE_ZONES, daysAgoISO) {
  db = db || {};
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
