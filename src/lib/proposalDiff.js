const MAX_MATRIX_CELLS = 250_000;
const MAX_DIFF_LINES = 1_000;
const MAX_VISIBLE_ROWS = 180;

function compactRows(rows) {
  const compacted = [];
  for (let index = 0; index < rows.length;) {
    if (rows[index].type !== "context") {
      compacted.push(rows[index]);
      index += 1;
      continue;
    }
    let end = index + 1;
    while (end < rows.length && rows[end].type === "context") end += 1;
    const run = rows.slice(index, end);
    if (run.length > 8) {
      compacted.push(...run.slice(0, 3));
      compacted.push({ type: "omitted", text: (run.length - 6) + " ta o‘zgarmagan satr yashirildi" });
      compacted.push(...run.slice(-3));
    } else {
      compacted.push(...run);
    }
    index = end;
  }
  if (compacted.length <= MAX_VISIBLE_ROWS) return compacted;
  const half = Math.floor((MAX_VISIBLE_ROWS - 1) / 2);
  const hidden = compacted.length - half * 2;
  return [
    ...compacted.slice(0, half),
    { type: "omitted", text: hidden + " ta qo‘shimcha diff satri qisqartirildi" },
    ...compacted.slice(-half)
  ];
}

export function buildProposalDiff(before = "", after = "") {
  const oldText = String(before ?? "");
  const newText = String(after ?? "");
  if (oldText === newText) {
    return { rows: [], additions: 0, deletions: 0, approximate: false };
  }

  const oldLines = oldText ? oldText.split("\n") : [];
  const newLines = newText ? newText.split("\n") : [];
  const oldCount = oldLines.length;
  const newCount = newLines.length;
  const canUseLcs = oldCount + newCount <= MAX_DIFF_LINES && oldCount * newCount <= MAX_MATRIX_CELLS;

  if (canUseLcs) {
    const width = newCount + 1;
    const matrix = new Uint32Array((oldCount + 1) * width);
    for (let oldIndex = oldCount - 1; oldIndex >= 0; oldIndex -= 1) {
      for (let newIndex = newCount - 1; newIndex >= 0; newIndex -= 1) {
        const cell = oldIndex * width + newIndex;
        matrix[cell] = oldLines[oldIndex] === newLines[newIndex]
          ? 1 + matrix[(oldIndex + 1) * width + newIndex + 1]
          : Math.max(matrix[(oldIndex + 1) * width + newIndex], matrix[oldIndex * width + newIndex + 1]);
      }
    }

    const rows = [];
    let additions = 0;
    let deletions = 0;
    let oldIndex = 0;
    let newIndex = 0;
    while (oldIndex < oldCount || newIndex < newCount) {
      if (oldIndex < oldCount && newIndex < newCount && oldLines[oldIndex] === newLines[newIndex]) {
        rows.push({ type: "context", oldLine: oldIndex + 1, newLine: newIndex + 1, text: oldLines[oldIndex] });
        oldIndex += 1;
        newIndex += 1;
      } else if (newIndex < newCount && (
        oldIndex >= oldCount ||
        matrix[oldIndex * width + newIndex + 1] > matrix[(oldIndex + 1) * width + newIndex]
      )) {
        rows.push({ type: "add", oldLine: null, newLine: newIndex + 1, text: newLines[newIndex] });
        additions += 1;
        newIndex += 1;
      } else if (oldIndex < oldCount) {
        rows.push({ type: "remove", oldLine: oldIndex + 1, newLine: null, text: oldLines[oldIndex] });
        deletions += 1;
        oldIndex += 1;
      }
    }

    return {
      rows: compactRows(rows),
      additions,
      deletions,
      approximate: false
    };
  }

  let prefix = 0;
  while (prefix < oldCount && prefix < newCount && oldLines[prefix] === newLines[prefix]) prefix += 1;
  let suffix = 0;
  while (
    suffix < oldCount - prefix &&
    suffix < newCount - prefix &&
    oldLines[oldCount - suffix - 1] === newLines[newCount - suffix - 1]
  ) suffix += 1;

  const removed = oldLines.slice(prefix, oldCount - suffix);
  const added = newLines.slice(prefix, newCount - suffix);
  const rows = [];
  const prefixContext = Math.min(3, prefix);
  for (let index = prefix - prefixContext; index < prefix; index += 1) {
    rows.push({ type: "context", oldLine: index + 1, newLine: index + 1, text: oldLines[index] });
  }
  if (removed.length) {
    rows.push(...removed.slice(0, 60).map((line, index) => ({
      type: "remove",
      oldLine: prefix + index + 1,
      newLine: null,
      text: line
    })));
  }
  if (added.length) {
    rows.push(...added.slice(0, 60).map((line, index) => ({
      type: "add",
      oldLine: null,
      newLine: prefix + index + 1,
      text: line
    })));
  }
  const hiddenChanges = Math.max(0, removed.length - 60) + Math.max(0, added.length - 60);
  if (hiddenChanges) rows.push({ type: "omitted", text: hiddenChanges + " ta o‘zgarish satri yashirildi" });
  const suffixContext = Math.min(3, suffix);
  for (let index = suffixContext; index > 0; index -= 1) {
    rows.push({
      type: "context",
      oldLine: oldCount - index + 1,
      newLine: newCount - index + 1,
      text: oldLines[oldCount - index]
    });
  }

  return {
    rows,
    additions: added.length,
    deletions: removed.length,
    approximate: true
  };
}
