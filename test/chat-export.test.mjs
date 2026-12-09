import assert from "node:assert/strict";
import test from "node:test";
import {
  buildConversationFilename,
  buildConversationMarkdown
} from "../src/lib/conversationExport.js";

test("conversation export includes title, participants and message count", () => {
  const markdown = buildConversationMarkdown({
    title: "TALQERIN reja",
    exportedAt: "2026-12-09T08:00:00.000Z",
    messages: [
      { role: "user", content: "Birinchi savol", created_at: "2026-12-09T07:00:00.000Z" },
      { role: "assistant", content: "Javob matni", created_at: "2026-12-09T07:01:00.000Z" }
    ]
  });

  assert.match(markdown, /^# TALQERIN reja/m);
  assert.match(markdown, /TALQERIN — shaxsiy suhbat eksporti/);
  assert.match(markdown, /## Foydalanuvchi/);
  assert.match(markdown, /## TALQERIN AI/);
  assert.match(markdown, /Birinchi savol/);
  assert.match(markdown, /Javob matni/);
  assert.match(markdown, /Xabarlar soni: 2/);
});

test("conversation export preserves multiline Uzbek message content", () => {
  const source = "Assalomu alaykum!\n\nIkkinchi qator — o‘quv reja.";
  const markdown = buildConversationMarkdown({
    title: "O‘quv reja",
    exportedAt: new Date("2026-12-09T08:00:00.000Z"),
    messages: [{ role: "user", content: source }]
  });

  assert.ok(markdown.includes(source));
  assert.match(markdown, /# O‘quv reja/);
});

test("export filenames are safe and deterministic for a supplied date", () => {
  const filename = buildConversationFilename("O‘quv reja / 2026", "2026-12-09T08:00:00.000Z");
  assert.equal(filename, "talqerin-suhbat-oquv-reja-2026-2026-12-09.md");
  assert.match(filename, /^[a-z0-9-]+\.md$/);
});

test("missing message arrays are rejected", () => {
  assert.throws(() => buildConversationMarkdown({ title: "Bo‘sh" }), TypeError);
});
