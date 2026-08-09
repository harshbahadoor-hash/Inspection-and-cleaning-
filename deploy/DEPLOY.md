# Deploy Store Inspection Tablet App — Step by step

This guide deploys the **tablet checklist app** so staff can use it on the shop tablet today.

**App folder:** `tablet/`  
**Ready-made package:** `deploy/store-inspection-tablet.zip`

Your GitHub repo is currently **private**. That is fine for shop use. Choose one method below.

---

## Which method should you use?

| Method | Best when | Internet needed to use app? | Difficulty |
|--------|-----------|-----------------------------|------------|
| **A. Install ZIP on tablet** | Fastest for your shop | No (after install) | Easy |
| **B. Phone hotspot / PC server** | Testing today on Wi‑Fi | Only on LAN | Easy |
| **C. GitHub Pages** | Want a link like `https://…github.io/…` | First load yes; then offline cache | Medium |
| **D. Google Drive / Dropbox copy** | No computer cable | No (after copy) | Easy |

**Recommended for your pooja shop: Method A.**

---

## Method A — Install on the store tablet (recommended)

### A1. What you need
- Android tablet or iPad
- Chrome (Android) or Safari (iPad)
- The file `store-inspection-tablet.zip` from this repo (`deploy/`)

### A2. Get the ZIP onto the tablet
Pick one:
1. Download from GitHub on the tablet: open the repo → `deploy/store-inspection-tablet.zip` → download  
2. Or copy from computer by USB / Bluetooth / WhatsApp / Google Drive  

### A3. Android tablet steps
1. Open **Files** (or Downloads)  
2. Tap `store-inspection-tablet.zip` → **Extract**  
3. Open the extracted folder `tablet`  
4. Tap `index.html` → open with **Chrome**  
5. Chrome menu (⋮) → **Add to Home screen** / **Install app**  
6. Open the new home icon **StoreInspect**  
7. Type your **store name** → Save settings  

### A4. iPad steps
1. Save ZIP to Files app → unzip  
2. In Files, tap `tablet/index.html`  
3. Open in **Safari** if prompted  
4. Share button → **Add to Home Screen**  
5. Enter store name → Save  

### A5. First-use checklist (same day)
- [ ] Home screen opens  
- [ ] Store name saved  
- [ ] Complete one **Daily → Opening** walk  
- [ ] Add one test **Action**  
- [ ] Tap **Export** once (confirm download/share works)  
- [ ] Put tablet on charger at checkout  
- [ ] Train one staff member for 15 minutes  

### A6. Shop rules for the deployed tablet
1. Tablet label: **INSPECTION ONLY**  
2. Always return to checkout charger  
3. Staff use **Daily** only  
4. Manager uses **Weekly + Actions**  
5. Owner uses **Master** for recovery/monthly  
6. **Export all data every Sunday** (backup)

---

## Method B — Temporary deploy from a computer (same Wi‑Fi)

Use this to test before copying files permanently.

### On the computer
```bash
cd tablet
python3 -m http.server 8080
```

### Find computer IP
- Windows: `ipconfig` → IPv4  
- Mac/Linux: `ip addr` or `ifconfig`  

Example: `192.168.1.20`

### On the tablet (same Wi‑Fi)
1. Open Chrome  
2. Go to `http://192.168.1.20:8080`  
3. Add to Home Screen  
4. Test Daily checklist  

Stop the computer server when finished. For permanent shop use, switch to Method A or C.

---

## Method C — GitHub Pages (public HTTPS link)

### Status
- Repo is **public**  
- App is merged to **`main`**  
- Deploy workflow is installed: `.github/workflows/deploy-pages.yml`  
- **You must enable Pages once** (this cannot be done by the agent token)

### C1. Enable Pages (one-time — do this now)
1. Open: https://github.com/harshbahadoor-hash/Inspection-and-cleaning-/settings/pages  
2. Under **Build and deployment** → **Source**, choose **GitHub Actions**  
3. Save if prompted  

### C2. Run the deploy workflow
1. Open: https://github.com/harshbahadoor-hash/Inspection-and-cleaning-/actions/workflows/deploy-pages.yml  
2. Click **Run workflow** → branch **main** → **Run workflow**  
3. Wait until the run is green ✓  

### C3. Open the live URL
`https://harshbahadoor-hash.github.io/Inspection-and-cleaning-/`

If that 404s for a minute, wait for the workflow to finish, then refresh.

### C4. On the tablet
1. Open the Pages URL in Chrome/Safari  
2. Menu → **Add to Home Screen**  
3. Enter store name → Save  
4. Start **Daily → Opening**  
5. Export every Sunday (answers stay on the tablet, not on GitHub)

---

## Method D — Google Drive deploy (no cable)

1. Upload `deploy/store-inspection-tablet.zip` to Google Drive  
2. On tablet, download + unzip with Files/Drive  
3. Open `tablet/index.html` in Chrome  
4. Add to Home Screen  

---

## After deployment — operating procedure

### Every day
1. Open **StoreInspect**  
2. Daily → Opening / Midday / Closing  
3. Clear any P0 Actions before leaving  

### Every week
1. Manager: Weekly inspection  
2. Review open Actions  
3. Sunday: Home → **Export all data** → save to Drive/WhatsApp/email  

### First recovery month
1. Owner: Master audit weekly on tablet  
2. Follow `recovery/RECOVERY-PLAN.md` order  
3. Target score **≥ 61/75**

---

## Verify deployment succeeded

| Test | Expected |
|------|----------|
| Open home icon | Dashboard shows Daily / Weekly / Master / Actions |
| Save store name | Name appears in header after reload |
| Tick a Daily item | “Saved ✓” appears |
| Close app, reopen | Ticks still there |
| Add Action | Shows under Actions → Open |
| Export | JSON file downloads/shares |
| Airplane mode (Pages/PWA method) | App still opens after first online visit |

---

## Data & backup (critical)

| Item | Where it lives |
|------|----------------|
| Checklist answers | Tablet browser storage only |
| App files | Tablet folder or GitHub Pages |
| Backup | Export JSON every Sunday |

If the tablet is reset or Chrome data cleared, answers are lost unless you exported.

**Backup folder suggestion on Drive:**  
`StoreInspectionBackups/2026-08-09_ALL.json`

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `index.html` won’t open | Use Chrome; for Android, “Open with Chrome” |
| Add to Home Screen missing | Use Chrome/Safari, not an in-app browser (WhatsApp/Drive viewer) |
| Changes not saving | Don’t clear browser site data; don’t use private/incognito for daily use |
| Offline not working | First open once online via http/https (Pages or local server), then offline works |
| Staff overwriting each other | One shared store tablet; complete forms by shift name field |
| Old version showing | Clear cache or re-download ZIP / hard refresh Pages |

---

## Security / privacy notes

- Do not use a shared personal tablet with random apps if possible  
- Exports may contain stock/pest notes — keep Drive folder restricted to owner/manager  
- Making the **code** public on GitHub Pages does **not** publish your filled inspections  

---

## Deploy ownership

| Task | Owner |
|------|-------|
| Install app on tablet | You (owner) |
| Train staff on Daily | Manager |
| Weekly + Actions | Manager |
| Master audit + write-offs | Owner |
| Sunday export backup | Manager or Owner |

---

## Done means

Deployment is complete when:
1. Tablet home screen icon opens the app  
2. One real Opening checklist was completed while walking the shop  
3. One Action was created and visible  
4. One Export backup was saved outside the tablet  
5. Staff know: no boxes in aisles; bad food → quarantine; use Daily 3×/day  
