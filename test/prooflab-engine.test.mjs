import assert from "node:assert/strict";
import test from "node:test";
import {
  analyseExperiment,
  parseObservationSeries,
  proofLabLimits
} from "../src/lib/prooflab-engine.js";

test("parses comma, semicolon and newline separated observations", () => {
  assert.deepEqual(parseObservationSeries("1, 2.5; 3\n4"), [1, 2.5, 3, 4]);
});

test("rejects too few, invalid and excessive observations", () => {
  assert.throws(() => parseObservationSeries("4"), /kamida 2/);
  assert.throws(() => parseObservationSeries("2.1, nope"), /son emas/);
  const tooMany = Array.from({ length: proofLabLimits.maxObservationsPerGroup + 1 }, (_, index) => index + 1).join(",");
  assert.throws(() => parseObservationSeries(tooMany), /ko‘pi bilan/);
});

test("summarizes two groups and identifies a lower-is-better improvement", () => {
  const result = analyseExperiment([10, 12, 11, 9], [7, 8, 7, 8], "lower");
  assert.equal(result.groupA.count, 4);
  assert.equal(result.groupA.mean, 10.5);
  assert.equal(result.groupB.mean, 7.5);
  assert.equal(result.difference, -3);
  assert.equal(result.directionAligned, true);
  assert.equal(result.improvementPercent, (3 / 10.5) * 100);
  assert.equal(result.randomization.tail, "two-sided");
  assert.ok(result.confidenceInterval.lower <= result.confidenceInterval.upper);
  assert.ok(result.randomization.pValue >= 0 && result.randomization.pValue <= 1);
});

test("exact permutation test is deterministic and reports all possible assignments", () => {
  const a = [1, 2, 3];
  const b = [4, 5, 6];
  const first = analyseExperiment(a, b, "higher");
  const second = analyseExperiment(a, b, "higher");
  assert.equal(first.randomization.method, "exact");
  assert.equal(first.randomization.permutations, 20);
  assert.equal(first.randomization.pValue, second.randomization.pValue);
  assert.equal(first.directionAligned, true);
});

test("uses seeded Monte Carlo permutations when the exact space is too large", () => {
  const a = Array.from({ length: 10 }, (_, index) => index + 1);
  const b = Array.from({ length: 10 }, (_, index) => index + 4);
  const first = analyseExperiment(a, b, "higher");
  const second = analyseExperiment(a, b, "higher");
  assert.equal(first.randomization.method, "monte-carlo");
  assert.equal(first.randomization.permutations, proofLabLimits.monteCarloRuns);
  assert.equal(first.randomization.pValue, second.randomization.pValue);
});

test("constant equal groups produce no difference and a p-value of one", () => {
  const result = analyseExperiment([5, 5, 5], [5, 5, 5], "lower");
  assert.equal(result.difference, 0);
  assert.equal(result.randomization.pValue, 1);
  assert.equal(result.cohensD, null);
  assert.equal(result.directionAligned, false);
});

test("rejects non-finite values and invalid direction", () => {
  assert.throws(() => analyseExperiment([1, Infinity], [2, 3]), /chekli son/);
  assert.throws(() => analyseExperiment([1, 2], [2, 3], "sideways"), /yo‘nalishi/);
});
