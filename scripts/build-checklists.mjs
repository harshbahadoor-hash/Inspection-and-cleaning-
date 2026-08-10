#!/usr/bin/env node
/** Build tablet/audits-data.js + lazy-load index from checklists/schema/specialty/*.json */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const schemaDir = path.join(root, "checklists/schema/specialty");
const outJs = path.join(root, "tablet/audits-data.js");
const outIndex = path.join(root, "tablet/audits/index.json");

const files = fs.readdirSync(schemaDir).filter((f) => f.endsWith(".json") && f !== "index.json");
const audits = files
  .map((f) => JSON.parse(fs.readFileSync(path.join(schemaDir, f), "utf8")))
  .sort((a, b) => a.name.localeCompare(b.name));

const index = {
  version: 1,
  count: audits.length,
  ids: audits.map((a) => a.id),
  generatedAt: new Date().toISOString(),
};

fs.mkdirSync(path.dirname(outIndex), { recursive: true });
fs.writeFileSync(outIndex, JSON.stringify(index, null, 2));

const js = `/* Generated from checklists/schema/specialty/*.json — do not edit by hand */
(function () {
  const AUDIT_INDEX = ${JSON.stringify(index, null, 2)};
  let _cache = null;

  function loadAllAudits() {
    if (_cache) return _cache;
    _cache = ${JSON.stringify(audits, null, 2)};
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
`;

fs.writeFileSync(outJs, js);
console.log("Built", outJs, "with", audits.length, "audits");
console.log("Index:", outIndex);

// Daily checklist schema → tablet/daily-checklist-data.js
const dailyPath = path.join(root, "checklists/schema/daily.json");
const dailyOut = path.join(root, "tablet/daily-checklist-data.js");
if (fs.existsSync(dailyPath)) {
  const daily = JSON.parse(fs.readFileSync(dailyPath, "utf8"));
  const dailyJs = `/* Generated from checklists/schema/daily.json — do not edit by hand */
(function () {
  window.StoreDailyChecklist = ${JSON.stringify(daily, null, 2)};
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
`;
  fs.writeFileSync(dailyOut, dailyJs);
  console.log("Built", dailyOut);
}

function emitChecklistSchema(jsonPath, globalName, outPath) {
  if (!fs.existsSync(jsonPath)) return;
  const data = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  const js = `/* Generated from ${path.relative(root, jsonPath)} — do not edit by hand */
(function () {
  window.${globalName} = ${JSON.stringify(data, null, 2)};
  window.${globalName}.sectionsList = function () {
    return (this.sections || []).slice();
  };
  window.${globalName}.itemById = function (id) {
    for (let i = 0; i < (this.sections || []).length; i++) {
      const items = this.sections[i].items || [];
      for (let j = 0; j < items.length; j++) {
        if (items[j].id === id) return items[j];
      }
    }
    return null;
  };
})();
`;
  fs.writeFileSync(outPath, js);
  console.log("Built", outPath);
}

emitChecklistSchema(
  path.join(root, "checklists/schema/weekly.json"),
  "StoreWeeklyChecklist",
  path.join(root, "tablet/weekly-checklist-data.js")
);
emitChecklistSchema(
  path.join(root, "checklists/schema/master.json"),
  "StoreMasterChecklist",
  path.join(root, "tablet/master-checklist-data.js")
);
