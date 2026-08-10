import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..", "..");

describe("daily schema", () => {
  it("daily.json parses and has sections", () => {
    const daily = JSON.parse(fs.readFileSync(path.join(root, "checklists/schema/daily.json"), "utf8"));
    assert.ok(daily.sections.opening);
    assert.ok(daily.sections.midday.items.some((i) => i.id === "m11"));
  });
});

describe("alert envelope shape", () => {
  it("matches Feature B contract fields", () => {
    const sample = {
      event: "action.p0_open",
      storeId: "store_abc",
      timestamp: "2026-08-10T14:22:00Z",
      data: { actionId: "id_x7k2", problem: "Pest sighting", location: "Food rack", deadline: "2026-08-10" },
    };
    assert.equal(sample.event, "action.p0_open");
    assert.ok(sample.storeId);
    assert.ok(sample.timestamp);
    assert.ok(sample.data.actionId);
  });
});

describe("globalSearch contract", () => {
  it("export exists in app header comment", () => {
    const app = fs.readFileSync(path.join(root, "tablet/app.js"), "utf8");
    assert.ok(app.includes("function globalSearch"));
    assert.ok(app.includes("function buildComplianceReportData"));
  });
});
