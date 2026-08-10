# Tablet app (v6)

Open `index.html` on the store tablet (or GitHub Pages).

## New in v6 (architecture)
- **Modular ES layer** in `tablet/src/` — storage port, event bus, domain services
- **Schema SSOT** — 18 specialty audits in `checklists/schema/specialty/*.json`
- **Build pipeline** — `npm run build:schema` regenerates `audits-data.js`
- **Performance** — debounced save, KPI cache, photo thumbnails, storage guard
- **Shared boot** — `boot.js` + `StoreBoot.bootPage()`
- **Tests** — `npm test` (Node unit tests)

## New in v4
- **Inventory×20 count sheet** (20-row physical vs system table + accuracy %)
- **Pest zone heatmap** (structured zones)
- **Export photos ZIP** (IndexedDB evidence backup)
- **Midday reminder** banner (+ optional browser notification)

## New in v3
- **18 specialty audits** via Audits hub + runner
- Staff quiz + spot-check randomizer
- Due badges on Home / Analytics
- Paper copies in `checklists/specialty/`

## New in v2
- KPI command center + charts
- Reliable Actions (`sourceId` upsert)
- Food progress + disposal + scorecard
- Import / WhatsApp summary / PIN / photos
- Auto-suggested weekly/master scores

## Install
1. Open app URL or unzip package
2. Add to Home Screen
3. Set store name + staff list + optional PIN
4. Start **Daily → Opening** · open **Audits** for specialty checks

## Backup
Every Sunday: Home → **WhatsApp summary**, **Export JSON**, and **Export photos ZIP**
