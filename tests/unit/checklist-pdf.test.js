import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { buildChecklistPdfPayload, countPayloadItems, countPayloadPhotos } from "../../tablet/src/export/checklist-pdf-payload.js";
import { collectPhotoIdsFromPayload, dataUrlToUint8, dataUrlMime, embedPhotoInPdf } from "../../tablet/src/export/photo-resolver.js";
import { valueLabel, isBadValue, checklistPdfFilename } from "../../tablet/src/export/pdf-labels.js";
import { buildChecklistPrintHtml } from "../../tablet/src/export/checklist-print.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "../..");
const dailySchema = JSON.parse(fs.readFileSync(path.join(root, "checklists/schema/daily.json"), "utf8"));
const weeklySchema = JSON.parse(fs.readFileSync(path.join(root, "checklists/schema/weekly.json"), "utf8"));
const masterSchema = JSON.parse(fs.readFileSync(path.join(root, "checklists/schema/master.json"), "utf8"));
const receivingAudit = JSON.parse(
  fs.readFileSync(path.join(root, "checklists/schema/specialty/receiving.json"), "utf8")
);

const tinyJpeg =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwAA//2Q==";

function sampleDb() {
  return {
    settings: { storeName: "Test Store", storeId: "test_1", organizationId: "org1" },
    daily: {
      "2026-08-10": {
        date: "2026-08-10",
        staffName: "Alice",
        shift: "opening",
        progress: 50,
        alertNotes: "",
        items: {
          o1: { value: "done", note: "" },
          a1: { value: "yes", note: "droppings under shelf" },
        },
        photoIds: { a1: ["ph1"] },
        food: [{ product: "Rice 5kg", dateOk: "no", packOk: "yes", action: "Quarantine" }],
      },
    },
    weekly: {
      "2026-08-10": {
        date: "2026-08-10",
        inspector: "Bob",
        items: { s1: { value: "critical", note: "blocked exit" } },
        photoIds: { s1: ["ph2"] },
        scores: { safety: 2 },
        total: 12,
        basket: "no",
        buyFood: "yes",
      },
    },
    master: {
      "2026-08-10_1": {
        key: "2026-08-10_1",
        inspector: "Owner",
        items: { safety_0: { value: "pass", note: "" } },
        photoIds: {},
        total: 40,
        buyFood: "yes",
        firstImpression: "Clean entrance",
      },
    },
    specialty: {
      receiving: {
        "2026-08-10_1": {
          inspector: "Staff",
          sessionNote: "Morning delivery",
          items: { arrive_0: { value: "pass", note: "" } },
          photoIds: { arrive_0: ["ph3"] },
          total: 25,
          summary: "OK",
        },
      },
    },
  };
}

const schemas = {
  daily: dailySchema,
  weekly: weeklySchema,
  master: masterSchema,
  getAudit: (id) => (id === "receiving" ? receivingAudit : null),
};

describe("pdf-labels", () => {
  it("valueLabel maps status modes", () => {
    assert.equal(valueLabel("done", "done"), "PASS");
    assert.equal(valueLabel("yes", "yesno", true), "FAIL");
    assert.equal(valueLabel("critical", "status"), "CRITICAL");
  });

  it("isBadValue detects failures", () => {
    assert.equal(isBadValue("issue", "done"), true);
    assert.equal(isBadValue("yes", "yesno", true), true);
    assert.equal(isBadValue("done", "done"), false);
  });

  it("checklistPdfFilename sanitizes slug", () => {
    assert.match(checklistPdfFilename("My Store!", "daily", "2026-08-10"), /^My_Store_daily_2026-08-10_CHECKLIST\.pdf$/);
  });
});

describe("checklist-pdf-payload", () => {
  it("builds daily payload with food and alerts", () => {
    const p = buildChecklistPdfPayload({
      kind: "daily",
      sessionKey: "2026-08-10",
      db: sampleDb(),
      schemas,
    });
    assert.equal(p.kind, "daily");
    assert.equal(p.meta.staffName, "Alice");
    assert.ok(p.sections.some((s) => s.id === "food"));
    const alertSec = p.sections.find((s) => s.id === "alerts");
    const a1 = alertSec.items.find((i) => i.id === "a1");
    assert.equal(a1.bad, true);
    assert.equal(a1.photoIds[0], "ph1");
    assert.ok(countPayloadItems(p) > 10);
  });

  it("onlyBadItems filters pass rows", () => {
    const p = buildChecklistPdfPayload({
      kind: "weekly",
      sessionKey: "2026-08-10",
      db: sampleDb(),
      schemas,
      opts: { onlyBadItems: true },
    });
    const items = p.sections.flatMap((s) => s.items);
    assert.equal(items.length, 1);
    assert.equal(items[0].id, "s1");
  });

  it("builds master and specialty payloads", () => {
    const m = buildChecklistPdfPayload({
      kind: "master",
      sessionKey: "2026-08-10_1",
      db: sampleDb(),
      schemas,
    });
    assert.equal(m.meta.total, 40);
    assert.ok(m.footer.length >= 2);

    const s = buildChecklistPdfPayload({
      kind: "specialty",
      auditId: "receiving",
      sessionKey: "2026-08-10_1",
      db: sampleDb(),
      schemas,
    });
    assert.equal(s.meta.inspector, "Staff");
    assert.ok(s.sections.length >= 1);
  });

  it("throws when session missing", () => {
    assert.throws(
      () =>
        buildChecklistPdfPayload({
          kind: "daily",
          sessionKey: "1999-01-01",
          db: sampleDb(),
          schemas,
        }),
      /No daily checklist/
    );
  });
});

describe("photo-resolver", () => {
  it("collectPhotoIdsFromPayload dedupes and caps", () => {
    const payload = {
      sections: [
        { title: "A", items: [{ id: "x", text: "t", photoIds: ["p1", "p2"] }] },
        { title: "B", items: [{ id: "y", text: "t2", photoIds: ["p1"] }] },
      ],
    };
    const ids = collectPhotoIdsFromPayload(payload, 10);
    assert.equal(ids.length, 2);
    assert.equal(ids[0].id, "p1");
  });

  it("dataUrlToUint8 decodes jpeg stub", () => {
    const bytes = dataUrlToUint8(tinyJpeg);
    assert.ok(bytes.length > 20);
    assert.equal(bytes[0], 0xff);
    assert.equal(bytes[1], 0xd8);
  });

  it("dataUrlMime detects png vs jpeg", () => {
    assert.equal(dataUrlMime("data:image/png;base64,abc"), "image/png");
    assert.equal(dataUrlMime(tinyJpeg), "image/jpeg");
  });

  it("embedPhotoInPdf picks embedPng or embedJpg", async () => {
    const calls = [];
    const pdfDoc = {
      embedJpg: async () => {
        calls.push("jpg");
        return "J";
      },
      embedPng: async () => {
        calls.push("png");
        return "P";
      },
    };
    await embedPhotoInPdf(pdfDoc, tinyJpeg);
    assert.deepEqual(calls, ["jpg"]);
    await embedPhotoInPdf(pdfDoc, "data:image/png;base64,abc");
    assert.deepEqual(calls, ["jpg", "png"]);
  });
});

describe("checklist-print", () => {
  it("buildChecklistPrintHtml escapes user content", () => {
    const payload = buildChecklistPdfPayload({
      kind: "daily",
      sessionKey: "2026-08-10",
      db: sampleDb(),
      schemas,
    });
    payload.sections[0].items[0].note = "<script>alert(1)</script>";
    const html = buildChecklistPrintHtml(payload, []);
    assert.ok(!html.includes("<script>alert"));
    assert.ok(html.includes("&lt;script&gt;"));
  });
});

describe("schema parity", () => {
  it("weekly schema item count matches generated data", () => {
    const n = weeklySchema.sections.reduce((a, s) => a + s.items.length, 0);
    assert.equal(n, 82);
  });

  it("master schema item count is 75", () => {
    const n = masterSchema.sections.reduce((a, s) => a + s.items.length, 0);
    assert.equal(n, 75);
  });
});

describe("checklist-pdf-payload photos", () => {
  it("countPayloadPhotos sums photo ids", () => {
    const p = buildChecklistPdfPayload({
      kind: "daily",
      sessionKey: "2026-08-10",
      db: sampleDb(),
      schemas,
    });
    assert.equal(countPayloadPhotos(p), 1);
  });
});
