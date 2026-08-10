#!/usr/bin/env node
/** Inject content-hash into tablet/sw.js CACHE name from core asset fingerprints */
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const swPath = path.join(root, "tablet/sw.js");

const hashInputs = [
  "tablet/app.js",
  "tablet/sw.js",
  "tablet/checklist-pdf.js",
  "tablet/vendor/pdf-lib.min.js",
].map((rel) => path.join(root, rel)).filter((p) => fs.existsSync(p));

const hash = crypto
  .createHash("sha256")
  .update(hashInputs.map((p) => fs.readFileSync(p)).join("|"))
  .digest("hex")
  .slice(0, 8);

let sw = fs.readFileSync(swPath, "utf8");
sw = sw.replace(/const CACHE = "store-inspect-tablet-v[^"]+";/, `const CACHE = "store-inspect-tablet-v8-${hash}";`);
sw = sw.replace(/const STATIC_CACHE = "store-inspect-static-v[^"]+";/, `const STATIC_CACHE = "store-inspect-static-v8-${hash}";`);
fs.writeFileSync(swPath, sw);
console.log("SW cache version:", hash, "(" + hashInputs.length + " assets)");
