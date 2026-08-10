import { DOMAIN_EVENTS } from "./event-bus.js";
import { actionShouldEmitP0Open, isUrgentSeverity, snapshotAction } from "./action-p0-gate.js";

export { actionShouldEmitP0Open, isUrgentSeverity, snapshotAction } from "./action-p0-gate.js";

/** Action domain service — Repository + Command pattern */
export function createActionService(deps) {
  const { storage, eventBus, uid, todayISO, nowTime, auditLogEntry } = deps;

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

  function upsertAction(partial) {
    const db = storage.load();
    let item;
    let prev = null;
    if (partial.sourceId) {
      item = db.actions.find((a) => a.sourceId === partial.sourceId);
    }
    const isNew = !item;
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
    }
    storage.save(db);
    if (isNew) eventBus.emit(DOMAIN_EVENTS.ACTION_CREATED, { action: item });
    if (actionShouldEmitP0Open(prev, item)) {
      eventBus.emit(DOMAIN_EVENTS.P0_OPEN, { action: item });
    }
    eventBus.emit(DOMAIN_EVENTS.KPI_INVALIDATE, {});
    return item;
  }

  function markActionDone(actionId, note, by) {
    const db = storage.load();
    const item = db.actions.find((x) => x.id === actionId);
    if (!item) return false;
    item.status = "done";
    item.completedAt = todayISO() + "T" + nowTime();
    item.completedBy = by || "Manager";
    if (note) item.action = (item.action || "") + " | Verified: " + note;
    auditLogEntry(db, { action: "action_done", detail: item.id, severity: item.severity });
    storage.save(db);
    eventBus.emit(DOMAIN_EVENTS.ACTION_DONE, { action: item });
    eventBus.emit(DOMAIN_EVENTS.KPI_INVALIDATE, {});
    return true;
  }

  function reopenAction(actionId) {
    const db = storage.load();
    const item = db.actions.find((x) => x.id === actionId);
    if (!item) return false;
    item.status = "open";
    item.completedAt = "";
    auditLogEntry(db, { action: "action_reopen", detail: item.id, severity: item.severity });
    storage.save(db);
    eventBus.emit(DOMAIN_EVENTS.ACTION_REOPEN, { action: item });
    if (isUrgentSeverity(item.severity)) {
      eventBus.emit(DOMAIN_EVENTS.P0_OPEN, { action: item, transition: "reopened" });
    }
    eventBus.emit(DOMAIN_EVENTS.KPI_INVALIDATE, {});
    return true;
  }

  return { upsertAction, markActionDone, reopenAction, mergeById, addAction: upsertAction };
}
