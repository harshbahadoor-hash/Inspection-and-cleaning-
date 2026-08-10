# Checklist Expansion — Implementation Plan

**Date:** 2026-08-10  
**Scope:** Full implementation of checklist expansion review (bulk food, compliance, fire/emergency, monsoon, returns, cash/POS, parity fixes).

---

## Design principles

1. **Paper ↔ tablet parity** — `audits-data.js` is source of truth for specialty audits; Markdown mirrors it.
2. **Score stability** — Master `/75` and Weekly `/35` unchanged; new master sections 51–55 are supplementary deep dives (Action Register only).
3. **Minimal daily bloat** — Daily adds high-ROI items only (~13 new checks total across opening/midday/closing/alerts).
4. **Registry pattern** — Six new specialty audits use existing `audit-runner.html` + hub.

---

## Layer 1: Daily (markdown + printable + tablet)

| Shift | New items | IDs (tablet) |
|-------|-----------|--------------|
| Opening | Shutters/grills; baskets/trolleys; licences visible; (bulk/fridge already in tablet) | o11–o14 |
| Midday | Rain/wind entrance; loose pooja items; price tags; bulk scoop hygiene | m8–m11 |
| Closing | Shutters secured; till/POS; mop water; bait stations | c9–c12 |
| Alerts | Birds in signage; ghee/oil rancid smell; scale error reported | a9–a11 |
| Staff reminders | Rules 9–10 | — |

**Files:** `checklists/03-DAILY-OPENING-CLOSING.md`, `printables/daily-checklist.html`, `tablet/daily.html`, `app.js` (midday reminder IDs).

---

## Layer 2: Weekly (markdown + printable + tablet)

New subsections in markdown §9–§12:
- **§9a Bulk & loose goods** (4 items)
- **§9b Compliance & trust** (5 items)
- **§9c Fire & emergency** (4 items)
- **§9d Monsoon / weather** (3 items)
- Staff knowledge +3 questions

Tablet: new sections `bulk`, `compliance`, `fire`, `monsoon` in `weekly.html`.

---

## Layer 3: Master audit

- Expand §1 (safety), §6 (food/bulk), §23 (12 questions), §27 (loose pooja), §29 (cash), §42 (licences).
- Add **§51–§55** supplementary deep sections before frequency table.

Tablet `master.html`: condensed items in existing 11 sections.

---

## Layer 4: Specialty audits (+6, update 12)

| ID | File | Score | Cadence |
|----|------|-------|---------|
| bulkfood | 16-BULKFOOD.md | /20 | Weekly |
| compliance | 17-COMPLIANCE.md | /15 | Monthly |
| fireemergency | 18-FIREEMERGENCY.md | /20 | Monthly |
| monsoon | 19-MONSOON.md | /15 | Weekly (rainy season) |
| returns | 20-RETURNS.md | /15 | Each return batch |
| cashpos | 21-CASHPOS.md | /15 | Weekly |

Updates to 04–14: +3 to +5 items each per review.

---

## Layer 5: Staff tools

- Quiz: 7 → **15** questions (`quiz.html`)
- Spot-check: 8 → **16** zones (`spotcheck.html`)
- Staff rules: 8 → **10** (signoff + wall poster)

---

## Layer 6: Forms

- Photo log: shots 26–30
- Cleaning schedule: bulk scoops, drains, fire visual, rainy season row
- Owner scorecard: +4 KPIs
- Staff signoff: rules 9–10

---

## Layer 7: Docs & cache

- `checklists/specialty/README.md` — 18 audits
- `README.md` — 18 specialty audits
- `docs/11-CHECKLIST-EXPANSION-REVIEW.md` — post-implementation review
- `tablet/sw.js` — cache v5

---

## Success criteria

- [ ] All 18 specialty audits runnable on tablet
- [ ] Daily markdown matches tablet item count
- [ ] Weekly markdown has bulk/compliance/fire/monsoon sections
- [ ] Master has §51–55 + expanded §23 (12 Q)
- [ ] Quiz 15 Q, spot-check 16 zones
- [ ] Forms and printables updated
