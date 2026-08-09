# More Audits & Features — Implementation Plan

## Goal
Expand beyond Daily / Weekly / Master with **specialty audits** for a pooja + food + general retail corner shop, plus features that make audits findable, schedulable, and actionable.

## Design choice
One **generic audit runner** + **audit registry** (not 12 nearly-identical HTML files).

```
audits.html          → hub (due, last score, open)
audit-runner.html?id=receiving → runs any specialty audit
audits-data.js       → definitions (sections, cues, cadence, score)
app.js               → db.specialty[auditId][sessionKey] storage
```

## New audits (12)

| ID | Name | Cadence | Why for this shop |
|----|------|---------|-------------------|
| receiving | Goods-in / Receiving | Every delivery day | Damaged/expired stock enters here |
| coldchain | Fridge & cold chain | Daily if chilled goods | Power cuts / spoilage |
| poojahazard | Pooja fire & oil hazard | Weekly | Camphor, oils, ghee, lamps |
| festival | Festival prep & post | Pre/post festival | Dead stock spike |
| deepclean | Deep-clean zone | Weekly rotation | Years of dirt under shelves |
| handoff | Shift handoff | Every shift change | Messy staff accountability |
| mystery | Mystery shopper / trust | Weekly | “Would I buy food here?” |
| inventory20 | Inventory accuracy ×20 | Monthly | System vs physical |
| pestservice | Pest contractor service | Each visit | Proof of treatment |
| electrical | Electrical & lighting | Monthly | Unsafe wires, dark corners |
| waste | Waste & outdoor corner | Weekly | Wind + rubbish + pests |
| recoverygate | Recovery gate check | Weeks 1/2/4 | Interim score gates |

## Features to add
1. Audits hub with due badges  
2. Specialty score history + chart on Analytics  
3. Home “Due audits” strip  
4. Auto-Action on Critical/Major (reuse upsert)  
5. Markdown paper versions of each audit  
6. Staff mini-quiz page (knowledge test standalone)  
7. Spot-check randomizer (pick aisle/zone)  
8. Audit along the way → review doc  

## Storage
```js
db.specialty = {
  receiving: { "2026-08-09_1": { items, scores, total, ... } },
  ...
}
```

## Success criteria
- All 12 runnable offline on tablet  
- Each creates Actions via sourceId  
- Hub shows last run + due state  
- Paper Markdown exists for each  
- Review notes written after implementation  
