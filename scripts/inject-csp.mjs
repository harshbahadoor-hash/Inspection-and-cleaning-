#!/usr/bin/env node
/**
 * Inject or update Content-Security-Policy meta on all tablet HTML pages.
 * connect-src includes https: for outbound webhook POSTs (Feature B).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tabletDir = path.join(__dirname, "..", "tablet");

const CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self' https:; worker-src 'self'; manifest-src 'self';";

const metaTag = `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`;
const cspRe = /<meta\s+http-equiv="Content-Security-Policy"[^>]*>/i;

let updated = 0;
for (const name of fs.readdirSync(tabletDir)) {
  if (!name.endsWith(".html")) continue;
  const file = path.join(tabletDir, name);
  let html = fs.readFileSync(file, "utf8");
  if (cspRe.test(html)) {
    const next = html.replace(cspRe, metaTag);
    if (next !== html) {
      fs.writeFileSync(file, next);
      updated++;
      console.log("updated CSP:", name);
    }
  } else {
    const insertAfter = html.match(/<meta\s+name="viewport"[^>]*>/i);
    if (insertAfter) {
      html = html.replace(insertAfter[0], insertAfter[0] + "\n  " + metaTag);
    } else {
      html = html.replace(/<meta charset="UTF-8"\s*\/?>/i, (m) => m + "\n  " + metaTag);
    }
    fs.writeFileSync(file, html);
    updated++;
    console.log("injected CSP:", name);
  }
}
console.log("CSP inject complete:", updated, "file(s)");
