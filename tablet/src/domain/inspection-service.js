/** Inspection domain — specialty sessions, scoring, due dates */
export function createInspectionService(deps) {
  const { storage, todayISO, countAnswered } = deps;

  function listSpecialtySessions(auditId) {
    const db = storage.load();
    const bag = (db.specialty || {})[auditId] || {};
    return Object.keys(bag).sort().reverse();
  }

  function getSpecialty(auditId, sessionKey) {
    const db = storage.load();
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
    const db = storage.load();
    db.specialty = db.specialty || {};
    db.specialty[auditId] = db.specialty[auditId] || {};
    db.specialty[auditId][sessionKey] = state;
    storage.save(db);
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
    const vals = Object.values(state.items || {})
      .map((x) => x && x.value)
      .filter(Boolean);
    if (!vals.length) return 0;
    const pts = vals
      .map((v) => {
        if (v === "pass" || v === "done" || v === "yes") return 1;
        if (v === "minor") return 0.6;
        if (v === "major" || v === "issue" || v === "no") return 0.25;
        if (v === "critical") return 0;
        if (v === "na") return null;
        return 0.5;
      })
      .filter((x) => x != null);
    if (!pts.length) return 0;
    const avg = pts.reduce((a, b) => a + b, 0) / pts.length;
    return Math.round(avg * (scoreMax || 20));
  }

  return {
    listSpecialtySessions,
    getSpecialty,
    saveSpecialty,
    latestSpecialty,
    specialtyDue,
    specialtySessionIncomplete,
    resolveSpecialtySessionKey,
    scoreSpecialty,
  };
}
