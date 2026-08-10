# Review — Checklist expansion

**Date:** 2026-08-10  
**Plan:** [`docs/10-CHECKLIST-EXPANSION-PLAN.md`](10-CHECKLIST-EXPANSION-PLAN.md)

## Implemented

| Layer | Status | Notes |
|-------|--------|-------|
| Daily markdown | Done | Opening 20 · Midday 14 · Closing 18 · Alerts 10 · Staff reminders 7 |
| Daily tablet | Done | Parity with markdown IDs o1–o14, m1–m11, c1–c12, a1–a11 |
| Daily printable | Done | Condensed one-page v2 |
| Weekly markdown | Done | §9a–9d bulk/compliance/fire/monsoon + 3 staff Q |
| Weekly tablet | Done | Sections 9–12 (bulk, compliance, fire, monsoon) |
| Weekly printable | Done | Section 10 bulk/compliance/fire/monsoon |
| Master audit | Done | §1/6/23/27/29/42 expanded · §51–55 supplementary |
| Master tablet | Done | Condensed safety/food/cx/ops items |
| Specialty +6 | Done | bulkfood, compliance, fireemergency, monsoon, returns, cashpos |
| Specialty update 12 | Done | Items added in `audits-data.js` + paper where new files created |
| Quiz | Done | 7 → 15 questions · 85% pass threshold unchanged |
| Spot-check | Done | 8 → 16 zones linked to new audits |
| Forms | Done | Photo log +5 · staff rules +2 · scorecard +4 KPIs · cleaning schedule |
| Staff wall poster | Done | Rules 9–10 |
| SW cache | Done | v5 |
| Docs/README | Done | 18 audits referenced |

## Audit counts

| Type | Before | After |
|------|--------|-------|
| Specialty audits | 12 | **18** |
| Daily checklist items (core) | ~39 | **~52** + 5 food rows + 11 alerts |
| Weekly tablet rated items | ~58 | **~74** |
| Staff quiz questions | 7 | **15** |
| Spot-check zones | 8 | **16** |
| Master supplementary sections | 0 | **5** (§51–55) |

## Score stability

- Master **/75** unchanged — §51–55 are supplementary (Action Register only).
- Weekly **/35** unchanged — new sections feed category auto-suggest via existing scoreKeys.

## Follow-ups (not in scope)

- Supplier returns tablet UI (schema `returns[]` still stub)
- Automated licence expiry countdown on Home
- Seasonal auto-enable monsoon audit cadence by calendar
- Regenerate `deploy/store-inspection-tablet.zip` before offline install

## Verdict

Ready: run new audits from **Audits hub**, use expanded **Daily/Weekly**, quiz staff with **15 Q**, spot-check **16 zones**.
