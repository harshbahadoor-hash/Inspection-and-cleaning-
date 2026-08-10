#!/usr/bin/env node
/** Minimal lint — verify schema JSON files parse */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaDir = path.join(__dirname, "..", "checklists/schema/specialty");
let errors = 0;

for (const f of fs.readdirSync(schemaDir)) {
  if (!f.endsWith(".json")) continue;
  try {
    JSON.parse(fs.readFileSync(path.join(schemaDir, f), "utf8"));
  } catch (e) {
    console.error("Invalid JSON:", f, e.message);
    errors++;
  }
}

if (errors) process.exit(1);
console.log("Schema lint OK");
