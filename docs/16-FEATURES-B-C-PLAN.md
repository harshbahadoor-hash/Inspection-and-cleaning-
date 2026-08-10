# Feature B & C — Implementation Plan

**Date:** 2026-08-10

## Feature B: Outbound Alerts & Webhooks

| Component | File | Notes |
|-----------|------|-------|
| Event envelope builder | `tablet/alerts.js` | `{ event, storeId, timestamp, data }` |
| Outbox + dead-letter | `defaultDB.alertOutbox`, `alertDeadLetter` | Retry 1m/5m/30m/2h, DLQ after 24h |
| Webhook subscriptions | `defaultDB.webhookSubscriptions` | url, secret, events[], enabled |
| WhatsApp / mailto | `alerts.js` | Template messages for P0 |
| Push (SW) | `sw.js` + permission in index | Same-device |
| UI | `tablet/alerts.html` + index settings | Phone, email, webhooks |
| Wire events | `app.js`, `pest.html`, index refresh | All 5 event types |

## Feature C: Schema Engine + Reports

| Component | File |
|-----------|------|
| Daily schema JSON | `checklists/schema/daily.json` |
| Generated data | `tablet/daily-checklist-data.js` |
| Build script extend | `scripts/build-checklists.mjs` |
| Compliance report | `tablet/report.html` (print-optimized) |
| Global search | `tablet/search.html` (no Fuse dep) |

## Honorable mentions

| Feature | File |
|---------|------|
| Shift attribution | `daily.html` shift select |
| QR zone deep-link | `spotcheck.html?zone=` |
| Organization stub | `settings.organizationId` |
| SW cache hash | `scripts/inject-sw-version.mjs` |
