import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SOURCE_PREFIX, MIDDAY_IDS, SETTINGS_SECRET_KEYS } from "../../tablet/src/constants.js";
import { EventBus, DOMAIN_EVENTS } from "../../tablet/src/domain/event-bus.js";
import { createPestService } from "../../tablet/src/domain/pest-service.js";
import { exportStrategies, redactSecretsForExport } from "../../tablet/src/export/strategies.js";

describe("constants", () => {
  it("has 11 midday ids", () => {
    assert.equal(MIDDAY_IDS.length, 11);
  });

  it("pest source prefix", () => {
    assert.equal(SOURCE_PREFIX.pest, "pest:");
  });

  it("secret settings keys include pin hash", () => {
    assert.ok(SETTINGS_SECRET_KEYS.includes("managerPinHash"));
  });
});

describe("EventBus", () => {
  it("emits to subscribers", () => {
    const bus = new EventBus();
    let seen = null;
    bus.on(DOMAIN_EVENTS.ACTION_DONE, (p) => { seen = p; });
    bus.emit(DOMAIN_EVENTS.ACTION_DONE, { id: "x" });
    assert.deepEqual(seen, { id: "x" });
  });
});

describe("PestService", () => {
  const pest = createPestService();

  it("stable sighting source id", () => {
    assert.equal(pest.sightingSourceId("row1"), "pest:sighting:row1");
  });

  it("blocks clearance on mould", () => {
    assert.equal(pest.normalizeClearanceDecision("visible mould", "CLEARANCE"), "QUARANTINE");
  });
});

describe("exportStrategies", () => {
  it("json strategy", () => {
    const out = exportStrategies.json({ a: 1 });
    assert.equal(out.mime, "application/json");
    assert.deepEqual(JSON.parse(out.body), { a: 1 });
  });

  it("redactSecretsForExport strips pin and webhook secret", () => {
    const out = redactSecretsForExport({
      settings: { managerPinHash: "h" },
      webhookSubscriptions: [{ secret: "s" }],
    });
    assert.equal(out.settings.managerPinHash, undefined);
    assert.equal(out.webhookSubscriptions[0].secret, "[REDACTED]");
  });
});

describe("checklist schema artifacts", () => {
  it("generated weekly and master data files export globals", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const { fileURLToPath } = await import("url");
    const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
    const weeklyJs = fs.readFileSync(path.join(root, "tablet/weekly-checklist-data.js"), "utf8");
    const masterJs = fs.readFileSync(path.join(root, "tablet/master-checklist-data.js"), "utf8");
    assert.ok(weeklyJs.includes("StoreWeeklyChecklist"));
    assert.ok(masterJs.includes("StoreMasterChecklist"));
    assert.ok(fs.existsSync(path.join(root, "tablet/vendor/pdf-lib.min.js")));
  });
});
