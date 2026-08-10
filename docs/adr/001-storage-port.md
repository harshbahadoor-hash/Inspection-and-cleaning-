# ADR 001: Storage Port (Hexagonal Architecture)

**Status:** Accepted  
**Date:** 2026-08-10

## Context

The tablet app stores all state in `localStorage` + IndexedDB photos. Future features (multi-store sync, cloud backup) require swapping storage without rewriting UI pages.

## Decision

Introduce a **Storage Port** interface with:

- `LocalStorageAdapter` — current production adapter (default)
- `SyncAdapterStub` — no-op placeholder for future Supabase sync

All domain services receive the port via dependency injection at bootstrap. Pages continue using `StoreApp.loadDB()` / `StoreApp.saveDB()` as facades.

## Consequences

- **Positive:** Sync can ship as adapter swap; unit tests use in-memory adapter
- **Negative:** One indirection layer; legacy code migrated incrementally
- **Constraint:** Zero runtime npm deps in production bundle (esbuild bundles to single IIFE)
