/* Generated from checklists/schema/daily.json — do not edit by hand */
(function () {
  window.StoreDailyChecklist = {
  "version": 1,
  "scoreMax": null,
  "sections": {
    "opening": {
      "title": "Opening",
      "mode": "done",
      "items": [
        {
          "id": "o1",
          "text": "Door closes; seals OK; entrance mat present & cleaned",
          "cue": "Stand at door"
        },
        {
          "id": "o2",
          "text": "Sweep outside pavement strip + entrance inside",
          "cue": "Outside strip"
        },
        {
          "id": "o3",
          "text": "Walkways clear — no boxes/bales/loose products",
          "cue": "Walk all aisles"
        },
        {
          "id": "o4",
          "text": "Exits & fire extinguisher path clear",
          "cue": "Find extinguisher"
        },
        {
          "id": "o5",
          "text": "Lights/fans OK; checkout clean; no personal items",
          "cue": "Checkout"
        },
        {
          "id": "o6",
          "text": "Food glance: no leaking/swollen/chewed packs",
          "cue": "Food bay"
        },
        {
          "id": "o7",
          "text": "Fridge/freezer OK if used (cold, clean seals)",
          "cue": "Fridge"
        },
        {
          "id": "o8",
          "text": "Smell check; bins OK; quarantine undisturbed",
          "cue": "Smell walk"
        },
        {
          "id": "o9",
          "text": "Overnight pest evidence checked",
          "cue": "Torch under shelves"
        },
        {
          "id": "o10",
          "text": "Bulk food lids closed; scoops not left in product",
          "cue": "Bulk bins"
        },
        {
          "id": "o11",
          "text": "Shutters/grills fully up; no debris at entrance",
          "cue": "Front shutter"
        },
        {
          "id": "o12",
          "text": "Baskets/trolleys stacked — not blocking aisles",
          "cue": "Basket stack"
        },
        {
          "id": "o13",
          "text": "Licences visible (trade/FSSAI/food if applicable)",
          "cue": "Licence wall"
        },
        {
          "id": "o14",
          "text": "Fridge temp logged or checked if chilled goods",
          "cue": "Fridge gauge"
        }
      ]
    },
    "midday": {
      "title": "Midday",
      "mode": "done",
      "items": [
        {
          "id": "m1",
          "text": "All aisles still passable for two people",
          "cue": "Basket walk"
        },
        {
          "id": "m2",
          "text": "Remove boxes/cartons left in aisles",
          "cue": "Aisles"
        },
        {
          "id": "m3",
          "text": "Re-sweep entrance if windy/dusty; clean spills",
          "cue": "Entrance"
        },
        {
          "id": "m4",
          "text": "Food/pooja tidy; damaged packs to quarantine",
          "cue": "Food + pooja"
        },
        {
          "id": "m5",
          "text": "Receiving not blocking customers; put-away started",
          "cue": "Receiving"
        },
        {
          "id": "m6",
          "text": "Staff personal items only in staff area",
          "cue": "Staff area"
        },
        {
          "id": "m7",
          "text": "No oil leaks / wet cartons in food or pooja",
          "cue": "Look down"
        },
        {
          "id": "m8",
          "text": "Rain/wind: mat + pavement — no pooling water",
          "cue": "Outside strip"
        },
        {
          "id": "m9",
          "text": "Loose pooja items (camphor/wicks/kumkum) in trays",
          "cue": "Pooja small items"
        },
        {
          "id": "m10",
          "text": "Fallen price tags reattached or flagged",
          "cue": "Shelf labels"
        },
        {
          "id": "m11",
          "text": "Bulk food: scoops out of bins; lids on",
          "cue": "Bulk bins",
          "mode": "yesno",
          "alertYesIsBad": true,
          "autoAction": {
            "severity": "P1",
            "template": "Bulk food hygiene: {text}"
          }
        }
      ]
    },
    "closing": {
      "title": "Closing",
      "mode": "done",
      "items": [
        {
          "id": "c1",
          "text": "Final aisle walk clear for morning",
          "cue": "Full loop"
        },
        {
          "id": "c2",
          "text": "Empty cartons to carton area only",
          "cue": "Carton bay"
        },
        {
          "id": "c3",
          "text": "Sweep floors; mop sticky areas",
          "cue": "Floors"
        },
        {
          "id": "c4",
          "text": "Expired/damaged food to quarantine + logged",
          "cue": "Food"
        },
        {
          "id": "c5",
          "text": "Food waste out; bins emptied; lids closed",
          "cue": "Waste"
        },
        {
          "id": "c6",
          "text": "Checkout cleaned & secured",
          "cue": "Checkout"
        },
        {
          "id": "c7",
          "text": "Fridge door sealed; no open food on counters",
          "cue": "Fridge/counters"
        },
        {
          "id": "c8",
          "text": "Doors closed; pest sightings logged; manager told of majors",
          "cue": "Close-up"
        },
        {
          "id": "c9",
          "text": "Shutters/grills secured; gaps reported",
          "cue": "Front shutter"
        },
        {
          "id": "c10",
          "text": "Till/cash count per rule; POS logged off",
          "cue": "Till"
        },
        {
          "id": "c11",
          "text": "Mops/cloths rinsed; no dirty mop water left",
          "cue": "Cleaning store"
        },
        {
          "id": "c12",
          "text": "Bait stations/traps checked — not customer-accessible",
          "cue": "Pest stations"
        }
      ]
    },
    "alerts": {
      "title": "Pest / dirt / risk alerts",
      "mode": "yesno",
      "alertYesIsBad": true,
      "items": [
        {
          "id": "a1",
          "text": "Mouse droppings"
        },
        {
          "id": "a2",
          "text": "Chewed packaging"
        },
        {
          "id": "a3",
          "text": "Live/dead insect cluster / moths in dry food"
        },
        {
          "id": "a4",
          "text": "Strong bad smell"
        },
        {
          "id": "a5",
          "text": "Standing water / leak"
        },
        {
          "id": "a6",
          "text": "Outside rubbish / pest harbourage"
        },
        {
          "id": "a7",
          "text": "Oil leak (pooja or food oils)"
        },
        {
          "id": "a8",
          "text": "Fridge warm / not working"
        },
        {
          "id": "a9",
          "text": "Birds nesting in signage / awning"
        },
        {
          "id": "a10",
          "text": "Ghee/oil rancid smell"
        },
        {
          "id": "a11",
          "text": "Scale/weighing error reported by customer"
        }
      ]
    },
    "food": {
      "title": "Food spot-check",
      "hints": [
        "Rice/pulse",
        "Oil/ghee",
        "Snack",
        "Near floor",
        "Back of shelf"
      ],
      "rows": 5
    }
  }
};
  window.StoreDailyChecklist.toRows = function (sectionKey) {
    const sec = (this.sections || {})[sectionKey];
    if (!sec || !sec.items) return [];
    return sec.items.map(function (i) { return [i.id, i.text, i.cue || ""]; });
  };
  window.StoreDailyChecklist.itemMeta = function (id) {
    const keys = Object.keys(this.sections || {});
    for (let k = 0; k < keys.length; k++) {
      const items = this.sections[keys[k]].items || [];
      for (let j = 0; j < items.length; j++) {
        if (items[j].id === id) return items[j];
      }
    }
    return null;
  };
})();
