/**
 * Outbound alerts & webhook dispatcher — Feature B
 * Requires StoreApp (app.js) loaded first.
 * Webhook receivers must respond with CORS headers (Access-Control-Allow-Origin).
 */
(function () {
  const RETRY_MS = [60_000, 300_000, 1_800_000, 7_200_000];
  const MAX_AGE_MS = 86_400_000;
  const BACKUP_GRACE_DAYS = 3;
  let _timer = null;
  let _app = null;
  let _flushPromise = null;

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

  function buildEnvelope(eventType, data) {
    const db = _app.loadDB();
    return {
      id: _app.uid(),
      event: eventType,
      storeId: db.settings.storeId || db.settings.storeName || "local-store",
      organizationId: db.settings.organizationId || "",
      timestamp: new Date().toISOString(),
      data: data || {},
    };
  }

  function appendOutbox(db, envelope) {
    db.alertOutbox = db.alertOutbox || [];
    db.alertOutbox.unshift({
      ...envelope,
      status: "pending",
      attempts: 0,
      nextRetryAt: Date.now(),
      createdAt: envelope.timestamp,
      deliveredTo: [],
    });
    if (db.alertOutbox.length > 200) db.alertOutbox.length = 200;
  }

  function moveToDeadLetter(db, item, reason) {
    db.alertDeadLetter = db.alertDeadLetter || [];
    db.alertDeadLetter.unshift({ ...item, status: "dead", deadReason: reason, deadAt: new Date().toISOString() });
    if (db.alertDeadLetter.length > 100) db.alertDeadLetter.length = 100;
    db.alertOutbox = (db.alertOutbox || []).filter((x) => x.id !== item.id);
  }

  function whatsAppUrl(text) {
    const db = _app.loadDB();
    const phone = (db.settings.alertWhatsApp || db.settings.alertPhone || "").replace(/\D/g, "");
    const encoded = encodeURIComponent(text);
    if (phone) return "https://wa.me/" + phone + "?text=" + encoded;
    return "https://wa.me/?text=" + encoded;
  }

  function mailtoUrl(subject, body) {
    const db = _app.loadDB();
    const email = db.settings.alertEmail || "";
    const q = "subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    return email ? "mailto:" + encodeURIComponent(email) + "?" + q : "mailto:?" + q;
  }

  function formatAlertMessage(envelope) {
    const d = envelope.data || {};
    const lines = [
      "STORE ALERT: " + envelope.event,
      "Store: " + (envelope.storeId || ""),
      "Time: " + envelope.timestamp,
    ];
    if (d.problem) lines.push("Problem: " + d.problem);
    if (d.location) lines.push("Location: " + d.location);
    if (d.severity) lines.push("Severity: " + d.severity);
    if (d.actionId) lines.push("Action: " + d.actionId);
    if (d.message) lines.push(d.message);
    return lines.join("\n");
  }

  async function deliverWebhook(sub, envelope) {
    if (!sub.url || !validateWebhookUrl(sub.url)) return false;
    try {
      const body = JSON.stringify(envelope);
      const headers = { "Content-Type": "application/json" };
      if (sub.secret) headers["X-Store-Inspect-Secret"] = sub.secret;
      const res = await fetch(sub.url, { method: "POST", headers, body });
      return res.ok;
    } catch (e) {
      console.warn("webhook delivery failed", sub.url, e);
      return false;
    }
  }

  async function processOutboxItem(item) {
    const db = _app.loadDB();
    const subs = (db.webhookSubscriptions || []).filter((s) => s.enabled !== false && matchSubscription(s, item.event));
    item.deliveredTo = item.deliveredTo || [];
    const pendingSubs = subs.filter((s) => item.deliveredTo.indexOf(s.id) < 0);

    for (const sub of pendingSubs) {
      const ok = await deliverWebhook(sub, item);
      if (ok) item.deliveredTo.push(sub.id);
    }

    item.attempts = (item.attempts || 0) + 1;
    const age = Date.now() - new Date(item.createdAt || item.timestamp).getTime();
    const allDelivered = subs.length === 0 || subs.every((s) => item.deliveredTo.indexOf(s.id) >= 0);

    if (allDelivered) {
      db.alertOutbox = (db.alertOutbox || []).filter((x) => x.id !== item.id);
      _app.saveDBImmediate(db);
      return;
    }

    if (age >= MAX_AGE_MS) {
      moveToDeadLetter(db, item, "max_age_24h");
      _app.saveDBImmediate(db);
      return;
    }

    const delay = RETRY_MS[Math.min(item.attempts - 1, RETRY_MS.length - 1)];
    item.nextRetryAt = Date.now() + delay;
    item.status = "retry";
    const idx = (db.alertOutbox || []).findIndex((x) => x.id === item.id);
    if (idx >= 0) db.alertOutbox[idx] = item;
    _app.saveDBImmediate(db);
  }

  function matchSubscription(sub, eventType) {
    const ev = sub.events || sub.eventFilters || ["*"];
    return ev.includes("*") || ev.includes(eventType);
  }

  async function flushOutbox() {
    if (_flushPromise) return _flushPromise;
    _flushPromise = (async () => {
      const db = _app.loadDB();
      const now = Date.now();
      const pending = (db.alertOutbox || []).filter((x) => (x.nextRetryAt || 0) <= now);
      for (const item of pending.slice(0, 5)) {
        await processOutboxItem(item);
      }
    })();
    try {
      await _flushPromise;
    } finally {
      _flushPromise = null;
    }
  }

  function scheduleFlush() {
    clearInterval(_timer);
    _timer = setInterval(() => flushOutbox().catch(console.warn), 30_000);
    flushOutbox().catch(console.warn);
  }

  function notificationTag(eventType, data) {
    if (eventType === "action.p0_open" && data && data.actionId) return "p0-" + data.actionId;
    if (eventType === "pest.sighting" && data && data.pestId) return "pest-" + data.pestId;
    return "alert-" + eventType;
  }

  function publish(eventType, data) {
    const envelope = buildEnvelope(eventType, data);
    const db = _app.loadDB();
    appendOutbox(db, envelope);
    _app.auditLogEntry(db, { action: "alert_publish", detail: eventType, eventId: envelope.id });
    _app.saveDBImmediate(db);

    const msg = formatAlertMessage(envelope);
    const urgent = eventType === "action.p0_open" || eventType === "pest.sighting";

    if (urgent && db.settings.alertOnP0 !== false) {
      if (db.settings.alertUsePush !== false && "Notification" in window && Notification.permission === "granted") {
        try {
          new Notification("Store alert: " + eventType, {
            body: msg.slice(0, 180),
            tag: notificationTag(eventType, data || {}),
          });
        } catch (e) { console.warn("push failed", e); }
      }
      if (db.settings.alertAutoWhatsApp && urgent) {
        window.open(whatsAppUrl(msg), "_blank", "noopener");
      }
    }
    flushOutbox().catch(console.warn);
    return envelope;
  }

  function openWhatsAppForEvent(eventType, data) {
    const env = buildEnvelope(eventType, data);
    window.open(whatsAppUrl(formatAlertMessage(env)), "_blank", "noopener");
  }

  function openEmailForEvent(eventType, data) {
    const env = buildEnvelope(eventType, data);
    const msg = formatAlertMessage(env);
    window.location.href = mailtoUrl("Store Alert: " + eventType, msg);
  }

  function addWebhookSubscription(partial) {
    const url = (partial && partial.url) || "";
    if (!validateWebhookUrl(url)) return null;
    const db = _app.loadDB();
    db.webhookSubscriptions = db.webhookSubscriptions || [];
    const sub = {
      id: _app.uid(),
      url: "",
      secret: "",
      events: ["*"],
      enabled: true,
      createdAt: new Date().toISOString(),
      ...partial,
    };
    db.webhookSubscriptions.unshift(sub);
    _app.saveDB(db);
    return sub;
  }

  function removeWebhookSubscription(id) {
    const db = _app.loadDB();
    db.webhookSubscriptions = (db.webhookSubscriptions || []).filter((s) => s.id !== id);
    _app.saveDB(db);
  }

  function daysSinceISO(iso) {
    if (!iso) return null;
    return Math.floor((Date.now() - new Date(iso + "T00:00:00").getTime()) / 86400000);
  }

  function checkBackupOverdue() {
    const key = "backupOverdueCheck:" + _app.todayISO();
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    const db = _app.loadDB();
    const last = db.settings.lastBackupISO;
    const install = db.settings.installISO || _app.todayISO();
    if (!last) {
      const sinceInstall = daysSinceISO(install);
      if (sinceInstall != null && sinceInstall < BACKUP_GRACE_DAYS) return;
      publish("backup.overdue", { message: "No backup exported yet", daysSince: sinceInstall });
      return;
    }
    const days = daysSinceISO(last);
    if (days != null && days >= 7) {
      publish("backup.overdue", { message: "Last backup " + days + " days ago", daysSince: days, lastBackupISO: last });
    }
  }

  function wireEventBus() {
    const E = _app.EVENTS;
    _app.EventBus.on(E.P0_OPEN, (p) => {
      const a = p && p.action;
      if (!a) return;
      publish("action.p0_open", {
        actionId: a.id,
        problem: a.problem,
        location: a.location,
        severity: a.severity,
        deadline: a.deadline,
      });
    });
    _app.EventBus.on(E.ACTION_CREATED, (p) => {
      const a = p && p.action;
      if (!a) return;
      if (a.severity === "P0" || a.severity === "P1") return;
      publish("action.created", { actionId: a.id, problem: a.problem, severity: a.severity, location: a.location });
    });
    _app.EventBus.on(E.DAILY_INCOMPLETE, (p) => {
      publish("inspection.daily_incomplete", p || {});
    });
    _app.EventBus.on(E.PEST_SIGHTING, (p) => {
      publish("pest.sighting", p || {});
    });
  }

  function init(StoreApp) {
    _app = StoreApp;
    wireEventBus();
    scheduleFlush();
    return {
      publish,
      flushOutbox,
      openWhatsAppForEvent,
      openEmailForEvent,
      whatsAppUrl,
      mailtoUrl,
      formatAlertMessage,
      addWebhookSubscription,
      removeWebhookSubscription,
      checkBackupOverdue,
      buildEnvelope,
      validateWebhookUrl,
      RETRY_MS,
    };
  }

  window.StoreAlerts = { init };
})();
