# Review — More audits & features

**Branch:** `cursor/more-audits-features-23f8`  
**Date:** 2026-08-09

## Built
| Item | Status |
|------|--------|
| Plan `docs/06-MORE-AUDITS-FEATURES-PLAN.md` | Done |
| Registry `tablet/audits-data.js` (12 audits) | Done |
| Hub `audits.html` + due badges | Done |
| Generic runner `audit-runner.html` | Done |
| Specialty storage in `app.js` (`db.specialty`) | Done |
| Staff quiz `quiz.html` | Done |
| Spot-check randomizer `spotcheck.html` | Done |
| Home / More / Analytics wiring | Done |
| Paper Markdown `checklists/specialty/*` (12) | Done |
| SW cache v3 assets | Done |

## Audit notes (quality)
1. **Runner resumes same-day session** — avoids accidental duplicate empty sessions for one audit/day.  
2. **Critical/Major auto-Actions** use `sourceId` `spec:{audit}:{session}:{item}` — no duplicates on re-tap.  
3. **Due logic** uses each audit’s `cadenceDays`; “Never run” counts as due (correct for recovery shops).  
4. **computeKpis** specialty due count is 0 until `audits-data.js` is loaded — Home now loads it.  
5. **Spot-check** also writes `specialty.spotcheck` history + optional Action.  
6. **Quiz <85%** creates P2 retrain Action — good for messy staff culture.  
7. **Paper parity** generated from the same registry — tablet and Markdown stay aligned.

## Risks / follow-ups
- Specialty scores are weighted averages (not manual 0–5 categories) — simpler for short audits; document for owners.  
- Photos still device-local IndexedDB (not in JSON export).  
- Inventory×20 audit does not yet embed a 20-row count table UI (checklist quality gates only) — future enhancement.  
- After merge: re-run GitHub Pages workflow so live URL picks up v3 SW.

## Verdict
Ready to use: open **Audits hub**, run due specialty audits, use quiz + spot-check weekly.
