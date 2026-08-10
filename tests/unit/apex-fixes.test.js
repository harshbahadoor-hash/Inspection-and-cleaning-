import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { redactSecretsForExport } from "../../tablet/src/export/strategies.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..", "..");

describe("deploy-pages.yml", () => {
  it("is valid YAML with paths under push", () => {
    const raw = fs.readFileSync(path.join(root, ".github/workflows/deploy-pages.yml"), "utf8");
    assert.ok(raw.includes('paths:'));
    assert.ok(raw.includes('- "tablet/**"'));
    assert.ok(!raw.match(/\n  - "checklists\/schema\/\*\*"\n  - "scripts/));
    const lines = raw.split("\n");
    const pathsIdx = lines.findIndex((l) => l.trim() === "paths:");
    assert.ok(pathsIdx >= 0);
    const nextPath = lines.slice(pathsIdx + 1).find((l) => l.trim().startsWith("- "));
    assert.ok(nextPath.startsWith("      - "), "path entries must be indented under paths:");
  });
});

describe("sanitize / export redaction", () => {
  it("redacts webhook subscription secrets", () => {
    const out = redactSecretsForExport({
      settings: { managerPinHash: "x", managerPinSalt: "y" },
      webhookSubscriptions: [{ id: "w1", url: "https://x", secret: "top-secret" }],
    });
    assert.equal(out.settings.managerPinHash, undefined);
    assert.equal(out.webhookSubscriptions[0].secret, "[REDACTED]");
  });
});

describe("app.js alert throttle patterns", () => {
  it("reminderStatus does not emit DAILY_INCOMPLETE", () => {
    const app = fs.readFileSync(path.join(root, "tablet/app.js"), "utf8");
    const fn = app.slice(app.indexOf("function reminderStatus"), app.indexOf("function maybeEmitDailyIncomplete"));
    assert.ok(!fn.includes("EventBus.emit"), "reminderStatus must be side-effect free");
  });

  it("maybeEmitDailyIncomplete uses sessionStorage throttle", () => {
    const app = fs.readFileSync(path.join(root, "tablet/app.js"), "utf8");
    assert.ok(app.includes("dailyIncompleteAlert:"));
    assert.ok(app.includes("function maybeEmitDailyIncomplete"));
  });
});

describe("alerts.js webhook delivery", () => {
  it("uses CORS fetch and response.ok check", () => {
    const src = fs.readFileSync(path.join(root, "tablet/alerts.js"), "utf8");
    assert.ok(!src.includes("no-cors"), "must not use opaque no-cors mode");
    assert.ok(src.includes("return res.ok"));
  });

  it("tracks per-subscriber deliveredTo acks", () => {
    const src = fs.readFileSync(path.join(root, "tablet/alerts.js"), "utf8");
    assert.ok(src.includes("deliveredTo"));
    assert.ok(src.includes("pendingSubs"));
  });

  it("validates webhook URLs as HTTPS", () => {
    const src = fs.readFileSync(path.join(root, "tablet/alerts.js"), "utf8");
    assert.ok(src.includes("function validateWebhookUrl"));
    assert.ok(src.includes('u.protocol === "https:"'));
  });

  it("skips action.created for P0/P1 severity", () => {
    const src = fs.readFileSync(path.join(root, "tablet/alerts.js"), "utf8");
    assert.ok(src.includes('a.severity === "P0" || a.severity === "P1"'));
  });
});

describe("app.js P0 transition gate", () => {
  it("uses actionShouldEmitP0Open in upsertAction", () => {
    const app = fs.readFileSync(path.join(root, "tablet/app.js"), "utf8");
    assert.ok(app.includes("if (actionShouldEmitP0Open(prev, item))"));
  });

  it("ensureEntryAgeActions is exported and throttled", () => {
    const app = fs.readFileSync(path.join(root, "tablet/app.js"), "utf8");
    assert.ok(app.includes("function ensureEntryAgeActions"));
    assert.ok(app.includes("entryAgeActions:"));
  });

  it("import skips alert outbox unless mergeAlertQueue", () => {
    const app = fs.readFileSync(path.join(root, "tablet/app.js"), "utf8");
    assert.ok(app.includes("opts.mergeAlertQueue === true"));
  });
});

describe("alerts flush mutex", () => {
  it("guards concurrent flushOutbox", () => {
    const src = fs.readFileSync(path.join(root, "tablet/alerts.js"), "utf8");
    assert.ok(src.includes("_flushPromise"));
  });
});

describe("import validation", () => {
  it("validateImportPayload exists in app.js", () => {
    const app = fs.readFileSync(path.join(root, "tablet/app.js"), "utf8");
    assert.ok(app.includes("function validateImportPayload"));
    assert.ok(app.includes("IMPORT_MAX_DEPTH"));
  });
});

describe("CSP injection", () => {
  it("connect-src allows https for webhooks", () => {
    const script = fs.readFileSync(path.join(root, "scripts/inject-csp.mjs"), "utf8");
    assert.ok(script.includes("connect-src 'self' https:"));
  });
});
