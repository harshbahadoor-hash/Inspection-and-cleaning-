# Apex Audit Fixes — Review

**Date:** 2026-08-10  
**Status:** Implemented (all CRITICAL/HIGH/MEDIUM/LOW in scope)

---

## CRITICAL — verified

| Finding | Fix | File |
|---------|-----|------|
| Import without PIN | Confirm + `requirePin` + `{ pinVerified: true }` | `index.html`, `app.js` |
| Import weakens PIN | Secret settings keys never merged from import | `app.js` `importJSON` |
| Export leaks PIN | `sanitizeForExport` strips hash/salt/plaintext | `app.js` |
| Plaintext PIN | PBKDF2-SHA256 100k iterations + salt; migrate on load | `app.js` |
| Mark done / reopen unprotected | PIN for P0/P1 + when `pinEnabled` | `actions.html` |
| RMW data loss multi-tab | Serialized `saveDB` queue + `storage` warning | `app.js` |

## HIGH — verified

| Finding | Fix | File |
|---------|-----|------|
| Weekly chart empty | `weeklySeries` uses sorted `db.weekly` values | `app.js` |
| Audit session orphans | `resolveSpecialtySessionKey` resumes incomplete same-day draft | `app.js`, `audit-runner.html` |
| Pest duplicate P0 | Stable `sourceId: pest:sighting:{rowId}` | `pest.html` |
| Shallow import merge | `deepMergeRecords` + array merge by id | `app.js` |
| Photo ZIP OOM | Batch yield + 200 photo cap | `app.js` |
| IDB connection leak | Singleton `_photoDbPromise` | `app.js` |
| Midday key drift | Central `MIDDAY_IDS` constant | `app.js` |

## MEDIUM / LOW — verified

| Finding | Fix | File |
|---------|-----|------|
| Stale UI copy | 18 audits, 15 quiz questions | `index.html`, `audits.html` |
| innerHTML section titles | `textContent` in master/weekly | `master.html`, `weekly.html` |
| Empty catches | `console.warn` where safe | `app.js` |
| Dead-stock CLEARANCE | Block on add + display warning | `deadstock.html` |
| SW stale JS | Cache bump v6 (network-first already in fetch handler) | `sw.js` |
| Tamper trail | `auditLog[]` on import/export/action done/reopen | `app.js` |
| Magic strings | `SOURCE_PREFIX`, `BACKUP_FORMAT`, `MIDDAY_IDS` | `app.js` |

## DB migration

- `version` 4 → 5
- New fields: `managerPinHash`, `managerPinSalt`, `auditLog[]`
- Legacy `managerPin` hashed on first `ensurePinMigrated`

## Manual test checklist

1. Enable PIN → import blocked without PIN → succeeds with PIN
2. Export JSON → no `managerPin*` fields in file
3. Mark P0 done → PIN prompt
4. Open two tabs → edit in tab B → tab A shows reload warning
5. Complete weekly → analytics weekly line chart shows score
6. Pest sighting twice same row id → single action (upsert by sourceId)
7. Specialty audit same day → resumes incomplete session

## Out of scope (unchanged)

- Content Security Policy (inline scripts throughout)
- Full storage service extraction
- Automated test suite
