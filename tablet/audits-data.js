/* Generated from checklists/schema/specialty/*.json — do not edit by hand */
(function () {
  const AUDIT_INDEX = {
  "version": 1,
  "count": 18,
  "ids": [
    "bulkfood",
    "cashpos",
    "deepclean",
    "electrical",
    "festival",
    "fireemergency",
    "coldchain",
    "receiving",
    "inventory20",
    "compliance",
    "monsoon",
    "mystery",
    "pestservice",
    "poojahazard",
    "recoverygate",
    "handoff",
    "returns",
    "waste"
  ],
  "generatedAt": "2026-08-10T04:19:32.603Z"
};
  let _cache = null;

  function loadAllAudits() {
    if (_cache) return _cache;
    _cache = [
  {
    "id": "bulkfood",
    "name": "Bulk & loose food hygiene",
    "cadence": "Weekly",
    "cadenceDays": 7,
    "icon": "🥣",
    "scoreMax": 20,
    "description": "Scoops, lids, bins, spill, cross-contamination — highest food-trust gap for corner shops.",
    "sections": [
      {
        "id": "scoop",
        "title": "Scoops & handling",
        "cue": "Bulk bins",
        "items": [
          "Dedicated scoop per product (no sharing between bins)",
          "Scoops stored hygienically when not in use",
          "Scoops washed/sanitised this week",
          "No hand dipping into bulk product",
          "Staff know scoop hygiene after customer use"
        ]
      },
      {
        "id": "bins",
        "title": "Bins & lids",
        "cue": "Walk all bulk bins",
        "items": [
          "Lids on when not actively serving",
          "Bins off floor on clean stands/shelves",
          "No cross-contamination between adjacent bins",
          "Spillage cleaned same day",
          "Labels show product name and price"
        ]
      },
      {
        "id": "hygiene",
        "title": "Cleanliness & pests",
        "cue": "Under and around bins",
        "items": [
          "High-turnover bins cleaned weekly minimum",
          "Insect-proof covers on sweet/snack bins if applicable",
          "No product scattered on floor below bins",
          "No strong rancid smell from bulk oils/nuts",
          "Bulk area looks trustworthy to a customer"
        ]
      }
    ]
  },
  {
    "id": "cashpos",
    "name": "Cash, till & POS",
    "cadence": "Weekly",
    "cadenceDays": 7,
    "icon": "💳",
    "scoreMax": 15,
    "description": "Till reconciliation, float, card terminal hygiene, checkout blind spots.",
    "sections": [
      {
        "id": "till",
        "title": "Till & cash",
        "cue": "Checkout close review",
        "items": [
          "Daily till reconciliation process followed",
          "Cash float secured; excess to safe/bank routine",
          "No unexplained variances ignored this week",
          "Receipt paper stocked; printer working",
          "Refunds/exchanges logged per shop rule"
        ]
      },
      {
        "id": "pos",
        "title": "POS & hygiene",
        "cue": "Counter customer view",
        "items": [
          "Card terminal clean and working",
          "Checkout counter wipe-down regular",
          "Queue area clear; no blind spot for shrinkage",
          "High-value items (saffron/sandalwood) secured if applicable",
          "Staff not eating or using phone at food counter"
        ]
      }
    ]
  },
  {
    "id": "deepclean",
    "name": "Deep-clean zone audit",
    "cadence": "Weekly (rotate zone)",
    "cadenceDays": 7,
    "scoreMax": 25,
    "description": "Prove a zone was deep-cleaned — under/behind shelves, not just the aisle middle.",
    "sections": [
      {
        "id": "zone",
        "title": "Zone identity",
        "cue": "Pick one zone",
        "items": [
          "Zone named (Food / Pooja / Retail / Stockroom / Checkout / Entrance)",
          "Before condition noted or photo taken",
          "Staff owner for this clean assigned"
        ]
      },
      {
        "id": "clean",
        "title": "Clean proof",
        "cue": "Torch under shelves",
        "items": [
          "Under shelves cleaned (no debris/droppings)",
          "Behind fixtures accessible/cleaned where possible",
          "Corners/edges mopped or wiped",
          "Shelf faces/edges wiped; sticky residue removed",
          "High dust (fans/tops) addressed if in zone",
          "Waste removed; cleaning tools put away (not with food)"
        ]
      },
      {
        "id": "after",
        "title": "After standard",
        "cue": "Stand back",
        "items": [
          "Zone smell acceptable",
          "No new trip hazards created",
          "Products restocked cleanly / faced",
          "After photo / note completed",
          "Next zone scheduled"
        ]
      }
    ]
  },
  {
    "id": "electrical",
    "name": "Electrical & lighting",
    "cadence": "Monthly",
    "cadenceDays": 30,
    "scoreMax": 15,
    "description": "Dark corners hide dirt/pests; bad wiring is Critical.",
    "sections": [
      {
        "id": "safe",
        "title": "Safety",
        "cue": "Look up and behind",
        "items": [
          "No exposed wires / dangerous connections",
          "No burning smell / hot sockets noticed",
          "Extension leads not creating trip hazards in aisles",
          "Multi-plugs not dangerously overloaded"
        ]
      },
      {
        "id": "light",
        "title": "Lighting & fans",
        "cue": "All zones",
        "items": [
          "Sales floor lighting adequate",
          "Food section lighting adequate",
          "Stockroom lighting adequate for inspection",
          "Failed bulbs listed for replace",
          "Fans secure (no loose parts) and not dumping dust on food"
        ]
      }
    ]
  },
  {
    "id": "festival",
    "name": "Festival prep & post",
    "cadence": "Pre & post festival",
    "cadenceDays": 14,
    "scoreMax": 25,
    "description": "Before festivals buy/display; after festivals clear dead stock fast.",
    "sections": [
      {
        "id": "pre",
        "title": "Pre-festival (2–3 weeks before)",
        "cue": "Plan display",
        "items": [
          "Festival SKUs listed and locations planned",
          "Enough walkway width kept for busy days",
          "Extra carton/waste plan for peak days",
          "High-demand pooja lines faced and priced",
          "Staff briefed on peak aisle rules (no boxes in aisles)",
          "Extra fire extinguisher accessible during peak lamp/incense sales",
          "Temporary displays don't reduce exit width below safe minimum"
        ]
      },
      {
        "id": "post",
        "title": "Post-festival (within 14 days)",
        "cue": "Clear leftovers",
        "items": [
          "Unsold festival stock counted",
          "KEEP / CLEARANCE / DISPOSE decisions made",
          "Unsafe/damaged festival food disposed & logged",
          "Prime space freed of dead seasonal stock",
          "Purchasing note: stop rebuying zero-movers",
          "Festival camphor/incense surplus moisture-checked (monsoon mould)",
          "Festival food items (prasad packs) extra expiry scrutiny"
        ]
      }
    ]
  },
  {
    "id": "fireemergency",
    "name": "Fire & emergency readiness",
    "cadence": "Monthly",
    "cadenceDays": 30,
    "icon": "🧯",
    "scoreMax": 20,
    "description": "Beyond extinguisher — alarm, evacuation, first aid, staff know who to call.",
    "sections": [
      {
        "id": "fire",
        "title": "Fire equipment",
        "cue": "Extinguisher walk",
        "items": [
          "Fire extinguisher accessible and not blocked",
          "Pressure gauge in green / within service date",
          "Service tag or inspection date current",
          "Smoke/heat detector present and visually OK",
          "No combustible stock blocking extinguisher path"
        ]
      },
      {
        "id": "plan",
        "title": "Emergency plan",
        "cue": "Staff area / exit",
        "items": [
          "Emergency exit signage visible",
          "Evacuation plan posted or staff briefed",
          "Assembly point known to duty staff",
          "Emergency contacts posted (fire, manager, electrician, pest)",
          "Staff know who calls fire brigade"
        ]
      },
      {
        "id": "firstaid",
        "title": "First aid",
        "cue": "Find first aid kit",
        "items": [
          "First aid kit present and accessible",
          "Plasters, bandage, antiseptic stocked",
          "Kit location known to all staff",
          "No expired items in kit (spot check)",
          "Burns/scald guidance near pooja oils if applicable"
        ]
      }
    ]
  },
  {
    "id": "coldchain",
    "name": "Fridge & cold chain",
    "cadence": "Daily if chilled goods",
    "cadenceDays": 1,
    "scoreMax": 25,
    "description": "Temperature, cleanliness, seals, power-cut recovery.",
    "sections": [
      {
        "id": "temp",
        "title": "Temperature & function",
        "cue": "Open fridge",
        "items": [
          "Fridge/freezer running and cold to touch / target temp OK",
          "Morning temperature recorded in °C (not just 'cold')",
          "No warm spots / overloading blocking airflow",
          "Door seals clean and closing fully",
          "After power cut: unsafe product isolated if temperature abuse unknown",
          "Freezer separate check if used"
        ]
      },
      {
        "id": "hygiene",
        "title": "Hygiene & stock",
        "cue": "Inside unit",
        "items": [
          "Interior clean; no spills/slime",
          "No mould / bad smell inside",
          "Stock not expired; older stock in front",
          "No food stored in open unclean containers",
          "Condenser/coils not blocked with dust",
          "No ice build-up blocking door seal",
          "Power-cut >2h backup plan documented if applicable"
        ]
      }
    ]
  },
  {
    "id": "receiving",
    "name": "Goods-in / Receiving",
    "cadence": "Every delivery",
    "cadenceDays": 1,
    "icon": "📦",
    "scoreMax": 30,
    "description": "Check deliveries before stock hits shelves — damage, dates, pests, put-away.",
    "sections": [
      {
        "id": "arrive",
        "title": "Arrival & access",
        "cue": "Receiving area",
        "items": [
          "Dedicated receiving space clear before delivery",
          "Delivery not blocking customer aisles/exits",
          "Supplier/invoice identified",
          "Delivery cartons dry (not wet/rain-soaked)",
          "No obvious pest evidence on incoming cartons",
          "Delivery vehicle/courier not blocking pavement"
        ]
      },
      {
        "id": "check",
        "title": "Quantity / damage / dates",
        "cue": "Open samples",
        "items": [
          "Quantities checked against invoice",
          "Damaged packs identified and separated",
          "Food expiry dates checked where applicable",
          "Swollen/leaking/chewed packs rejected or quarantined",
          "Non-food chemicals not mixed onto food pallets",
          "Temperature-sensitive delivery checked immediately",
          "High-value pooja lines (saffron/sandalwood) counted separately"
        ]
      },
      {
        "id": "putaway",
        "title": "Put-away",
        "cue": "Assign location",
        "items": [
          "Products assigned storage location before leaving receiving",
          "Food put away off floor / FEFO considered",
          "Empty delivery cartons moved to carton bay (not left in aisle)",
          "Receiving area cleared after delivery",
          "Damaged/expired entered into quarantine or returns",
          "Delivery photo taken if major damage (supplier claim)"
        ]
      }
    ]
  },
  {
    "id": "inventory20",
    "name": "Inventory accuracy ×20",
    "cadence": "Monthly",
    "cadenceDays": 30,
    "scoreMax": 20,
    "description": "Count 20 random SKUs — system vs physical. Use the on-screen count sheet.",
    "sections": [
      {
        "id": "prep",
        "title": "Prep",
        "cue": "Pick mix of zones",
        "items": [
          "20 SKUs selected across food/pooja/retail",
          "Locations written before counting",
          "Counter not interrupted by put-away chaos"
        ]
      },
      {
        "id": "count",
        "title": "Count quality",
        "cue": "Physical first",
        "items": [
          "Physical counts completed for all 20",
          "System quantities recorded for all 20",
          "Differences investigated (not ignored)",
          "Wrong-location products noted",
          "Ghost stock (system only) listed",
          "Orphan stock (physical only) listed"
        ]
      },
      {
        "id": "fix",
        "title": "Fix",
        "cue": "Same day",
        "items": [
          "Corrections entered or Action created",
          "Root cause guessed (receiving/theft/FEFO/mislabel)",
          "Accuracy % calculated and saved",
          "Follow-up count scheduled if <90%"
        ]
      }
    ]
  },
  {
    "id": "compliance",
    "name": "Licences & legal display",
    "cadence": "Monthly",
    "cadenceDays": 30,
    "icon": "📋",
    "scoreMax": 15,
    "description": "Trade licence, FSSAI, weights certificate — visible and current.",
    "sections": [
      {
        "id": "display",
        "title": "Display",
        "cue": "Licence wall / counter",
        "items": [
          "Trade/shop licence displayed and readable",
          "FSSAI/food licence displayed (if applicable)",
          "Weights & measures certificate displayed (if applicable)",
          "Licences not covered by stock or posters",
          "Renewal dates known; none expired"
        ]
      },
      {
        "id": "records",
        "title": "Records",
        "cue": "Office / manager file",
        "items": [
          "Copies of licences filed safely",
          "Pest control contract summary accessible to staff",
          "Insurance document on file (if applicable)",
          "GST/tax display if required by local rules",
          "Owner knows who renews each licence"
        ]
      }
    ]
  },
  {
    "id": "monsoon",
    "name": "Monsoon / rain readiness",
    "cadence": "Weekly in rainy season",
    "cadenceDays": 7,
    "icon": "🌧️",
    "scoreMax": 15,
    "description": "Corner shop rain protocol — seals, drainage, wet stock, mat, pavement.",
    "sections": [
      {
        "id": "entrance",
        "title": "Entrance & seals",
        "cue": "Stand outside in rain",
        "items": [
          "No water pooling at entrance after rain",
          "Entrance mat effective; shake/clean more often in rain",
          "Door brush seal / weather strip effective",
          "No rain blowing heavily under door gap",
          "Pavement strip drained; no stagnant water"
        ]
      },
      {
        "id": "stock",
        "title": "Stock & building",
        "cue": "Stockroom + receiving",
        "items": [
          "Wet delivery cartons dried or discarded same day",
          "No wet cartons stacked against walls",
          "Roof/pipe leaks checked after heavy rain",
          "Food/pooja stock elevated if floor damp",
          "External drain gratings clear"
        ]
      }
    ]
  },
  {
    "id": "mystery",
    "name": "Mystery shopper / trust",
    "cadence": "Weekly",
    "cadenceDays": 7,
    "scoreMax": 25,
    "description": "Owner/manager shops like a stranger — trust, smell, findability.",
    "sections": [
      {
        "id": "arrive",
        "title": "Arrival (first 60 seconds)",
        "cue": "Enter as customer",
        "items": [
          "Entrance feels clean/welcoming",
          "No strong bad smell at door",
          "Can see a path into the shop",
          "Staff acknowledge customer (if present)"
        ]
      },
      {
        "id": "shop",
        "title": "Shop experience",
        "cue": "Find 3 items",
        "items": [
          "Can find a pooja item without asking",
          "Can find a food item without asking",
          "Prices visible on sampled items",
          "Can walk without turning sideways",
          "Food display looks trustworthy",
          "Can read ingredient/allergen info on sampled food pack",
          "Bulk food area looks hygienic enough to buy from"
        ]
      },
      {
        "id": "trust",
        "title": "Trust verdict",
        "cue": "Be honest",
        "items": [
          "Would buy food here today",
          "Would recommend shop to family",
          "Checkout approachable and clean",
          "Overall impression professionally managed",
          "Would trust pooja oils/ghee quality from packaging",
          "Queue acceptable; staff not eating at counter"
        ]
      }
    ]
  },
  {
    "id": "pestservice",
    "name": "Pest contractor service",
    "cadence": "Each contractor visit",
    "cadenceDays": 30,
    "scoreMax": 25,
    "description": "Document what the pest company did and what you must do next.",
    "sections": [
      {
        "id": "visit",
        "title": "Visit proof",
        "cue": "With technician",
        "items": [
          "Technician identified / company name recorded",
          "Areas inspected listed",
          "Treatment/monitoring described",
          "Report or job sheet received/photoed",
          "Next visit date booked"
        ]
      },
      {
        "id": "findings",
        "title": "Findings & your actions",
        "cue": "Ask what they found",
        "items": [
          "Active infestations / hotspots noted",
          "Entry points they flagged recorded",
          "Food/product risks they flagged recorded",
          "Your temporary seals / cleans assigned with owners",
          "Staff briefed on any re-entry / covering-food rules",
          "Bait stations map updated",
          "Glue traps replaced on schedule",
          "Staff told what NOT to touch after treatment"
        ]
      }
    ]
  },
  {
    "id": "poojahazard",
    "name": "Pooja fire & oil hazard",
    "cadence": "Weekly",
    "cadenceDays": 7,
    "scoreMax": 30,
    "description": "Camphor, incense, oils, ghee, lamps — fire, slip, and food-contamination risks.",
    "sections": [
      {
        "id": "store",
        "title": "Storage safety",
        "cue": "Pooja section",
        "items": [
          "Camphor/incense stored away from heat, sparks, direct sun",
          "Oils/ghee sealed and upright; no active leaks",
          "Ghee/clarified butter away from heat sources",
          "Oil spills cleaned (slip + pest attractant)",
          "Strong-odour oils not stored against food packaging",
          "No open-flame demo near combustible stock",
          "Loose camphor in metal/glass container, not cardboard on floor"
        ]
      },
      {
        "id": "fire",
        "title": "Fire readiness",
        "cue": "Find extinguisher",
        "items": [
          "Fire extinguisher accessible and not blocked",
          "Staff know extinguisher location",
          "No smoking materials near pooja stock",
          "Electrical sockets near oils look safe (no overloaded boards)",
          "Festival lamp/diya stock stable (not falling hazard)",
          "No live diya/agarbatti demo without fire-safe zone"
        ]
      },
      {
        "id": "merch",
        "title": "Organisation",
        "cue": "Customer reach",
        "items": [
          "Incense/camphor/wicks/oils/lamps grouped logically",
          "Small items contained (not spilled in aisle)",
          "Loose incense stick bins have cover",
          "Damaged/leaking packs removed from sale",
          "Prices visible on key pooja lines",
          "Dust not excessive on front facings",
          "Kumkum/sindoor spills cleaned (slip hazard)"
        ]
      }
    ]
  },
  {
    "id": "recoverygate",
    "name": "Recovery gate check",
    "cadence": "Weeks 1 / 2 / 4 of recovery",
    "cadenceDays": 7,
    "scoreMax": 25,
    "description": "Interim gates so recovery stays honest before chasing 61/75.",
    "sections": [
      {
        "id": "gate1",
        "title": "Gate basics (always)",
        "cue": "Safety + food",
        "items": [
          "Emergency exits clear",
          "Main aisles walkable with a basket",
          "No unsafe food (expired/pest/mould) on sale",
          "Quarantine zone exists and is used",
          "Carton bay exists and is used"
        ]
      },
      {
        "id": "gate2",
        "title": "Gate progress",
        "cue": "Systems",
        "items": [
          "Daily checklist used most days this week",
          "Open P0 actions not ignored (>24h)",
          "Pest contractor engaged or visit done",
          "High-risk entry points sealed or scheduled",
          "Dead-stock decisions happening (not only piled)"
        ]
      },
      {
        "id": "gate3",
        "title": "Trust",
        "cue": "Owner honesty",
        "items": [
          "Would buy food here today",
          "Smell source controlled (not masked)",
          "Staff know no-boxes-in-aisle rule",
          "Photos before/after progressing",
          "Next week focus written"
        ]
      }
    ]
  },
  {
    "id": "handoff",
    "name": "Shift handoff",
    "cadence": "Every shift change",
    "cadenceDays": 1,
    "scoreMax": 20,
    "description": "Outgoing shift leaves the shop walkable and explained.",
    "sections": [
      {
        "id": "floor",
        "title": "Floor state",
        "cue": "Walk with incoming",
        "items": [
          "Aisles clear of boxes/bales",
          "Spills cleaned; sticky spots handled",
          "Checkout tidy; no personal items on counter",
          "Cartons in carton bay; quarantine undisturbed",
          "Known P0 issues told to incoming staff",
          "Bulk food bins state handed over (lids, spills)"
        ]
      },
      {
        "id": "info",
        "title": "Information",
        "cue": "2-minute brief",
        "items": [
          "Deliveries pending explained",
          "Pest sightings today reported",
          "Near-expiry / damaged food status shared",
          "Cash/POS handoff done per shop rule",
          "Daily checklist progress marked for the shift",
          "Fridge alarm/power issue reported if any",
          "Returns waiting for supplier noted"
        ]
      }
    ]
  },
  {
    "id": "returns",
    "name": "Supplier returns & credits",
    "cadence": "Each return batch",
    "cadenceDays": 1,
    "icon": "↩️",
    "scoreMax": 15,
    "description": "Documented returns segregated from saleable — credit note tracked.",
    "sections": [
      {
        "id": "segregate",
        "title": "Segregation",
        "cue": "Returns hold area",
        "items": [
          "Returns area physically separate from sale stock",
          "Each batch labelled with supplier and date",
          "Damaged/expired clearly marked RETURN or DISPOSE",
          "No return stock mixed on customer shelves",
          "Staff know returns are not for resale without check"
        ]
      },
      {
        "id": "paperwork",
        "title": "Paperwork & credit",
        "cue": "Invoice / credit note",
        "items": [
          "Return reason documented per batch",
          "Supplier invoice or delivery note referenced",
          "Credit note requested or received",
          "Photo of major damage if claim needed",
          "Owner/manager sign-off on dispose vs return"
        ]
      }
    ]
  },
  {
    "id": "waste",
    "name": "Waste & outdoor corner",
    "cadence": "Weekly",
    "cadenceDays": 7,
    "scoreMax": 25,
    "description": "Corner wind + rubbish = pest invitation.",
    "sections": [
      {
        "id": "inside",
        "title": "Inside waste",
        "cue": "Bin walk",
        "items": [
          "Bins available and not overflowing",
          "Food waste bagged and not left overnight indoors",
          "Cardboard crushed/stored in carton bay",
          "Broken products separated from general rubbish",
          "No waste mixed into merchandise areas"
        ]
      },
      {
        "id": "outside",
        "title": "Outside / corner",
        "cue": "Stand on pavement",
        "items": [
          "Pavement strip outside entrance reasonably clean",
          "No stagnant water",
          "External bins/lids controlled",
          "No cardboard left outside overnight",
          "No obvious rodent harbourage at walls",
          "Drain gratings clear (pest + smell)",
          "Grease/oil waste from pooja section separated",
          "No burning rubbish outside shop"
        ]
      }
    ]
  }
];
    return _cache;
  }

  function getAudit(id) {
    return loadAllAudits().find((a) => a.id === id) || null;
  }

  function allAudits() {
    return loadAllAudits().slice();
  }

  async function getAuditLazy(id) {
    return getAudit(id);
  }

  window.StoreAudits = {
    getAudit,
    allAudits,
    getAuditLazy,
    index: AUDIT_INDEX,
    preload: loadAllAudits,
  };
})();
