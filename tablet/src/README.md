# Tablet `src/` — architecture layer

**Production SSOT:** `tablet/app.js` (v6, loaded by all HTML pages).

This folder holds ES modules used for:
- Unit tests (`tests/unit/architecture.test.js`)
- Future esbuild bundle migration
- Domain service prototypes

Do **not** duplicate core logic here. Changes to storage, PIN, import/export, and alerts belong in `app.js` until the bundle migration is complete.

Removed: `core/app-core.js` (was a stale duplicate of `app.js`).

**P0 alert gate SSOT:** `src/domain/action-p0-gate.js` — `app.js` duplicates with `SYNC_WITH` comment until esbuild migration.
