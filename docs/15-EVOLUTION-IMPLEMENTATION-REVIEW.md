# Evolution Architecture — Implementation Review

**Date:** 2026-08-10  
**Version:** 6.0.0

---

## Implemented

### Architecture (HIGH-IMPACT)

| Item | Status | Location |
|------|--------|----------|
| ES module layer | ✅ | `tablet/src/` — constants, storage port, domain services, export strategies, boot |
| Schema SSOT (specialty) | ✅ | `checklists/schema/specialty/*.json` → `scripts/build-checklists.mjs` |
| Storage port (hexagonal) | ✅ | `tablet/src/storage/port.js` + `LocalStorageAdapter` + `SyncAdapterStub` |
| Domain EventBus | ✅ | `tablet/src/domain/event-bus.js` + wired in `app.js` |
| Action / Inspection / Pest services | ✅ | `tablet/src/domain/*.js` |
| Export strategies (Strategy pattern) | ✅ | `tablet/src/export/strategies.js` |
| Shared boot | ✅ | `tablet/boot.js` + `StoreBoot.bootPage` on index |
| ADR | ✅ | `docs/adr/001-storage-port.md` |

### Performance

| Item | Status | Notes |
|------|--------|-------|
| 300ms debounced saveDB | ✅ | `app.js` |
| KPI cache (5s TTL) | ✅ | `computeKpis` + event invalidation |
| Photo thumbnails (200px) | ✅ | IDB v2, `getPhotoThumb`, checklist UI |
| Storage 4MB warning | ✅ | `checkStorageHealth` |
| SW stratification v7 | ✅ | network-first JS, SWR HTML, cache-first CSS |
| P0 notification observer | ✅ | `wireP0Alert` on EventBus |
| Debug panel | ✅ | `sessionStorage.storeInspect.debug=1` |

### DX

| Item | Status |
|------|--------|
| `package.json` | ✅ zero runtime deps |
| Schema build script | ✅ |
| Node native tests | ✅ `npm test` |
| Schema lint | ✅ `npm run lint` |
| Docker Compose | ✅ nginx :8080 |
| CI workflow | ✅ build + test + lint |
| Deploy builds schema | ✅ |

---

## Partial / Next phase

| Item | Notes |
|------|-------|
| Full app.js → ES module bundle | `app.js` v6 enhanced in place; `tablet/src/` is parallel architecture layer |
| daily/weekly/master schema JSON | Specialty done; daily IDs still in HTML |
| All 16 pages use `StoreBoot` | Only `index.html` migrated; others keep `wireSettingsBasics` |
| Playwright E2E | Not added (no npm esbuild on Windows path) |
| Full CSP without unsafe-inline | Requires extracting all inline scripts |

---

## Commands

```bash
npm run build:schema   # Regenerate audits-data.js from JSON
npm test               # Unit tests (Node)
npm run lint           # Validate schema JSON
npm run dev            # live-server :8080
docker compose up      # nginx serving tablet/
```

## Debug

Set in browser console: `sessionStorage.setItem('storeInspect.debug','1')` then reload — shows storage KB + audit log tail.
