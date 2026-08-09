# Tablet app

Open `index.html` on the store tablet.

## Best way to run
1. Copy this `tablet/` folder onto the tablet, **or** host the repo / this folder on any static web host.
2. Open `index.html` in Chrome (Android) or Safari (iPad).
3. Menu → **Add to Home Screen**.
4. For offline service worker caching, serve over `http://` or `https://` (not always available from raw `file://`).

### Quick local server (computer, then open IP on tablet)
```bash
cd tablet
python3 -m http.server 8080
```
On the tablet browser go to `http://<computer-lan-ip>:8080`.

## Screens
- `index.html` — dashboard + settings + export all
- `daily.html` — opening / midday / closing
- `weekly.html` — weekly inspection
- `master.html` — full audit
- `actions.html` — action register
- `pest.html` — sightings + entry points
- `deadstock.html` — purge decisions

Data is stored in the tablet browser (`localStorage`). Export every Sunday.
