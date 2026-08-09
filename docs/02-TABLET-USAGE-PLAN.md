# Tablet Usage Plan — Store Inspection System

**Goal:** Run the full recovery + daily/weekly/monthly inspections on a tablet while walking the shop — fill checks with thumbs, save progress, assign actions, and review history — without needing paper for routine use.

Paper printables remain available as backup.

---

## 1. Why tablet (for your shop)

| Need | Tablet benefit |
|------|----------------|
| Walk aisles, stockroom, outside entrance | Hold device and tick while moving |
| Years of clutter / many findings | Save draft mid-inspection; continue later |
| Messy staff | Manager fills weekly form in front of them |
| Pest / food evidence | Photo + note in the same action item |
| Corner dust / wind checks | Stand at entrance and complete that section on the spot |
| Owner + manager + staff | Same app, different screens by role |

---

## 2. Recommended hardware setup

### Device
- **Android tablet or iPad**, 10–11" ideal (one-hand hold + readable type)
- Protective case with hand strap or shoulder strap (dusty corner shop)
- Screen protector (cleaning chemicals nearby)
- Optional: cheap stylus for notes fields

### Accessories
- Microfibre cloth (wipe dust off screen during inspection)
- Portable charger / keep charging dock at checkout
- Optional Bluetooth keyboard at office desk for long Action Register reviews

### One tablet vs multiple
| Option | Best for |
|--------|----------|
| **1 shared tablet** at checkout + carried for inspections | Most shops starting out |
| **1 owner + 1 floor tablet** | Faster: owner does master audit while staff do daily |
| Staff personal phones | Only for daily checklist if tablet busy — keep master/weekly on tablet |

**Recommendation for you:** Start with **one dedicated store tablet** labeled “INSPECTION ONLY” — not used for YouTube/games.

---

## 3. App structure (what you open on the tablet)

Open folder: `tablet/index.html` (Store Inspection App)

```
Home dashboard
├── Daily checklist          (staff — 3× per day)
├── Weekly inspection        (manager — 1× per week)
├── Master full audit        (owner — recovery + monthly)
├── Action register          (manager/owner — always)
├── Quick tools
│   ├── Dead-stock entry
│   ├── Pest sighting / entry log
│   └── Photo checklist reminder
└── Settings / Export
```

### Design rules for tablet UI
- Large tap targets (min ~44×44 px)
- One section visible at a time while walking
- Sticky header: Store name · Date · Save status
- Big **PASS / MINOR / MAJOR / CRITICAL** buttons (not tiny checkboxes only)
- Auto-save every change to tablet storage
- Offline-first (works with no internet inside stockroom)
- Export JSON / summary text to share on WhatsApp/email later

---

## 4. Roles on the tablet

| Role | Opens | May edit | Must not |
|------|-------|----------|----------|
| **Duty staff** | Daily | Today’s opening/midday/closing only | Delete old audits; change Action priorities without manager |
| **Manager** | Daily + Weekly + Actions | Weekly scores, assign owners/deadlines | Approve large write-offs alone (ask owner) |
| **Owner** | Everything | Master audit, write-offs, pest contractor decisions | Skip daily discipline after recovery (“I’m too busy”) |

**PIN / simple lock (optional):** Settings can store a manager PIN so staff cannot clear history. For v1, rely on trust + “inspection tablet” policy.

---

## 5. Day-in-the-life workflows

### A) Opening (staff, 10–15 min)
1. Unlock tablet from checkout charging dock  
2. Open **Daily → Opening**  
3. Walk: outside pavement → door/mat → aisles → exits → food glance → smell  
4. Tap each item Done / Issue  
5. If Issue: add short note → creates/links Action (P0/P1 if safety/food/pest)  
6. Sign name + Save  
7. Return tablet to dock (or keep for midday)

### B) Midday (staff, 5–10 min)
1. Open **Daily → Midday**  
2. Walk all aisles; remove boxes; re-sweep entrance if windy  
3. Save  

### C) Closing (staff, 10–15 min)
1. Open **Daily → Closing** + **Food spot-check (5 items)**  
2. Cartons to carton bay; bins; quarantine updates  
3. Any pest tick → Pest log entry  
4. Save → manager sees red flags on Home  

### D) Weekly (manager, 45–90 min)
1. Open **Weekly**  
2. Complete section-by-section (Safety → Entrance → Walkways → …)  
3. Do basket test with tablet in other hand  
4. Ask staff knowledge questions; tap OK / Retrain  
5. Score /35  
6. Add top 5–8 actions  
7. Export/share summary to owner  

### E) Master audit / recovery (owner, 2–4 hours — can split)
1. Open **Master audit** → start new session  
2. Complete **Section 1 Safety** first  
3. Use section accordion: finish a section → Save → next  
4. Pause anytime (stockroom noise, customers) — draft remains  
5. Take photos with tablet camera; note filename/time in Photo section  
6. Score /75 at end  
7. All Critical/Major auto-listed for Action Register  

### F) Action follow-up (manager, daily 10 min)
1. Open **Actions**  
2. Filter: Open → P0/P1 first  
3. Mark Done when verified in person (not by staff claim alone)  

---

## 6. How tablet use maps to recovery phases

| Recovery phase | Tablet screens to use |
|----------------|------------------------|
| Phase 0 Prepare | Master audit + Photo log + Settings (store name) |
| Phase 1 Safety & aisles | Master §1–3 + Actions P0/P1 |
| Phase 2 Food & pest | Master §6–13 + Pest log + Daily food spot-check |
| Phase 3 Dead stock | Dead-stock form on tablet |
| Phase 4 Deep clean | Daily + Weekly cleanliness sections |
| Phase 5 Organise | Master §18–21 + Weekly stock |
| Phase 6 Staff | Daily forever + Weekly knowledge test |
| Phase 8 Hold the line | Daily + Weekly + Monthly Master |

---

## 7. Data & saving plan

### On-device (default)
- Browser **localStorage** / IndexedDB on the tablet  
- Auto-save on every tap  
- History: last 90 daily sheets, all weeklies, all master audits  

### Backup (important — tablets get dropped/stolen)
Pick one:
1. **Weekly Export:** JSON + summary text → WhatsApp to owner / Google Drive / email  
2. **USB copy** of export folder once a week  
3. Later upgrade: Google Sheet / Airtable sync (optional phase 2)

### Naming convention for exports
`StoreName_Daily_2026-08-09.json`  
`StoreName_Weekly_2026-W32.json`  
`StoreName_Master_2026-08-09.json`  
`StoreName_Actions_open.json`

---

## 8. Offline / poor Wi‑Fi plan

Your stockroom may have bad signal.

| Feature | Offline? |
|---------|----------|
| Fill daily/weekly/master | Yes |
| Save drafts | Yes |
| Action register | Yes |
| Export file | Yes (save locally, share when online) |
| Cloud backup | Needs internet later |

**Install as app (PWA):** From Chrome/Safari “Add to Home Screen” so it opens full-screen like an app and caches files for offline.

---

## 9. Touch UX standards (must follow in the app)

1. **Thumb zone:** Primary buttons bottom/middle, not tiny top-right only  
2. **One-handed ratings:** 4 large status chips per row on checks  
3. **Section progress:** “12/40 done” so long master audit feels achievable  
4. **Don’t lose work:** Save indicator “Saved ✓” after each change  
5. **Fatigue control:** Master audit split into collapsible sections; “Mark section complete”  
6. **Dark dust readability:** High contrast text; avoid pale grey on white  
7. **Gloves/dust:** Slightly larger hit areas; confirm before Delete  

---

## 10. Photos on tablet

During inspection:
1. Use tablet camera  
2. Store photos in album `StoreRecovery`  
3. In Action or Pest entry, write: `Photo: IMG_2031 aisle3 droppings`  
4. Optional later: attach image files in-app (phase 2)

For before/after: same angle list as `forms/PHOTO-LOG.md`.

---

## 11. Staff training on tablet (30 minutes)

1. Show Home screen  
2. Practice one Opening checklist together  
3. Practice adding one Action from an Issue  
4. Rule: tablet returns to charger; not for personal use  
5. Rule: honesty — wrong Pass is worse than Minor  
6. Wall rules still posted; tablet does not replace behaviour rules  

---

## 12. Daily / weekly rhythm on tablet

### Every day
- [ ] Opening form submitted  
- [ ] Midday form submitted  
- [ ] Closing + 5 food checks submitted  
- [ ] P0 actions reviewed  

### Every week
- [ ] Weekly inspection submitted  
- [ ] Action Register cleaned (overdue highlighted)  
- [ ] Export backup to owner  

### First month
- [ ] Master audit weekly on tablet  
- [ ] Compare score trend on Home dashboard  

### After recovery
- [ ] Master audit monthly  
- [ ] Daily + Weekly unchanged  

---

## 13. Success metrics (tablet adoption)

| Metric | Target |
|--------|--------|
| Daily forms completed | ≥ 6 days/week |
| Weekly form completed | 4/4 weeks |
| P0 actions closed same day | ≥ 90% |
| Master score trend | Rising toward ≥ 61/75 |
| Paper fallback used | Only when tablet battery dead |

---

## 14. Rollout plan (detailed)

### Week 0 — Setup
1. Buy/allocate tablet + case + charger at checkout  
2. Copy/open `tablet/` app; Add to Home Screen  
3. Set store name in Settings  
4. Print wall rules + quarantine labels (still useful)  
5. Keep paper daily sheet as backup for 1 week only  

### Week 1 — Daily only
- Staff use tablet Daily only  
- Manager reviews Actions each evening  
- Fix UX confusion quickly  

### Week 2 — Add Weekly
- Manager runs first Weekly on tablet  
- Owner watches once  

### Week 3 — Master audit on tablet
- Owner completes full baseline (can split across 2 days)  
- Link all Critical to Actions  

### Week 4 — Backup habit
- Export every Sunday  
- Review score trend  

---

## 15. Risks & mitigations

| Risk | Mitigation |
|------|------------|
| Battery dies mid-audit | Dock at checkout; powerbank; paper backup |
| Staff fake-complete without walking | Manager spot-checks; require notes on Major/Critical |
| Data loss | Weekly export; don’t clear browser data |
| Dust / greasy screen | Case + cloth; clean before food-area handling |
| Too many fields, staff give up | Daily form stays short; master is owner-only |
| Shared tablet chaos | Home screen shortcut only to this app; disable play accounts if needed |

---

## 16. Phase 2 (optional later upgrades)

Not required to start:
- Photo attach per checklist item  
- Cloud sync (Drive / Sheet)  
- Multi-user login  
- Sinhala/Hindi/Tamil UI language toggle  
- Barcode scan for inventory accuracy section  
- WhatsApp bot reminders “Complete midday checklist”  

---

## 17. Immediate “how I use it tomorrow”

1. Open `tablet/index.html` on the tablet browser  
2. Add to Home Screen  
3. Enter store name  
4. Start **Daily → Opening** and walk the entrance first  
5. Create Actions for every Critical/Major  
6. At night, open **Actions** and close what was fixed  
7. Sunday: run **Weekly** + Export backup  

This is the entire operating system for tablet use: **short daily discipline, weekly control, master recovery scoring, and an action list that actually gets done.**
