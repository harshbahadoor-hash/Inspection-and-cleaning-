/** Domain event bus — Observer pattern for auditLog, webhooks, notifications */
export class EventBus {
  constructor() {
    this._subs = new Map();
  }

  on(event, handler) {
    if (!this._subs.has(event)) this._subs.set(event, new Set());
    this._subs.get(event).add(handler);
    return () => this._subs.get(event)?.delete(handler);
  }

  emit(event, payload) {
    const handlers = this._subs.get(event);
    if (!handlers) return;
    handlers.forEach((h) => {
      try {
        h(payload);
      } catch (e) {
        console.warn("EventBus handler error", event, e);
      }
    });
    this._subs.get("*")?.forEach((h) => {
      try {
        h({ event, ...payload });
      } catch (e) {
        console.warn("EventBus wildcard error", e);
      }
    });
  }

  onAny(handler) {
    if (!this._subs.has("*")) this._subs.set("*", new Set());
    this._subs.get("*").add(handler);
  }
}

export const DOMAIN_EVENTS = {
  DB_SAVED: "db.saved",
  ACTION_CREATED: "action.created",
  ACTION_DONE: "action.done",
  ACTION_REOPEN: "action.reopen",
  IMPORT: "data.import",
  EXPORT: "data.export",
  P0_OPEN: "action.p0_open",
  STORAGE_WARN: "storage.warn",
  KPI_INVALIDATE: "kpi.invalidate",
};
