import assert from "node:assert/strict";
import test from "node:test";
import { buildProposalDiff } from "../src/lib/proposalDiff.js";

test("proposal diff reports replacements and inserted lines", () => {
  const diff = buildProposalDiff(
    "<h1>Old title</h1>\n<p>Keep this</p>\n<footer>Old</footer>",
    "<h1>New title</h1>\n<p>Keep this</p>\n<footer>New</footer>\n<p>Added</p>"
  );

  assert.equal(diff.additions, 3);
  assert.equal(diff.deletions, 2);
  assert.equal(diff.approximate, false);
  assert.ok(diff.rows.some((row) => row.type === "context" && row.text === "<p>Keep this</p>"));
  assert.ok(diff.rows.some((row) => row.type === "add" && row.text === "<p>Added</p>"));
});

test("proposal diff treats an empty original as a new file", () => {
  const diff = buildProposalDiff("", "first line\nsecond line");
  assert.equal(diff.additions, 2);
  assert.equal(diff.deletions, 0);
  assert.ok(diff.rows.every((row) => row.type === "add"));
});

test("proposal diff returns an empty result for identical files", () => {
  const diff = buildProposalDiff("same\ncontent", "same\ncontent");
  assert.deepEqual(diff, { rows: [], additions: 0, deletions: 0, approximate: false });
});

test("large files use a bounded diff while retaining change counts", () => {
  const before = Array.from({ length: 1_500 }, (_, index) => "line-" + index).join("\n");
  const after = before.replace("line-1499", "line-1499-updated");
  const diff = buildProposalDiff(before, after);

  assert.equal(diff.approximate, true);
  assert.equal(diff.additions, 1);
  assert.equal(diff.deletions, 1);
  assert.ok(diff.rows.some((row) => row.type === "add" && row.text === "line-1499-updated"));
  assert.ok(diff.rows.length <= 123);
});
