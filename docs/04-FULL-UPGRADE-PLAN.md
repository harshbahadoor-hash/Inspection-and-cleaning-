# Full Upgrade Implementation Plan

## Goals
1. Fix all P0 trust bugs (Actions, progress, scoring honesty, backup)
2. Add analytics + charts + owner KPIs
3. Modernize tablet UI/UX for one-handed shop walking
4. Add disposal, scorecard, help, photo evidence
5. Harden recovery docs + new forms
6. Review continuously against messy pooja+food corner shop needs

## Architecture
```
tablet/
  app.js       → DB v2, upsert actions, import/export text, PIN, photos IDB, scoring
  charts.js    → SVG bar/line/donut (offline, no CDN)
  app.css      → denser visual system, nav, chips, dashboard cards
  index.html   → command center KPIs + sparklines
  analytics.html → trends
  daily/weekly/master/actions/pest/deadstock → upgraded
  disposal.html, scorecard.html, help.html, more.html → new
```

## Data model additions
- settings: staffList[], simpleMode, lastBackupISO, pinEnabled
- actions: sourceId, completedAt, completedBy, photoIds[]
- pest: photoIds[], stationId?
- deadStock: moved, photoIds[], estimated
- disposal: []
- scorecards: {}
- photos in IndexedDB store `storeInspectPhotos`

## Review gates
After each major file: verify Action upsert, XSS-safe render, nav consistency, offline charts.
