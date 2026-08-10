# Apex Audit V3 — Implementation Review

**Date:** 2026-08-10  
**Plan:** [20-APEX-AUDIT-V3-PLAN.md](./20-APEX-AUDIT-V3-PLAN.md)

---

## Verification

| Check | Result |
|-------|--------|
| `npm run build` | ✅ |
| `npm test` | ✅ (25+ tests) |
| `node --check app.js / alerts.js` | ✅ |

---

## Fixes delivered

| ID | Issue | Fix |
|----|-------|-----|
| V3-1 | P0 alert flood on checklist edits | `actionShouldEmitP0Open(prev, item)` gates `P0_OPEN` to transitions only |
| V3-2 | Partial webhook success | `deliveredTo[]` per outbox item; retry until all subs ack |
| V3-3 | Unvalidated webhook URLs | `validateWebhookUrl()` — HTTPS only (+ localhost HTTP) |
| V3-4 | publish() triple write | Single `loadDB` → outbox + audit → one `saveDBImmediate` |
| V3-5 | Cross-tab stale data | Auto `location.reload()` when tab visible after foreign write |
| V3-6 | action-service drift | Mirrored P0 gate in `src/domain/action-service.js` |
| V3-7 | Import malicious webhooks | `sanitizeWebhookSubscriptions()` on import merge |
| V3-8 | alerts.js formatting | Full rewrite (removed double-spaced artifact) |
| V3-9 | wireP0Alert stub | Removed |

---

## Tests added

- `tests/unit/action-p0-gate.test.js` — 6 behavioral cases for transition helper
- `tests/unit/apex-fixes.test.js` — extended for `deliveredTo`, URL validation, upsert gate

---

## Merge / deploy verdict

| Gate | Verdict |
|------|---------|
| **Merge to main** | ✅ **APPROVED** |
| **Deploy GitHub Pages** | ✅ **APPROVED** after commit |
| **Webhook production (MVP)** | ⚠️ **APPROVED with caveats** — client-side secrets; server relay still recommended for franchise |

---

## Remaining known limits

- Webhook secrets in `localStorage` (physical access / XSS)
- CSP `unsafe-inline` (XSS hardening deferred until bundle)
- Monolithic `app.js` (~1,750 lines)
- `globalSearch` O(n) scan
