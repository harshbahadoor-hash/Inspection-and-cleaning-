import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { actionShouldEmitP0Open } from "../../tablet/src/domain/action-p0-gate.js";

describe("actionShouldEmitP0Open", () => {
  it("emits on new open P0", () => {
    assert.equal(actionShouldEmitP0Open(null, { status: "open", severity: "P0" }), true);
  });

  it("does not emit on P0 note update", () => {
    const prev = { status: "open", severity: "P0" };
    assert.equal(actionShouldEmitP0Open(prev, { status: "open", severity: "P0" }), false);
  });

  it("emits on severity escalation P2 to P1", () => {
    const prev = { status: "open", severity: "P2" };
    assert.equal(actionShouldEmitP0Open(prev, { status: "open", severity: "P1" }), true);
  });

  it("emits on severity escalation P1 to P0", () => {
    const prev = { status: "open", severity: "P1" };
    assert.equal(actionShouldEmitP0Open(prev, { status: "open", severity: "P0" }), true);
  });

  it("does not emit on P1 to P1 note update", () => {
    const prev = { status: "open", severity: "P1" };
    assert.equal(actionShouldEmitP0Open(prev, { status: "open", severity: "P1" }), false);
  });

  it("emits when reopened from done", () => {
    const prev = { status: "done", severity: "P0" };
    assert.equal(actionShouldEmitP0Open(prev, { status: "open", severity: "P0" }), true);
  });

  it("does not emit when marked done", () => {
    const prev = { status: "open", severity: "P0" };
    assert.equal(actionShouldEmitP0Open(prev, { status: "done", severity: "P0" }), false);
  });

  it("does not emit for P2 update", () => {
    const prev = { status: "open", severity: "P2" };
    assert.equal(actionShouldEmitP0Open(prev, { status: "open", severity: "P2" }), false);
  });
});

describe("app.js mirrors action-p0-gate", () => {
  it("includes P1 to P0 escalation branch", async () => {
    const fs = await import("fs/promises");
    const src = await fs.readFile(new URL("../../tablet/app.js", import.meta.url), "utf8");
    assert.ok(src.includes("SYNC_WITH tablet/src/domain/action-p0-gate.js"));
    assert.ok(src.includes('prev.severity !== item.severity && item.severity === "P0"'));
  });
});
