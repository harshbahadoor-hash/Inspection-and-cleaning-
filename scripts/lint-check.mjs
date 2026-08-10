#!/usr/bin/env node
/** Minimal lint — verify schema JSON files parse and generated data exists */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
let errors = 0;

function lintJson(label, filePath) {
  try {
    JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (e) {
    console.error("Invalid JSON:", label, e.message);
    errors++;
  }
}

const specialtyDir = path.join(root, "checklists/schema/specialty");
for (const f of fs.readdirSync(specialtyDir)) {
  if (!f.endsWith(".json")) continue;
  lintJson("specialty/" + f, path.join(specialtyDir, f));
}

for (const name of ["daily.json", "weekly.json", "master.json"]) {
  const p = path.join(root, "checklists/schema", name);
  if (fs.existsSync(p)) lintJson(name, p);
  else {
    console.error("Missing schema:", name);
    errors++;
  }
}

const generated = [
  "tablet/daily-checklist-data.js",
  "tablet/weekly-checklist-data.js",
  "tablet/master-checklist-data.js",
  "tablet/vendor/pdf-lib.min.js",
  "tablet/checklist-pdf.js",
];
for (const rel of generated) {
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) {
    console.error("Missing build artifact:", rel);
    errors++;
  }
}

if (errors) process.exit(1);
console.log("Schema lint OK");
