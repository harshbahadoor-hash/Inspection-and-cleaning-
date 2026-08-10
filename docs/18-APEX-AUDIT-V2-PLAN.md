# Apex Audit V2 — Fix Plan & Implementation Trace

**Date:** 2026-08-10  
**Baseline:** Post Feature B/C audit (v6.1)  
**Goal:** Resolve all CRITICAL + HIGH findings; address MEDIUM/LOW and CI/deploy gaps.

---

## 1. Critical fixes (merge blockers)

| ID | Finding | Root cause | Fix | Files |
|----|---------|------------|-----|-------|
| C1 | Broken deploy YAML | `paths:` list dedented at line 8 | Re-indent all path entries under `push.paths` | `.github/workflows/deploy-pages.yml` |
| C2 | Alert spam | `reminderStatus()` emits `DAILY_INCOMPLETE` on every read | Pure `reminderStatus()` + throttled `maybeEmitDailyIncomplete()` once/day | `app.js`, `index.html`, `boot.js` |
| C3 | Webhook false success | `mode: "no-cors"` + no status check | Default CORS fetch; success only if `response.ok` | `alerts.js` |
| C4 | Secret leak in export | `sanitizeForExport` skips webhook secrets | Redact `webhookSubscriptions[].secret` | `app.js`, `src/export/strategies.js` |
| C5 | CSP blocks webhooks | `connect-src 'self'` on index only | `connect-src 'self' https:` on all tablet HTML via inject script | `scripts/inject-csp.mjs`, all `tablet/*.html` |

---

## 2. High-severity logical bugs

| ID | Finding | Fix |
|----|---------|-----|
| H1 | Double P0 push | Remove `wireP0Alert()` notifications; alerts module owns push. Dedupe notification `tag` by `actionId`. |
| H2 | Double outbox on P0 create | `ACTION_CREATED` handler skips P0/P1 (handled by `P0_OPEN`). |
| H3 | backup.overdue on day 1 | Set `settings.installISO` on migrate; grace 3 days before first overdue alert. |
| H4 | Debounced save data loss | `pagehide` + `visibilitychange` flush pending `_latestDb`. |
| H5 | Cross-tab last-write-wins | Block `syncSaveDB` after foreign `storage` event until reload. |

---

## 3. Medium / low fixes

| ID | Finding | Fix |
|----|---------|-----|
| M1 | Import ignores webhooks | Merge `webhookSubscriptions` by id when `opts.mergeAlerts !== false`. |
| M2 | Import validation weak | `validateImportPayload()` — max depth 12, max nodes 50k. |
| M3 | PIN bypass without SubtleCrypto | `verifyPin` / `requirePin` fail closed when PIN enabled and `!crypto.subtle`. |
| L1 | Weak uid | Prefer `crypto.randomUUID()`. |

---

## 4. Architecture / CI / maintainability

| Item | Action |
|------|--------|
| Dead `app-core.js` | Delete; `app.js` is SSOT (see `tablet/src/README.md`). |
| CI full build | `npm run build` + YAML parse step. |
| Deploy full build | `npm run build` before artifact copy. |
| Tests | `tests/unit/apex-fixes.test.js` — sanitize, YAML, alert throttle patterns. |
| Dependabot | `.github/dependabot.yml` for npm + actions. |
| package-lock | `npm install` to generate lockfile. |

---

## 5. Explicitly deferred (documented, not in this PR)

- Server-side webhook relay (franchise scale)
- esbuild bundle replacing monolithic `app.js`
- Playwright E2E
- globalSearch indexing at 5k+ rows

---

## 6. Verification checklist

```bash
npm run build
npm test
npm run lint
node --check tablet/app.js
node --check tablet/alerts.js
python -c "import yaml; yaml.safe_load(open('.github/workflows/deploy-pages.yml'))"
```

Manual:
- [ ] Home refresh with incomplete midday → one outbox row per day max
- [ ] Export JSON → no webhook `secret` plaintext
- [ ] Webhook POST reaches endpoint with CORS headers
- [ ] Tab close within 300ms of edit → data persisted
