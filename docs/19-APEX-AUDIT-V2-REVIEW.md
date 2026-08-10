# Apex Audit V2 — Implementation Review

**Date:** 2026-08-10  
**Plan:** [18-APEX-AUDIT-V2-PLAN.md](./18-APEX-AUDIT-V2-PLAN.md)

---

## Verification results

| Check | Result |
|-------|--------|
| `npm run build` | ✅ schema + SW hash + CSP on 19 HTML pages |
| `npm test` | ✅ 19/19 pass |
| `node --check app.js / alerts.js` | ✅ |
| `deploy-pages.yml` YAML parse | ✅ |
| `npm audit` | ✅ 0 vulnerabilities (no runtime deps) |

---

## Critical fixes — status

| ID | Fix | Evidence |
|----|-----|----------|
| C1 | Deploy YAML re-indented; full `npm run build` in deploy job | `.github/workflows/deploy-pages.yml` |
| C2 | `reminderStatus()` pure; `maybeEmitDailyIncomplete()` once/day via `sessionStorage` | `app.js`, `boot.js` |
| C3 | Webhook `fetch` default CORS; `return res.ok` | `alerts.js:76-88` |
| C4 | `sanitizeForExport` redacts `webhookSubscriptions[].secret` | `app.js`, `src/export/strategies.js` |
| C5 | `scripts/inject-csp.mjs` → `connect-src 'self' https:` on all HTML | `npm run build:csp` |

---

## High fixes — status

| ID | Fix |
|----|-----|
| H1 | `wireP0Alert()` no-op; alerts owns push with dedupe `tag` by `actionId` |
| H2 | `ACTION_CREATED` handler skips P0/P1 |
| H3 | `installISO` + 3-day grace before first `backup.overdue` |
| H4 | `pagehide` + `visibilitychange` → `flushPendingSave()` |
| H5 | `_writesBlocked` after foreign `storage` event blocks `syncSaveDB` |

---

## Medium / low fixes — status

| ID | Fix |
|----|-----|
| M1 | Import merges `webhookSubscriptions`, `alertOutbox`, `alertDeadLetter` by id |
| M2 | `validateImportPayload()` — depth 12, 50k nodes max |
| M3 | `verifyPin` / `requirePin` fail closed without `crypto.subtle` |
| L1 | `uid()` prefers `crypto.randomUUID()` |

---

## Architecture / maintainability

- **Deleted** stale `tablet/src/core/app-core.js`; added `tablet/src/README.md` (SSOT = `app.js`).
- **CI** runs full build, YAML validation, JS syntax check.
- **Dependabot** configured for npm + GitHub Actions.
- **Tests** expanded: `tests/unit/apex-fixes.test.js` (8 cases).

---

## Deferred (unchanged)

- Server-side webhook relay
- esbuild bundle / code splitting
- Playwright E2E
- globalSearch indexing at scale

---

## Merge / deploy verdict (post-fix)

| Gate | Verdict |
|------|---------|
| **Merge to main** | ✅ Ready (pending your commit) |
| **Deploy to GitHub Pages** | ✅ Ready after merge + Pages enabled |
| **Production webhooks** | ⚠️ Requires receiver CORS; secrets remain client-side (MVP) |

---

## Manual smoke test (recommended before deploy)

1. Open `index.html` — midday banner shows without flooding outbox (check Alerts page).
2. Export JSON — confirm `"secret": "[REDACTED]"` in webhook subs.
3. Add webhook to request bin with CORS — flush outbox, verify 200 removes item.
4. Edit setting, close tab within 300ms — reopen, confirm saved.
5. Open two tabs — edit in tab B, confirm tab A blocks further saves until reload.
