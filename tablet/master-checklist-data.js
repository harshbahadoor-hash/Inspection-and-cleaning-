/* Generated from checklists\schema\master.json — do not edit by hand */
(function () {
  window.StoreMasterChecklist = {
  "version": 1,
  "title": "Master Full Store Audit",
  "scoreMax": 75,
  "mode": "status",
  "scoreKeys": [
    [
      "safety",
      "Safety"
    ],
    [
      "food",
      "Food safety"
    ],
    [
      "pest",
      "Pest control"
    ],
    [
      "clean",
      "Cleanliness"
    ],
    [
      "walk",
      "Customer walkways"
    ],
    [
      "stock",
      "Stock organisation"
    ],
    [
      "dead",
      "Dead stock"
    ],
    [
      "storage",
      "Storage"
    ],
    [
      "staff",
      "Staff discipline"
    ],
    [
      "cx",
      "Customer experience"
    ],
    [
      "building",
      "Building condition"
    ],
    [
      "inventory",
      "Inventory control"
    ],
    [
      "waste",
      "Waste management"
    ],
    [
      "checkout",
      "Checkout"
    ],
    [
      "docs",
      "Documentation"
    ]
  ],
  "sectionToScore": {
    "safety": "safety",
    "entrance": "clean",
    "walk": "walk",
    "clean": "clean",
    "food": "food",
    "pest": "pest",
    "dead": "dead",
    "storage": "storage",
    "staff": "staff",
    "cx": "cx",
    "ops": "docs"
  },
  "sections": [
    {
      "id": "safety",
      "title": "1. Immediate safety",
      "cue": "Stop if Critical",
      "scoreKey": "safety",
      "items": [
        {
          "id": "safety_0",
          "text": "Customer entrance accessible"
        },
        {
          "id": "safety_1",
          "text": "Emergency exits accessible"
        },
        {
          "id": "safety_2",
          "text": "No boxes/bales blocking exits"
        },
        {
          "id": "safety_3",
          "text": "No unstable stacks"
        },
        {
          "id": "safety_4",
          "text": "No objects likely to fall"
        },
        {
          "id": "safety_5",
          "text": "No exposed / dangerous electrics"
        },
        {
          "id": "safety_6",
          "text": "No major water leaks"
        },
        {
          "id": "safety_7",
          "text": "No slippery floor / broken glass"
        },
        {
          "id": "safety_8",
          "text": "Fire extinguishers accessible & not blocked"
        },
        {
          "id": "safety_9",
          "text": "Extinguisher gauge/service OK"
        },
        {
          "id": "safety_10",
          "text": "Smoke detector visually OK"
        },
        {
          "id": "safety_11",
          "text": "Emergency contacts posted"
        },
        {
          "id": "safety_12",
          "text": "First aid kit stocked"
        },
        {
          "id": "safety_13",
          "text": "Staff can move safely in backroom"
        },
        {
          "id": "safety_14",
          "text": "Walkways clear"
        },
        {
          "id": "safety_15",
          "text": "Heavy stock stored safely"
        }
      ]
    },
    {
      "id": "entrance",
      "title": "2. Entrance (wind/dirt)",
      "cue": "Outside then door",
      "scoreKey": "clean",
      "items": [
        {
          "id": "entrance_0",
          "text": "Pavement outside clean enough"
        },
        {
          "id": "entrance_1",
          "text": "No rubbish / stagnant water"
        },
        {
          "id": "entrance_2",
          "text": "No pest harbourage outside"
        },
        {
          "id": "entrance_3",
          "text": "No rodent holes / wall debris"
        },
        {
          "id": "entrance_4",
          "text": "Shopfront/signage acceptable"
        },
        {
          "id": "entrance_5",
          "text": "Door closes; seals OK; no large under-door gap"
        },
        {
          "id": "entrance_6",
          "text": "Mat present, clean, effective"
        },
        {
          "id": "entrance_7",
          "text": "No boxes/stock at entrance"
        },
        {
          "id": "entrance_8",
          "text": "Dirt not carried heavily inside"
        }
      ]
    },
    {
      "id": "walk",
      "title": "3. Walkways",
      "cue": "Basket test",
      "scoreKey": "walk",
      "items": [
        {
          "id": "walk_0",
          "text": "Walk without turning sideways"
        },
        {
          "id": "walk_1",
          "text": "Two customers can pass"
        },
        {
          "id": "walk_2",
          "text": "No boxes/bales in walkways"
        },
        {
          "id": "walk_3",
          "text": "No trip hazards / cables"
        },
        {
          "id": "walk_4",
          "text": "Clear route entrance→checkout→exit"
        },
        {
          "id": "walk_5",
          "text": "Basket test comfortable"
        }
      ]
    },
    {
      "id": "clean",
      "title": "4. Cleanliness",
      "cue": "Under/behind shelves",
      "scoreKey": "clean",
      "items": [
        {
          "id": "clean_0",
          "text": "Floors swept/mopped; corners done"
        },
        {
          "id": "clean_1",
          "text": "No droppings / insect remains"
        },
        {
          "id": "clean_2",
          "text": "Under shelving cleaned"
        },
        {
          "id": "clean_3",
          "text": "Fans/lights acceptable"
        },
        {
          "id": "clean_4",
          "text": "No mould / strong smell unexplained"
        }
      ]
    },
    {
      "id": "food",
      "title": "5. Food / expiry / quarantine / storage",
      "cue": "Food bay",
      "scoreKey": "food",
      "items": [
        {
          "id": "food_0",
          "text": "Food off floor; protected; away from chemicals"
        },
        {
          "id": "food_1",
          "text": "No leaking/swollen/chewed packs on sale"
        },
        {
          "id": "food_2",
          "text": "Expired removed; FEFO practiced"
        },
        {
          "id": "food_3",
          "text": "Quarantine marked, separated, ≤48h decisions"
        },
        {
          "id": "food_4",
          "text": "Bulk lids closed; scoops hygienic"
        },
        {
          "id": "food_5",
          "text": "Fridge OK if used"
        },
        {
          "id": "food_6",
          "text": "Disposal decisions recorded"
        },
        {
          "id": "food_7",
          "text": "Licences visible if food sold"
        },
        {
          "id": "food_8",
          "text": "Bulk area trustworthy"
        }
      ]
    },
    {
      "id": "pest",
      "title": "6. Pests / entry / management",
      "cue": "Torch + perimeter",
      "scoreKey": "pest",
      "items": [
        {
          "id": "pest_0",
          "text": "Rodent evidence checked/actioned"
        },
        {
          "id": "pest_1",
          "text": "Insect/SPI activity checked"
        },
        {
          "id": "pest_2",
          "text": "Entry points logged & temporary sealed"
        },
        {
          "id": "pest_3",
          "text": "Contractor/monitoring current"
        },
        {
          "id": "pest_4",
          "text": "Staff report sightings correctly"
        }
      ]
    },
    {
      "id": "dead",
      "title": "7. Dead stock / boxes / bales",
      "cue": "Piles & bays",
      "scoreKey": "dead",
      "items": [
        {
          "id": "dead_0",
          "text": "Rotten/obsolete identified"
        },
        {
          "id": "dead_1",
          "text": "KEEP/CLEARANCE/RETURN/QUARANTINE/DISPOSE underway"
        },
        {
          "id": "dead_2",
          "text": "Carton bay used; aisles free"
        },
        {
          "id": "dead_3",
          "text": "Bales identified/stable/not blocking"
        },
        {
          "id": "dead_4",
          "text": "Dead-stock Rs estimated"
        }
      ]
    },
    {
      "id": "storage",
      "title": "8. Stockroom / receiving / locations",
      "cue": "Doorway understanding test",
      "scoreKey": "storage",
      "items": [
        {
          "id": "storage_0",
          "text": "Stockroom understandable + walkway clear"
        },
        {
          "id": "storage_1",
          "text": "Receiving dedicated & cleared after delivery"
        },
        {
          "id": "storage_2",
          "text": "Labels/locations started"
        },
        {
          "id": "storage_3",
          "text": "Inventory spot-check culture exists"
        }
      ]
    },
    {
      "id": "staff",
      "title": "9. Staff behaviour / knowledge",
      "cue": "Observe without warning",
      "scoreKey": "staff",
      "items": [
        {
          "id": "staff_0",
          "text": "No boxes left in aisles"
        },
        {
          "id": "staff_1",
          "text": "Spills cleaned; damaged/pest reported"
        },
        {
          "id": "staff_2",
          "text": "Personal items in staff area"
        },
        {
          "id": "staff_3",
          "text": "Know expired / mouse / carton / FEFO answers"
        },
        {
          "id": "staff_4",
          "text": "Floor Captain or duty names clear"
        }
      ]
    },
    {
      "id": "cx",
      "title": "10. CX / pooja / retail / checkout",
      "cue": "Customer eyes",
      "scoreKey": "cx",
      "items": [
        {
          "id": "cx_0",
          "text": "Can walk/find/prices OK"
        },
        {
          "id": "cx_1",
          "text": "Smell/trust OK; would buy food"
        },
        {
          "id": "cx_2",
          "text": "Pooja grouped; oils/camphor safe; loose items contained"
        },
        {
          "id": "cx_3",
          "text": "Checkout clean & approachable; till/POS OK"
        },
        {
          "id": "cx_4",
          "text": "Dead stock off prime space"
        }
      ]
    },
    {
      "id": "ops",
      "title": "11. Waste / cleaning / building / docs",
      "cue": "Systems",
      "scoreKey": "docs",
      "items": [
        {
          "id": "ops_0",
          "text": "Waste controlled; not attracting pests"
        },
        {
          "id": "ops_1",
          "text": "Cleaning tools OK; schedule exists"
        },
        {
          "id": "ops_2",
          "text": "Building defects logged"
        },
        {
          "id": "ops_3",
          "text": "Dust/wind/monsoon controls working"
        },
        {
          "id": "ops_4",
          "text": "Action register & pest records in use"
        },
        {
          "id": "ops_5",
          "text": "Licence/compliance display OK"
        }
      ]
    }
  ],
  "footerFields": [
    {
      "id": "buyFood",
      "title": "Would I buy food here?",
      "mode": "yesno",
      "stateKey": "buyFood"
    },
    {
      "id": "firstImpression",
      "title": "First 10 seconds",
      "stateKey": "firstImpression"
    },
    {
      "id": "twelveMonths",
      "title": "12-month risk",
      "stateKey": "twelveMonths"
    },
    {
      "id": "biggest5",
      "title": "Biggest 5 problems",
      "stateKey": "biggest5"
    }
  ]
};
  window.StoreMasterChecklist.sectionsList = function () {
    return (this.sections || []).slice();
  };
  window.StoreMasterChecklist.itemById = function (id) {
    for (let i = 0; i < (this.sections || []).length; i++) {
      const items = this.sections[i].items || [];
      for (let j = 0; j < items.length; j++) {
        if (items[j].id === id) return items[j];
      }
    }
    return null;
  };
})();
