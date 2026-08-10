# Apex Audit V3 — Post-Re-Audit Fix Plan

**Date:** 2026-08-10  
**Trigger:** Third Apex audit identified remaining alert-pipeline and webhook delivery defects after V2 fixes.

---

## Root-cause analysis

### R1 — P0 alert flood on checklist note edits
**Chain:** `createCheckItem` note debounce (280ms) → `fireUpdate` → `maybeUpsertFromCheck` → `upsertAction` (same `sourceId`) → unconditional `P0_OPEN` emit.

**Principle violated:** Events must represent **state transitions**, not mutations. Reading or updating a note is not a new P0 incident.

**Fix:** Introduce `actionShouldEmitP0Open(prevSnapshot, item)` — emit only when:
- New action created as open P0/P1
- Action reopened from `done` via upsert (`status` → `open`)
- Severity escalates into P0/P1 from lower severity

**Do NOT emit** when: same open P0/P1, only note/owner/location/deadline changed.

### R2 — Partial webhook success drops events
**Chain:** `processOutboxItem` sets `anyOk=true` if one subscriber returns 200, removes entire outbox row.

**Fix:** Track `deliveredTo: string[]` on outbox items; remove only when all matched subs ack; retry only pending subs.

### R3 — Unvalidated webhook URLs
**Chain:** Import merge + manual add accept any URL including non-HTTPS.

**Fix:** `validateWebhookUrl()` — require `https:` (allow `localhost` / `127.0.0.1` for dev).

### R4 — publish() triple DB write
**Chain:** `enqueueOutbox` → `saveDBImmediate`, then `auditLogEntry` on fresh load, then `saveDB`.

**Fix:** Single load → mutate outbox + audit log → one `saveDBImmediate`.

### R5 — Cross-tab stale tab data loss
**Chain:** `_writesBlocked` prevents save; user closes tab without reload.

**Fix:** On `visibilitychange` to `visible` after foreign write, clear block and reload page (or soft-reload state). Use `location.reload()` when visible — safest for offline PWA.

---

## Implementation matrix

| ID | File | Change |
|----|------|--------|
| V3-1 | `tablet/app.js` | `actionShouldEmitP0Open`, gate `upsertAction`, export helper |
| V3-2 | `tablet/alerts.js` | Rewrite: per-sub ack, URL validation, single-save publish |
| V3-3 | `tablet/app.js` | Import: filter invalid webhook URLs on merge |
| V3-4 | `tablet/app.js` | Cross-tab: reload on visible after foreign write |
| V3-5 | `tablet/src/domain/action-service.js` | Mirror P0 gate logic |
| V3-6 | `tests/unit/action-p0-gate.test.js` | Behavioral tests for transition helper |
| V3-7 | `tests/unit/apex-fixes.test.js` | Webhook ack + URL validation patterns |

---

## Verification

```bash
npm run build && npm test && node --check tablet/app.js && node --check tablet/alerts.js
```

Manual:
- Type note on critical checklist item → no repeated outbox entries
- Two webhook subs, one fails → item stays in outbox until both ack or dead-letter

---

## Deferred

- Server-side webhook relay (franchise)
- Auto-merge cross-tab without reload
