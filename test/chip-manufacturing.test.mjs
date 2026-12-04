import assert from "node:assert/strict";
import test from "node:test";
import {
  chipManufacturingDisclaimer,
  chipManufacturingStages,
  chipGlossary
} from "../src/data/chipManufacturing.js";

test("chip manufacturing walkthrough contains twelve ordered, named stages", () => {
  assert.equal(chipManufacturingStages.length, 12);
  assert.deepEqual(chipManufacturingStages.map((stage) => stage.number), [
    "01", "02", "03", "04", "05", "06",
    "07", "08", "09", "10", "11", "12"
  ]);
  assert.equal(new Set(chipManufacturingStages.map((stage) => stage.id)).size, 12);
  for (const stage of chipManufacturingStages) {
    assert.ok(stage.title.trim().length > 5, "Stage title required");
    assert.ok(stage.phase.trim().length > 2, "Stage phase required for " + stage.id);
    assert.ok(stage.summary.trim().length > 30, "Stage summary required for " + stage.id);
    assert.ok(stage.whatHappens.trim().length > 70, "Technical explanation required for " + stage.id);
    assert.ok(stage.whyItMatters.trim().length > 50, "Reason required for " + stage.id);
    assert.ok(stage.output.trim().length > 20, "Output required for " + stage.id);
    assert.ok(stage.detail.trim().length > 30, "Engineering note required for " + stage.id);
  }
});

test("walkthrough explains the main semiconductor fabrication concepts", () => {
  const allText = chipManufacturingStages.map((stage) =>
    [stage.title, stage.summary, stage.whatHappens, stage.whyItMatters, stage.output, stage.detail].join(" ")
  ).join(" ").toLocaleLowerCase("uz");
  for (const term of [
    "eda", "reticle", "fotorezist", "litografiya",
    "euv", "duv", "ion implantatsiyasi", "cmp",
    "beol", "wafer probing", "yield", "qadoqlash"
  ]) {
    assert.ok(allText.includes(term), "Technical concept missing: " + term);
  }
  assert.match(chipManufacturingDisclaimer, /12 yirik bosqich/);
  assert.match(chipManufacturingDisclaimer, /yuzlab operatsiyalar/);
});

test("technical glossary defines the core wafer, lithography and interconnect terms", () => {
  assert.ok(chipGlossary.length >= 6);
  assert.equal(new Set(chipGlossary.map((entry) => entry.term)).size, chipGlossary.length);
  for (const entry of chipGlossary) {
    assert.ok(entry.term.trim().length > 1);
    assert.ok(entry.meaning.trim().length > 24);
  }
});
