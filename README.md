# Store Inspection & Cleaning System

**Version:** Tablet app v6 · Schema build pipeline · Outbound alerts

**For a large pooja shop that also sells general retail and foodstuff** — especially a busy corner location with wind, traffic dirt, clutter, pests, and years of neglected stock.

This pack is a **full store recovery + hygiene + pest + food-safety + stock + staff + customer-experience** system. Use the master audit for baseline recovery, then keep the shop stable with weekly and daily checklists.

---

## Quick start (what to do)

### On a tablet (recommended)
1. Open the live app (GitHub Pages) or follow [`deploy/DEPLOY.md`](deploy/DEPLOY.md)  
2. Download [`deploy/store-inspection-tablet.zip`](deploy/store-inspection-tablet.zip) if installing offline  
3. **Add to Home Screen** → enter store name + staff list  
4. Use **Daily** every day · **Weekly** every week · **Master** for recovery  
5. Clear **Actions** (Overdue / P0 first) · Sunday: **WhatsApp summary** + Export JSON + **Export photos ZIP**  
6. Use **Analytics** + **Owner scorecard** for KPIs · **Audits hub** for specialty checks  

### Tablet app highlights (v4)
- KPI command center + charts + specialty audits (18) + quiz/spot-check  
- Inventory×20 **count sheet** with accuracy %  
- Pest **zone heatmap** · midday reminder · photos ZIP backup  
- Reliable Actions (`sourceId` upsert) · food progress · PIN · import/export  

### Paper / Markdown backup
1. Read [`docs/00-HOW-TO-USE.md`](docs/00-HOW-TO-USE.md) and [`docs/01-WHAT-TO-DO-SUGGESTIONS.md`](docs/01-WHAT-TO-DO-SUGGESTIONS.md)  
2. Follow [`recovery/RECOVERY-PLAN.md`](recovery/RECOVERY-PLAN.md)  
3. Print [`printables/`](printables/) or fill Markdown checklists/forms  

---

## Documents

### Checklists
| File | Use |
|------|-----|
| [`checklists/01-MASTER-FULL-STORE-AUDIT.md`](checklists/01-MASTER-FULL-STORE-AUDIT.md) | Full 50-section recovery audit (baseline, first month weekly, then monthly) |
| [`checklists/02-WEEKLY-STORE-INSPECTION.md`](checklists/02-WEEKLY-STORE-INSPECTION.md) | Weekly control (~safety, pests, food, aisles, staff, CX) |
| [`checklists/03-DAILY-OPENING-CLOSING.md`](checklists/03-DAILY-OPENING-CLOSING.md) | Opening + midday + closing (5–15 minutes each) |

### Forms
| File | Use |
|------|-----|
| [`forms/ACTION-REGISTER.md`](forms/ACTION-REGISTER.md) | Track every problem to an owner and deadline |
| [`forms/DEAD-STOCK-AUDIT.md`](forms/DEAD-STOCK-AUDIT.md) | KEEP / CLEARANCE / RETURN / QUARANTINE / DISPOSE |
| [`forms/PEST-ENTRY-LOG.md`](forms/PEST-ENTRY-LOG.md) | Entry points + pest sighting log |
| [`forms/PHOTO-LOG.md`](forms/PHOTO-LOG.md) | Before/after photo checklist |
| [`forms/CLEANING-SCHEDULE.md`](forms/CLEANING-SCHEDULE.md) | Named daily/weekly/monthly cleaning duties |
| [`forms/FOOD-DISPOSAL-LOG.md`](forms/FOOD-DISPOSAL-LOG.md) | Food write-off / disposal with witness |
| [`forms/OWNER-MONTHLY-SCORECARD.md`](forms/OWNER-MONTHLY-SCORECARD.md) | Owner KPI pack |
| [`forms/STAFF-RULES-SIGNOFF.md`](forms/STAFF-RULES-SIGNOFF.md) | Staff acknowledgement of rules |

### Recovery & guidance
| File | Use |
|------|-----|
| [`recovery/RECOVERY-PLAN.md`](recovery/RECOVERY-PLAN.md) | Phased recovery plan for a years-neglected shop |
| [`docs/00-HOW-TO-USE.md`](docs/00-HOW-TO-USE.md) | How the system fits together |
| [`docs/01-WHAT-TO-DO-SUGGESTIONS.md`](docs/01-WHAT-TO-DO-SUGGESTIONS.md) | Practical suggestions for your situation |

### Tablet app (walk the shop and tap)
| File | Use |
|------|-----|
| [`tablet/index.html`](tablet/index.html) | KPI command center + charts + backup |
| [`tablet/daily.html`](tablet/daily.html) | Opening / midday / closing + food ×5 |
| [`tablet/weekly.html`](tablet/weekly.html) | Weekly inspection + auto-score /35 |
| [`tablet/master.html`](tablet/master.html) | Full recovery audit + sessions /75 |
| [`tablet/actions.html`](tablet/actions.html) | Action register + overdue filter |
| [`tablet/pest.html`](tablet/pest.html) | Sightings, entry points, stations, zone heatmap |
| [`tablet/deadstock.html`](tablet/deadstock.html) | Dead-stock + burn-down |
| [`tablet/disposal.html`](tablet/disposal.html) | Food disposal log |
| [`tablet/analytics.html`](tablet/analytics.html) | Trends, insights, pest heatmap |
| [`tablet/scorecard.html`](tablet/scorecard.html) | Owner monthly KPIs |
| [`docs/02-TABLET-USAGE-PLAN.md`](docs/02-TABLET-USAGE-PLAN.md) | Detailed tablet rollout plan |
| [`tablet/audits.html`](tablet/audits.html) | Specialty audits hub (18 checklists) |
| [`tablet/audit-runner.html`](tablet/audit-runner.html) | Specialty runner (+ inventory×20 count sheet) |
| [`tablet/quiz.html`](tablet/quiz.html) | Staff knowledge quiz |
| [`tablet/spotcheck.html`](tablet/spotcheck.html) | Random zone spot-check |
| [`checklists/specialty/`](checklists/specialty/) | Paper versions of specialty audits |
| [`docs/06-MORE-AUDITS-FEATURES-PLAN.md`](docs/06-MORE-AUDITS-FEATURES-PLAN.md) | Plan for specialty audits |
| [`docs/07-MORE-AUDITS-REVIEW.md`](docs/07-MORE-AUDITS-REVIEW.md) | Review after specialty audits |
| [`docs/08-OPS-TOOLS-V4-PLAN.md`](docs/08-OPS-TOOLS-V4-PLAN.md) | Ops tools v4 plan |
| [`docs/10-CHECKLIST-EXPANSION-PLAN.md`](docs/10-CHECKLIST-EXPANSION-PLAN.md) | Checklist expansion plan |
| [`docs/11-CHECKLIST-EXPANSION-REVIEW.md`](docs/11-CHECKLIST-EXPANSION-REVIEW.md) | Checklist expansion review |
| [`deploy/DEPLOY.md`](deploy/DEPLOY.md) | **Deploy step-by-step** |
| [`deploy/store-inspection-tablet.zip`](deploy/store-inspection-tablet.zip) | Ready-to-install tablet package |

### Printables (open in browser → Print)
| File | Use |
|------|-----|
| [`printables/daily-checklist.html`](printables/daily-checklist.html) | One-page daily sheet |
| [`printables/weekly-inspection.html`](printables/weekly-inspection.html) | Weekly inspection sheet |
| [`printables/staff-wall-rules.html`](printables/staff-wall-rules.html) | Wall poster — 10 staff rules |
| [`printables/quarantine-labels.html`](printables/quarantine-labels.html) | Quarantine cut-out labels |

---

## Rating & priority

- **PASS / MINOR / MAJOR / CRITICAL / N/A** on audit checks  
- **P0 now · P1 24–48h · P2 7 days · P3 30 days · P4 improvement** on actions  
- Master audit scored **/75** — recovery target **≥ 61**  

---

## Frequency

| Phase | Full audit | Weekly | Daily |
|-------|------------|--------|-------|
| First month (recovery) | Weekly | Yes | Opening + midday + closing |
| After recovery | Monthly | Yes | Every day |

---

## Order of work (do not reverse)

1. Safety & emergency access  
2. Food safety (expired / pest-damaged / rotting off sale)  
3. Pest control + entry seals  
4. Clear customer walkways (boxes & bales)  
5. Dead / obsolete stock decisions  
6. Deep clean (especially under/behind shelves)  
7. Organise locations + FEFO  
8. Staff daily discipline  
9. Merchandising & presentation  

---

## Critical staff rules

1. No boxes or bales in customer aisles  
2. Empty cartons → carton area only  
3. Bad/expired/pest-hit food → quarantine + report (never wipe mouse damage and reshelf)  
4. Spills cleaned immediately  
5. Personal items only in staff area  
6. Report mice/insects same day  
7. FEFO — First Expire, First Out  
8. Rubbish out before closing  
9. Never leave scoops inside bulk food bins  
10. Licences and expiry dates must stay visible  

---

## Owner’s monthly question

> If I did absolutely nothing for the next 12 months, what would become even worse?

Those answers are your permanent prevention priorities.
