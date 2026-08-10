# Apex Audit V4 — Fix Plan

**Date:** 2026-08-10  
**Trigger:** Fourth audit — edge cases after V3 P0 gate

---

## Implementation matrix

| ID | Severity | Issue | Fix | File(s) |
|----|----------|-------|-----|---------|
| V4-1 | HIGH | Pest render-time upserts | `ensureEntryAgeActions()` once/day; remove from `render()` | `app.js`, `pest.html` |
| V4-2 | MEDIUM | P1→P0 no alert | Extend gate: emit when severity changes to P0 | `action-p0-gate.js`, `app.js`, `action-service.js` |
| V4-3 | MEDIUM | Concurrent flushOutbox | `_flushPromise` mutex | `alerts.js` |
| V4-4 | MEDIUM | Abrupt cross-tab reload | `flushPendingSave()` + confirm before reload | `app.js` |
| V4-5 | MEDIUM | Import replays outbox | Merge webhooks only; skip outbox/dead-letter unless `mergeAlertQueue` | `app.js` |
| V4-6 | MEDIUM | Secrets at rest | Document MVP limit in alerts UI | `alerts.html` |
| V4-7 | LOW | Duplicate P0 gate | SSOT `tablet/src/domain/action-p0-gate.js` | new module + tests |
| V4-8 | PERF | globalSearch scan | Require min 2 characters | `app.js`, `search.html` |

## Deferred (documented only)

- Monolithic app.js / esbuild bundle
- CSP remove unsafe-inline
- Server-side webhook relay
- Canvas compression off main thread
- PIN lockout / rate limit
