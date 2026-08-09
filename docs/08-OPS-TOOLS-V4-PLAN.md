# Ops tools v4 — plan

**Goal:** Close the concrete follow-ups left after specialty audits (v3).

## Scope
1. **Inventory×20 count table** — 20-row physical vs system grid inside the inventory specialty audit; accuracy %; mismatch Actions.
2. **Pest zone heatmap** — structured store zones + heatmap on Pest / Analytics.
3. **Photo ZIP export** — download IndexedDB photos as a ZIP (with JSON manifest).
4. **Midday reminders** — Home banner + optional browser notification when Midday daily is incomplete after the configured hour.

## Out of scope (later)
- Cloud sync, full FR/Kreol pack, barcode camera scanning, multi-user auth.

## Data
- DB `version` → 4
- `settings.remindMidday`, `settings.middayHour` (default 12)
- Specialty `inventory20` sessions gain `counts: [{sku, zone, physical, system, note}]`
- Pest sightings prefer `zone` from the fixed zone list (free-text still allowed as detail)

## Success
- Manager can finish inventory×20 with a real count sheet on tablet.
- Owner can see where pests cluster by zone.
- Sunday backup can include photos ZIP, not only JSON metadata.
- Staff see midday nudge without needing a separate app.
