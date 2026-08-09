# Extreme Detail — Improvement Suggestions

**Scope:** Store recovery checklists + tablet app for a large **pooja + general retail + food** corner shop (wind/dirt, years unclean, pests/mice, rotting stock, messy staff).

**Status today:** Usable for deploy and daily ops. Strong on aisle clutter, quarantine culture, corner dust, recovery sequencing. Gaps below are ordered for maximum shop impact.

---

## How to read this document

| Tag | Meaning |
|-----|---------|
| **P0** | Fix soon — causes wrong decisions, lost data, or fake compliance |
| **P1** | High value in first recovery month |
| **P2** | Strengthen after daily habit exists |
| **P3** | Polish / scale later |

Each item: **Current → Why it matters → Concrete improvement**.

---

# A. Tablet app (walk-and-tap)

## A1. Action register reliability — **P0**

### A1.1 Missed Actions when staff rate then type notes
- **Current:** Major/Critical/Issue only creates an Action if the note was already filled *before* the rating change (`daily.html` / `weekly.html` / `master.html`).
- **Why:** Real behaviour is: tap ISSUE → then type “boxes in aisle 2”. No Action is created.
- **Improve:** On note blur, if rating is bad and no linked Action exists, create/update Action. Add `sourceId` like `daily:2026-08-09:o3` so one finding = one Action.

### A1.2 Duplicate P0 Actions from Alerts
- **Current:** Alert `yes` calls `addAction` on every update (including note edits).
- **Why:** Register floods with duplicate “Mouse droppings” lines; manager stops trusting it.
- **Improve:** Upsert by `sourceId`; only create on transition to `yes`.

### A1.3 Food spot-check NO does not escalate
- **Current:** Date OK? / Pack OK? = NO never creates Action.
- **Why:** Expired/chewed food found in the 5-item check can be forgotten.
- **Improve:** Any NO → P0/P1 Action + prompt to quarantine.

### A1.4 Daily Alerts do not write Pest log
- **Current:** Alert YES → Action only, not `db.pest` sighting.
- **Why:** Pest history becomes incomplete; contractor reports lack data.
- **Improve:** Alert YES also inserts a Pest sighting row.

---

## A2. Progress & honesty — **P0**

### A2.1 Food ×5 excluded from Daily progress %
- **Current:** Progress uses opening/midday/closing/alerts only — not food rows.
- **Why:** Staff can show 100% without checking any food dates.
- **Improve:** Include food product + dateOk + packOk in progress; warn if closing saved with food incomplete.

### A2.2 Scores not tied to findings
- **Current:** Weekly `/35` and Master `/75` are manual 0–5 fields, independent of PASS/MINOR/MAJOR/CRITICAL taps.
- **Why:** Manager can score “Excellent” with many Critical findings.
- **Improve:** Auto-suggest scores from ratings (e.g. any Critical in section caps that category at 2); allow override with reason.

### A2.3 No verification that staff walked
- **Current:** Ticks can be done from checkout.
- **Why:** Messy shops fake-complete.
- **Improve:** Require note or photo on Issue; manager “re-walk 2 ticks” ritual weekly; optional GPS/time spacing later.

---

## A3. Walking UX — **P1**

### A3.1 Master/Weekly too long as open scroll
- **Current:** All check items rendered; multiple accordions can open.
- **Why:** One-handed dusty walk; lose place under shelves.
- **Improve:** Single-open accordion; Prev/Next; remember last section; lazy-render section body on open.

### A3.2 Heavy typing
- **Current:** Notes textarea on every item.
- **Why:** Gloves, dust, low literacy.
- **Improve:** Preset chips (“box in aisle”, “droppings”, “chewed pack”, “leak”, “wet carton”); expand note only after ISSUE/MAJOR/CRIT.

### A3.3 No walk-order cues
- **Current:** Sections named but no “stand here” guidance.
- **Why:** Staff skip outside perimeter and stockroom (worst pest zones).
- **Improve:** Short cues: “Stand at door”, “Behind food rack”, “Outside wall”, “Under shelf with torch”.

### A3.4 Inconsistent bottom navigation
- **Current:** Pest/Dead stock missing from bottom bar on Daily.
- **Why:** Finding droppings mid-walk needs 1 tap to Pest log.
- **Improve:** Shared nav: Home · Daily · Pest · Actions · More.

### A3.5 No photos in app
- **Current:** Camera not integrated (plan mentions photos; app has none).
- **Why:** Droppings, mould, chewed packs — disputes and forgotten locations.
- **Improve:** Optional photo on Issue / Pest / Dead stock (compressed, IndexedDB).

### A3.6 Destructive Master reset
- **Current:** “Reset today’s draft” wipes in-progress audit.
- **Why:** Multi-hour recovery audit lost by mis-tap.
- **Improve:** Versioned sessions; archive; require export before wipe; PIN.

---

## A4. Data survival — **P0/P1**

### A4.1 `localStorage` only, one key
- **Current:** Entire DB in `storeInspect.v1`.
- **Why:** Clear browser data / new tablet = total loss of pest & action history.
- **Improve:** IndexedDB; auto backup reminder; Import JSON on Home; keep `.bak` on write.

### A4.2 No quota / corrupt handling
- **Current:** `setItem` uncaught; bad JSON → silent empty DB.
- **Why:** False “Saved ✓”; months of evidence gone.
- **Improve:** Catch QuotaExceededError; restore from bak; never silent wipe.

### A4.3 Export JSON only — owners won’t read it
- **Current:** JSON download.
- **Why:** Owner wants WhatsApp summary.
- **Improve:** “Share text summary”: scores, open P0/P1 list, pest count, dead-stock Rs.

### A4.4 No history UI
- **Current:** Past days in DB but no date picker.
- **Why:** “Was closing done yesterday?” unanswerable on tablet.
- **Improve:** Date picker + last 14 days on Home.

### A4.5 Dead `managerPin`
- **Current:** Field in schema, unused.
- **Why:** Anyone can delete Actions / reset Master / see write-off costs.
- **Improve:** PIN-gate delete, reset, cost fields, clear-data.

---

## A5. Offline / PWA — **P1**

### A5.1 Service worker edge cases
- **Current:** Cache-first; offline miss can fail; cache name not versioned per release.
- **Improve:** Network-first HTML; bump cache id each deploy; offline fallback page; only cache OK responses.

### A5.2 Icons / iPad install
- **Current:** SVG icon only; limited Apple meta.
- **Improve:** 192/512 PNG + apple-touch-icon on all pages.

### A5.3 Home links to docs outside `tablet/`
- **Current:** Mentions `docs/02-…` which is missing on ZIP-only install.
- **Improve:** Bundle a short in-app Help page inside `tablet/`.

---

## A6. Language & staff literacy — **P1**

### A6.1 English-only jargon
- **Current:** PASS/MINOR/MAJOR/CRIT, FEFO, harbourage, P0.
- **Why:** Floor staff rubber-stamp.
- **Improve:** Simple Daily mode: OK / Problem; bilingual labels (English + French/Kreol for Mauritius; Hindi optional); “?” explainers.

### A6.2 Free-text staff names
- **Current:** Typed each time.
- **Improve:** Staff chip list in Settings (consistent accountability).

### A6.3 `innerHTML` with user text
- **Current:** Actions/Pest/Dead stock build HTML from notes.
- **Why:** Broken layout / injection risk.
- **Improve:** Use `textContent` / escape.

---

# B. Checklist content (shop-type)

## B1. Food safety depth — **P0**

### B1.1 Cold chain missing
- **Current:** Fridge only as pest hotspot.
- **Add:** Working? Seals clean? Morning + closing temperature log? Discard rules after power cut?

### B1.2 No food disposal register
- **Current:** Disposal mentioned; no dedicated form.
- **Add:** `forms/FOOD-DISPOSAL-LOG.md` — date, product, qty, reason, by whom, witness, photo ref. Wire tablet prompt on DISPOSE.

### B1.3 Near-expiry policy undefined
- **Add:** ≤30 days mark; ≤7 days clearance or remove; expired = same-day dispose. Put on wall + weekly check.

### B1.4 Bulk / open foods
- **Add:** Covered bins, scoops not left in product, lids overnight, no cardboard as scoop tray (rice, flour, spices, chillies).

### B1.5 Daily food sample mix (forced)
- **Current:** Any 5 random.
- **Improve:** Force mix: 1 rice/pulse, 1 oil/ghee, 1 snack, 1 near floor, 1 back-of-shelf.

### B1.6 Hand hygiene
- **Add:** Opening + after rubbish/pest work: wash hands before food handling; no eating at food racks.

### B1.7 Quarantine max age
- **Add:** Max 48h in quarantine then decide; tablet flags ageing quarantine stock.

---

## B2. Pooja-specific hazards — **P1**

### B2.1 Fire / oil / camphor
- **Current:** Pooja section is merchandising-only.
- **Add:** Camphor/incense/oils/ghee away from heat & sun; no open flame near stock; oil leaks cleaned (slip + pest attractant); extinguisher known; strong odour oils not against food packs.

### B2.2 Festival lifecycle
- **Add:** Season label (Diwali, Cavadee, etc.); post-festival review within 14 days → clearance or dispose; stop buying dormant festival SKUs.

---

## B3. Pest IPM rigor — **P0/P1**

### B3.1 Bait / monitor station map
- **Add:** Numbered stations; weekly check sheet; photo optional.

### B3.2 Sighting response SOP
- **Add:** Isolate ~2m; gloves; bag waste; don’t dry-sweep droppings into air; cover nearby food; log + Action.

### B3.3 Stored-product insects vs mice
- **Add:** Moths/beetles in rice/flour → seal bins, discard infested bulk (different from rodent protocol).

### B3.4 Contractor fields
- **Add:** Frequency, next visit, emergency number, report filed?, chemicals used, guarantee.

### B3.5 Cardboard cap
- **Add:** Max empty cartons; crush daily; no overnight cardboard near food or outside on windy corner overnight.

### B3.6 Entry point SLA
- **Add:** High-risk gap open >7 days = automatic Major on weekly.

---

## B4. Dead stock / inventory — **P1**

### B4.1 Full lifecycle
Find → Tag → Decide → Move → Record Rs → Update stock qty → Dispose/return → Verify empty.

### B4.2 Cost estimate rules when unknown
Last purchase / shelf × 0.5 / Rs 0 if unknown — don’t block decisions.

### B4.3 Printable decision tags
KEEP / CLEARANCE / RETURN / QUARANTINE / DISPOSE with date.

### B4.4 Weekly Rs burn-down
Opening dead-stock Rs → cleared → remaining (owner KPI).

### B4.5 Ban unsafe food on CLEARANCE
Tablet currently hints only — enforce block if condition includes mould/pest/expired.

### B4.6 Bales decision deadline
Identified bales must enter dead-stock decision within 7 days.

### B4.7 Purchasing freeze during purge
Owner rule: no new slow movers until Phase 3 burn-down hits target.

---

## B5. Recovery plan realism — **P1**

### B5.1 Timeline too compressed
- **Current:** ~21 days implied for major recovery.
- **Improve:** 4–8 weeks typical with trading continuing. Interim gates: Day 7 walkable + ≥35; Day 14 ≥46 + no unsafe food on sale; Day 28+ ≥61.

### B5.2 Wrong clean-vs-pest order
- **Current:** Deep clean under shelves same day as early pest work can spread contamination.
- **Improve:** Pull food → quarantine/dispose → temporary seal → contractor treat → **then** deep clean under fixtures.

### B5.3 Outside staging risk
- **Current:** Mentions temporary outside staging of bales.
- **Improve:** Prefer closed aisle / night purge / hired van — windy corner = theft/rain/pest/municipal risk.

### B5.4 Duty roster
- **Add:** 2 recovery / 1 till model or half-day closes; write-off budget Rs on Day 0.

### B5.5 Stop-sell trigger
- **Add:** Live mouse in food area → close food bay until cleaned/approved.

---

## B6. Staff behaviour system — **P1**

Rules on wall ≠ behaviour change.

### B6.1 Consequences ladder
Coaching → photo + named Action → written note → duty change → final warning.

### B6.2 Floor Captain per shift
Owns aisles + carton bay; till person is not sole responsible adult.

### B6.3 Make right path easy
Carton bay closer than aisle; painted “15-min staging” box; quarantine table visible from till.

### B6.4 Verify don’t trust
Manager re-walks 2 daily ticks weekly; mismatch = retrain first, punish repeat.

### B6.5 Demo tests monthly
“Show quarantine”, “Show FEFO”, “Show where chewed pack goes”.

### B6.6 Positive reinforcement
Clean aisle of the week; small Rs recognition; preferred shift.

### B6.7 Staff eating / shrink
No eating at food racks; no “tasting” stock; personal items only in staff area (already) + enforce.

### B6.8 Sign-off sheet
Bilingual “I understand shop rules” with signature — new printable.

---

## B7. Owner KPIs — **P1**

Add `forms/OWNER-MONTHLY-SCORECARD.md` + tablet Home tile.

| KPI | Cadence | Target example |
|-----|---------|----------------|
| Master score | Monthly | ≥ 61; rising |
| Weekly score | Weekly | ≥ 29/35 |
| Daily sheets complete | Weekly | ≥ 6/7 days |
| Open P0 >24h | Daily | 0 |
| Pest sightings (mice) | Weekly | Falling; 0 live in food area |
| Entry points unsealed >7d | Weekly | 0 high-risk |
| Expired on-shelf incidents | Weekly | 0 |
| Dead-stock remaining Rs | Monthly | −20%/month until stable |
| Clearance sell-through | Monthly | ≥ 60% in 30 days |
| Inventory accuracy (20 SKU) | Monthly | ≥ 90% |
| Aisle box incidents | Weekly | Declining |
| “Would I buy food here?” | Weekly | Yes |
| Owner walks | Weekly | ≥ 1 (≥ |

Also track **write-offs done on schedule** (courage to dump rubbish), not “zero write-off.”

---

## B8. Local / Mauritius context — **P2**

| Reality | Improvement |
|---------|-------------|
| Humidity / rain / cyclone | Post-rain mould/wet carton checks; elevate food in cyclone prep |
| Trade winds + corner dust | Extra midday entrance sweeps in windy season |
| Languages | Wall rules + labels: English + French/Kreol (not only English) |
| Festival calendar | Cavadee/Diwali/etc. prep + post-festival purge |
| Municipal waste days | Align closing rubbish; no bags overnight at corner |
| Power cuts | Fridge discard SOP if temperature abuse unknown |
| Cash/credit suppliers | Decide RETURN fast or DISPOSE |

---

## B9. Paper ↔ tablet connection — **P1**

### B9.1 Parity drift
Printable daily (8 items) ≠ Markdown daily (15) ≠ tablet lists. Align or label printable “abridged.”

### B9.2 Dual truth
Declare: **tablet canonical** after Week 1; paper only if battery dead. Same-day enter paper findings to Actions.

### B9.3 Shared IDs
`A-2026-08-09-03` on paper and tablet for Actions/Pest/Dead stock.

### B9.4 Sunday one-pager
Export → printable/WhatsApp summary for binder (scores, open P0, pest count, dead-stock Rs).

### B9.5 QR on wall poster
Link to GitHub Pages app URL once live.

### B9.6 Auto-bridges
Daily Issue → Action; Alert → Pest; DISPOSE → disposal log; Weekly must-fix → Actions.

---

# C. Recommended implementation roadmap

## Wave 1 — Trust the system (1–2 weeks of build)
1. Fix Action create/dedupe (`sourceId`, note blur, food NO, alerts → pest)  
2. Include food ×5 in daily progress  
3. Import + text WhatsApp summary export + backup reminder  
4. Food disposal log form + near-expiry rules  
5. PIN for delete/reset  

## Wave 2 — Recovery power (next)
1. Photos on pest/issue/dead stock  
2. Auto-score suggestion from ratings  
3. Overdue P0 filter on Home  
4. Recovery plan timeline rewrite (clean after treat)  
5. Dead-stock tags + Rs burn-down + unsafe CLEARANCE block  
6. Owner monthly scorecard  

## Wave 3 — Behaviour & local fit
1. Floor Captain + consequence ladder + sign-off printable  
2. Simple Daily mode + French/Kreol  
3. Pooja fire/oil + festival lifecycle  
4. Bait station map + contractor fields  
5. Fridge temp on daily  
6. Paper↔tablet parity matrix  

## Wave 4 — Platform
1. IndexedDB + cloud/Drive sync optional  
2. PNG PWA icons + SW hardening  
3. Multi-user light roles  
4. CSV analytics / trends  

---

# D. What is already strong (don’t break)

- Recovery order: Safety → Food/Pest → Aisles → Dead stock → Clean → Organise → Staff → Presentation  
- Corner wind/dust emphasis (mat, seals, outside strip)  
- “Never wipe mouse-damaged food and reshelf”  
- Three-layer system: Master / Weekly / Daily  
- Action Register philosophy (findings must become owned tasks)  
- Quarantine + carton bay as Day-0 zones  
- Basket test + “Would I buy food here?” trust questions  
- Tablet large tap targets and offline-first intent  

---

# E. Top 10 if you only do ten things

1. Fix Action create/dedupe + food NO escalation  
2. Food disposal log + near-expiry policy  
3. Photos on pest / critical issues  
4. Import + WhatsApp text backup  
5. Include food checks in daily %  
6. Rewrite recovery: treat before under-shelf deep clean; longer calendar  
7. Dead-stock Rs burn-down + block unsafe clearance  
8. Floor Captain + verify-don’t-trust  
9. Owner monthly KPI scorecard  
10. Align paper/printable/tablet item lists + tablet canonical rule  

---

*Next step when you say so: implement Wave 1 in the tablet app + add the missing forms.*
