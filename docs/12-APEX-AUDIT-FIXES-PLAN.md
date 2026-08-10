# Apex Audit Fixes — Implementation Plan

**Date:** 2026-08-10  
**Status:** Implemented

---

## Layer 1: Security & integrity (CRITICAL)

| # | Fix | Files |
|---|-----|-------|
| C1 | PIN hash at rest (PBKDF2 + salt); migrate plaintext `managerPin` | `app.js`, `index.html` |
| C2 | Strip secrets from JSON export; versioned backup envelope | `app.js` |
| C3 | `importJSON` deep merge + PIN gate + block PIN weakening | `app.js`, `index.html` |
| C4 | PIN required for Mark done (P0/P1) and Reopen | `actions.html` |
| C5 | Serialized `saveDB` write queue | `app.js` |
| C6 | Cross-tab `storage` listener → warn on external writes | `app.js`, `index.html` |

## Layer 2: Logic bugs (HIGH)

| # | Fix | Files |
|---|-----|-------|
| H1 | Weekly trend chart uses actual weekly keys | `index.html`, `weeklySeries` in `app.js` |
| H2 | Audit-runner: one resumable session per audit+day | `audit-runner.html` |
| H3 | Pest sighting stable `sourceId` dedupe | `pest.html` |
| H4 | Import merge: never shallow-replace arrays/objects | `app.js` |
| H5 | Photo ZIP batched export (memory cap) | `app.js` |
| H6 | Daily schema version + midday key migration | `app.js`, `daily.html` constants |
| H7 | Streak KPI excludes incomplete today from display break | `app.js` `computeKpis` note |
| H8 | Dead-stock CLEARANCE blocked on unsafe condition always | `deadstock.html` |

## Layer 3: Performance (MEDIUM)

| # | Fix | Files |
|---|-----|-------|
| M1 | IndexedDB singleton connection | `app.js` |
| M2 | SW network-first for `app.js`, `audits-data.js` | `sw.js` → v6 |
| M3 | `mergeById` skip warn (console) missing ids | `app.js` |

## Layer 4: Maintainability (LOW + architecture partial)

| # | Fix | Files |
|---|-----|-------|
| L1 | UI copy 18 audits / 15 quiz | `index.html`, `audits.html` |
| L2 | Section titles via `textContent` not innerHTML | `master.html`, `weekly.html`, `audit-runner.html` |
| L3 | Append-only `auditLog` for tamper trail | `app.js`, wired on import/done/delete |
| L4 | `SOURCE_PREFIX` constants | `app.js` |
| L5 | Replace empty catches with `console.warn` where safe | `app.js` |

## Out of scope (documented)

- Full CSP (requires externalizing all inline scripts)
- Full page-controller extraction
- Backend sync / HSM-grade auth

---

## DB version

Migrate `version: 4` → `5` with PIN hash fields and `auditLog[]`.
