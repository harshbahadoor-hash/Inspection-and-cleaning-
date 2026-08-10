#!/usr/bin/env node
/** Copy pdf-lib browser bundle into tablet/vendor for offline PWA use */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const src = path.join(root, "node_modules/pdf-lib/dist/pdf-lib.min.js");
const dest = path.join(root, "tablet/vendor/pdf-lib.min.js");

if (!fs.existsSync(src)) {
  if (fs.existsSync(dest)) {
    console.log("pdf-lib vendor already present — skip copy (run npm install to refresh)");
    process.exit(0);
  }
  console.error("Missing pdf-lib — run npm install && npm run build:vendor");
  process.exit(1);
}

fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.copyFileSync(src, dest);
console.log("Vendored pdf-lib →", dest);
