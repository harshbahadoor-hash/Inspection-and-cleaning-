# Evolution Architecture — Implementation Plan

**Date:** 2026-08-10  
**Scope:** Modular ES build, schema SSOT, storage port, domain services, performance, DX

---

## Layer map

| Layer | Path | Responsibility |
|-------|------|----------------|
| Constants | `tablet/src/constants.js` | DB keys, MIDDAY_IDS, SOURCE_PREFIX |
| Storage port | `tablet/src/storage/` | LocalStorageAdapter, debounced save, size guard |
| Security | `tablet/src/security/pin.js` | PBKDF2 PIN hash/verify |
| Domain | `tablet/src/domain/` | EventBus, ActionService, InspectionService, PestService |
| Export | `tablet/src/export/` | JSON/CSV strategies, import/export |
| Photos | `tablet/src/photos/` | IDB store + thumbnails |
| KPI | `tablet/src/kpi/` | computeKpis + cache |
| UI | `tablet/src/ui/` | boot.js, nav, check-item (from core) |
| Core | `tablet/src/core/app-core.js` | Remaining UI/checklist logic (migrating out) |
| Entry | `tablet/src/index.js` | Bootstrap → `window.StoreApp` |

## Build pipeline

```
checklists/schema/specialty/*.json
  → scripts/build-checklists.mjs → tablet/audits-data.js + audits/index.json

tablet/src/**/*.js
  → esbuild → tablet/app.js (IIFE, window.StoreApp)

npm test (Vitest) → tests/unit/*.test.js
```

## Schema SSOT

- **Done:** 18 specialty audits extracted to `checklists/schema/specialty/{id}.json`
- **Next:** daily/weekly/master JSON schemas (Phase 2)

## Performance (in storage + photos + kpi modules)

- 300ms debounced `saveDB`
- KPI cache invalidated on domain events
- Photo thumbnails (200px) in IDB
- localStorage 4MB warning + archive hint
- SW: stale-while-revalidate HTML, cache-first static assets

## DX

- `package.json` + esbuild + vitest + eslint + prettier
- `docker-compose.yml` — nginx serving tablet/
- CI: build + test + audit on PR/push
