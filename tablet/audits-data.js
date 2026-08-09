/* Specialty audit registry for pooja + food + retail corner shop */
(function () {
  const AUDITS = [
    {
      id: "receiving",
      name: "Goods-in / Receiving",
      cadence: "Every delivery",
      cadenceDays: 1,
      icon: "📦",
      scoreMax: 25,
      description: "Check deliveries before stock hits shelves — damage, dates, pests, put-away.",
      sections: [
        { id: "arrive", title: "Arrival & access", cue: "Receiving area", items: [
          "Dedicated receiving space clear before delivery",
          "Delivery not blocking customer aisles/exits",
          "Supplier/invoice identified",
          "Delivery cartons dry (not wet/rain-soaked)",
          "No obvious pest evidence on incoming cartons",
        ]},
        { id: "check", title: "Quantity / damage / dates", cue: "Open samples", items: [
          "Quantities checked against invoice",
          "Damaged packs identified and separated",
          "Food expiry dates checked where applicable",
          "Swollen/leaking/chewed packs rejected or quarantined",
          "Non-food chemicals not mixed onto food pallets",
        ]},
        { id: "putaway", title: "Put-away", cue: "Assign location", items: [
          "Products assigned storage location before leaving receiving",
          "Food put away off floor / FEFO considered",
          "Empty delivery cartons moved to carton bay (not left in aisle)",
          "Receiving area cleared after delivery",
          "Damaged/expired entered into quarantine or returns",
        ]},
      ],
    },
    {
      id: "coldchain",
      name: "Fridge & cold chain",
      cadence: "Daily if chilled goods",
      cadenceDays: 1,
      scoreMax: 20,
      description: "Temperature, cleanliness, seals, power-cut recovery.",
      sections: [
        { id: "temp", title: "Temperature & function", cue: "Open fridge", items: [
          "Fridge/freezer running and cold to touch / target temp OK",
          "Morning temperature recorded (or checked)",
          "No warm spots / overloading blocking airflow",
          "Door seals clean and closing fully",
          "After power cut: unsafe product isolated if temperature abuse unknown",
        ]},
        { id: "hygiene", title: "Hygiene & stock", cue: "Inside unit", items: [
          "Interior clean; no spills/slime",
          "No mould / bad smell inside",
          "Stock not expired; older stock in front",
          "No food stored in open unclean containers",
        ]},
      ],
    },
    {
      id: "poojahazard",
      name: "Pooja fire & oil hazard",
      cadence: "Weekly",
      cadenceDays: 7,
      scoreMax: 25,
      description: "Camphor, incense, oils, ghee, lamps — fire, slip, and food-contamination risks.",
      sections: [
        { id: "store", title: "Storage safety", cue: "Pooja section", items: [
          "Camphor/incense stored away from heat, sparks, direct sun",
          "Oils/ghee sealed and upright; no active leaks",
          "Oil spills cleaned (slip + pest attractant)",
          "Strong-odour oils not stored against food packaging",
          "No open-flame demo near combustible stock",
        ]},
        { id: "fire", title: "Fire readiness", cue: "Find extinguisher", items: [
          "Fire extinguisher accessible and not blocked",
          "Staff know extinguisher location",
          "No smoking materials near pooja stock",
          "Electrical sockets near oils look safe (no overloaded boards)",
          "Festival lamp/diya stock stable (not falling hazard)",
        ]},
        { id: "merch", title: "Organisation", cue: "Customer reach", items: [
          "Incense/camphor/wicks/oils/lamps grouped logically",
          "Small items contained (not spilled in aisle)",
          "Damaged/leaking packs removed from sale",
          "Prices visible on key pooja lines",
          "Dust not excessive on front facings",
        ]},
      ],
    },
    {
      id: "festival",
      name: "Festival prep & post",
      cadence: "Pre & post festival",
      cadenceDays: 14,
      scoreMax: 20,
      description: "Before festivals buy/display; after festivals clear dead stock fast.",
      sections: [
        { id: "pre", title: "Pre-festival (2–3 weeks before)", cue: "Plan display", items: [
          "Festival SKUs listed and locations planned",
          "Enough walkway width kept for busy days",
          "Extra carton/waste plan for peak days",
          "High-demand pooja lines faced and priced",
          "Staff briefed on peak aisle rules (no boxes in aisles)",
        ]},
        { id: "post", title: "Post-festival (within 14 days)", cue: "Clear leftovers", items: [
          "Unsold festival stock counted",
          "KEEP / CLEARANCE / DISPOSE decisions made",
          "Unsafe/damaged festival food disposed & logged",
          "Prime space freed of dead seasonal stock",
          "Purchasing note: stop rebuying zero-movers",
        ]},
      ],
    },
    {
      id: "deepclean",
      name: "Deep-clean zone audit",
      cadence: "Weekly (rotate zone)",
      cadenceDays: 7,
      scoreMax: 25,
      description: "Prove a zone was deep-cleaned — under/behind shelves, not just the aisle middle.",
      sections: [
        { id: "zone", title: "Zone identity", cue: "Pick one zone", items: [
          "Zone named (Food / Pooja / Retail / Stockroom / Checkout / Entrance)",
          "Before condition noted or photo taken",
          "Staff owner for this clean assigned",
        ]},
        { id: "clean", title: "Clean proof", cue: "Torch under shelves", items: [
          "Under shelves cleaned (no debris/droppings)",
          "Behind fixtures accessible/cleaned where possible",
          "Corners/edges mopped or wiped",
          "Shelf faces/edges wiped; sticky residue removed",
          "High dust (fans/tops) addressed if in zone",
          "Waste removed; cleaning tools put away (not with food)",
        ]},
        { id: "after", title: "After standard", cue: "Stand back", items: [
          "Zone smell acceptable",
          "No new trip hazards created",
          "Products restocked cleanly / faced",
          "After photo / note completed",
          "Next zone scheduled",
        ]},
      ],
    },
    {
      id: "handoff",
      name: "Shift handoff",
      cadence: "Every shift change",
      cadenceDays: 1,
      scoreMax: 15,
      description: "Outgoing shift leaves the shop walkable and explained.",
      sections: [
        { id: "floor", title: "Floor state", cue: "Walk with incoming", items: [
          "Aisles clear of boxes/bales",
          "Spills cleaned; sticky spots handled",
          "Checkout tidy; no personal items on counter",
          "Cartons in carton bay; quarantine undisturbed",
          "Known P0 issues told to incoming staff",
        ]},
        { id: "info", title: "Information", cue: "2-minute brief", items: [
          "Deliveries pending explained",
          "Pest sightings today reported",
          "Near-expiry / damaged food status shared",
          "Cash/POS handoff done per shop rule",
          "Daily checklist progress marked for the shift",
        ]},
      ],
    },
    {
      id: "mystery",
      name: "Mystery shopper / trust",
      cadence: "Weekly",
      cadenceDays: 7,
      scoreMax: 20,
      description: "Owner/manager shops like a stranger — trust, smell, findability.",
      sections: [
        { id: "arrive", title: "Arrival (first 60 seconds)", cue: "Enter as customer", items: [
          "Entrance feels clean/welcoming",
          "No strong bad smell at door",
          "Can see a path into the shop",
          "Staff acknowledge customer (if present)",
        ]},
        { id: "shop", title: "Shop experience", cue: "Find 3 items", items: [
          "Can find a pooja item without asking",
          "Can find a food item without asking",
          "Prices visible on sampled items",
          "Can walk without turning sideways",
          "Food display looks trustworthy",
        ]},
        { id: "trust", title: "Trust verdict", cue: "Be honest", items: [
          "Would buy food here today",
          "Would recommend shop to family",
          "Checkout approachable and clean",
          "Overall impression professionally managed",
        ]},
      ],
    },
    {
      id: "inventory20",
      name: "Inventory accuracy ×20",
      cadence: "Monthly",
      cadenceDays: 30,
      scoreMax: 20,
      description: "Count 20 random SKUs — system vs physical. Use the on-screen count sheet.",
      sections: [
        { id: "prep", title: "Prep", cue: "Pick mix of zones", items: [
          "20 SKUs selected across food/pooja/retail",
          "Locations written before counting",
          "Counter not interrupted by put-away chaos",
        ]},
        { id: "count", title: "Count quality", cue: "Physical first", items: [
          "Physical counts completed for all 20",
          "System quantities recorded for all 20",
          "Differences investigated (not ignored)",
          "Wrong-location products noted",
          "Ghost stock (system only) listed",
          "Orphan stock (physical only) listed",
        ]},
        { id: "fix", title: "Fix", cue: "Same day", items: [
          "Corrections entered or Action created",
          "Root cause guessed (receiving/theft/FEFO/mislabel)",
          "Accuracy % calculated and saved",
          "Follow-up count scheduled if <90%",
        ]},
      ],
    },
    {
      id: "pestservice",
      name: "Pest contractor service",
      cadence: "Each contractor visit",
      cadenceDays: 30,
      scoreMax: 20,
      description: "Document what the pest company did and what you must do next.",
      sections: [
        { id: "visit", title: "Visit proof", cue: "With technician", items: [
          "Technician identified / company name recorded",
          "Areas inspected listed",
          "Treatment/monitoring described",
          "Report or job sheet received/photoed",
          "Next visit date booked",
        ]},
        { id: "findings", title: "Findings & your actions", cue: "Ask what they found", items: [
          "Active infestations / hotspots noted",
          "Entry points they flagged recorded",
          "Food/product risks they flagged recorded",
          "Your temporary seals / cleans assigned with owners",
          "Staff briefed on any re-entry / covering-food rules",
        ]},
      ],
    },
    {
      id: "electrical",
      name: "Electrical & lighting",
      cadence: "Monthly",
      cadenceDays: 30,
      scoreMax: 15,
      description: "Dark corners hide dirt/pests; bad wiring is Critical.",
      sections: [
        { id: "safe", title: "Safety", cue: "Look up and behind", items: [
          "No exposed wires / dangerous connections",
          "No burning smell / hot sockets noticed",
          "Extension leads not creating trip hazards in aisles",
          "Multi-plugs not dangerously overloaded",
        ]},
        { id: "light", title: "Lighting & fans", cue: "All zones", items: [
          "Sales floor lighting adequate",
          "Food section lighting adequate",
          "Stockroom lighting adequate for inspection",
          "Failed bulbs listed for replace",
          "Fans secure (no loose parts) and not dumping dust on food",
        ]},
      ],
    },
    {
      id: "waste",
      name: "Waste & outdoor corner",
      cadence: "Weekly",
      cadenceDays: 7,
      scoreMax: 20,
      description: "Corner wind + rubbish = pest invitation.",
      sections: [
        { id: "inside", title: "Inside waste", cue: "Bin walk", items: [
          "Bins available and not overflowing",
          "Food waste bagged and not left overnight indoors",
          "Cardboard crushed/stored in carton bay",
          "Broken products separated from general rubbish",
          "No waste mixed into merchandise areas",
        ]},
        { id: "outside", title: "Outside / corner", cue: "Stand on pavement", items: [
          "Pavement strip outside entrance reasonably clean",
          "No stagnant water",
          "External bins/lids controlled",
          "No cardboard left outside overnight",
          "No obvious rodent harbourage at walls",
        ]},
      ],
    },
    {
      id: "recoverygate",
      name: "Recovery gate check",
      cadence: "Weeks 1 / 2 / 4 of recovery",
      cadenceDays: 7,
      scoreMax: 25,
      description: "Interim gates so recovery stays honest before chasing 61/75.",
      sections: [
        { id: "gate1", title: "Gate basics (always)", cue: "Safety + food", items: [
          "Emergency exits clear",
          "Main aisles walkable with a basket",
          "No unsafe food (expired/pest/mould) on sale",
          "Quarantine zone exists and is used",
          "Carton bay exists and is used",
        ]},
        { id: "gate2", title: "Gate progress", cue: "Systems", items: [
          "Daily checklist used most days this week",
          "Open P0 actions not ignored (>24h)",
          "Pest contractor engaged or visit done",
          "High-risk entry points sealed or scheduled",
          "Dead-stock decisions happening (not only piled)",
        ]},
        { id: "gate3", title: "Trust", cue: "Owner honesty", items: [
          "Would buy food here today",
          "Smell source controlled (not masked)",
          "Staff know no-boxes-in-aisle rule",
          "Photos before/after progressing",
          "Next week focus written",
        ]},
      ],
    },
  ];

  function getAudit(id) {
    return AUDITS.find((a) => a.id === id) || null;
  }

  function allAudits() {
    return AUDITS.slice();
  }

  function itemCount(audit) {
    return audit.sections.reduce((n, s) => n + s.items.length, 0);
  }

  window.StoreAudits = { AUDITS, getAudit, allAudits, itemCount };
})();
