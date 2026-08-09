# Review — Ops tools v4

**Branch:** `cursor/ops-tools-v4-23f8`  
**Date:** 2026-08-09

## Built
| Item | Status |
|------|--------|
| Plan `docs/08-OPS-TOOLS-V4-PLAN.md` | Done |
| Inventory×20 count sheet in `audit-runner.html` | Done |
| Accuracy % + mismatch Actions | Done |
| Pest structured zones + Heatmap tab | Done |
| Analytics pest zone heatmap | Done |
| Photos ZIP export (pure JS ZIP) | Done |
| Midday reminder banner + optional notification | Done |
| DB migrate → v4 | Done |
| SW cache v4 | Done |

## Notes
1. Inventory count sheet soft-fills checklist items for physical/system complete and accuracy % — managers can still override ratings (`fix_2` keeps a manual override).  
2. Photo ZIP stores JPEG binaries from IndexedDB + `manifest.json`; JSON export still excludes binaries (by design — size).  
3. Midday incomplete = any of `m1`–`m7` unanswered after `settings.middayHour`.  
4. Heatmap prefers `pest.zone`; falls back to fuzzy match on free-text location for older rows.  
5. Review fix: empty `inventoryAccuracy` returns `mismatchRows: []`; mismatch Action `sourceId` uses sheet row `#`.

## Remaining later
- Cloud sync, FR/Kreol pack, barcode camera, supplier returns UI (schema stub `returns[]` reserved).

## Verdict
Ready: run Inventory×20 with the count table, log pests by zone, Export photos ZIP on Sunday, leave midday reminder on.
