import assert from "node:assert/strict";
import test from "node:test";
import {
  fetchAllConversationMessages,
  fetchLatestConversationMessages
} from "../src/lib/conversationHistory.js";

function mockSupabase(pages) {
  const calls = [];
  let pageIndex = 0;
  return {
    calls,
    from(table) {
      assert.equal(table, "talqerin_ai_messages");
      const query = {
        select(columns) {
          calls.push({ type: "select", columns });
          return query;
        },
        eq(column, value) {
          calls.push({ type: "eq", column, value });
          return query;
        },
        order(column, options) {
          calls.push({ type: "order", column, options });
          return query;
        },
        limit(value) {
          calls.push({ type: "limit", value });
          const page = pages[pageIndex++] ?? [];
          return Promise.resolve({ data: page, error: null });
        },
        range(from, to) {
          calls.push({ type: "range", from, to });
          const page = pages[pageIndex++] ?? [];
          return Promise.resolve({ data: page, error: null });
        }
      };
      return query;
    }
  };
}

test("latest conversation loader fetches newest rows and restores chronological order", async () => {
  const newest = [
    { id: "3", content: "Uchinchi", created_at: "2026-12-09T03:00:00Z" },
    { id: "2", content: "Ikkinchi", created_at: "2026-12-09T02:00:00Z" },
    { id: "1", content: "Birinchi", created_at: "2026-12-09T01:00:00Z" }
  ];
  const client = mockSupabase([newest]);
  const result = await fetchLatestConversationMessages(client, {
    ownerId: "user-1",
    conversationId: "conversation-1",
    limit: 3
  });

  assert.deepEqual(result.map((message) => message.id), ["1", "2", "3"]);
  assert.ok(client.calls.some((call) => call.type === "order" && call.column === "created_at" && call.options.ascending === false));
  assert.ok(client.calls.some((call) => call.type === "eq" && call.column === "owner_id" && call.value === "user-1"));
  assert.ok(client.calls.some((call) => call.type === "eq" && call.column === "conversation_id" && call.value === "conversation-1"));
});

test("complete conversation export loader reads every page in stable chronological order", async () => {
  const client = mockSupabase([
    [{ id: "1" }, { id: "2" }],
    [{ id: "3" }]
  ]);
  const result = await fetchAllConversationMessages(client, {
    ownerId: "user-1",
    conversationId: "conversation-1",
    pageSize: 2,
    maxMessages: 10
  });

  assert.deepEqual(result.map((message) => message.id), ["1", "2", "3"]);
  assert.deepEqual(
    client.calls.filter((call) => call.type === "range").map(({ from, to }) => [from, to]),
    [[0, 1], [2, 3]]
  );
  assert.ok(client.calls.some((call) => call.type === "order" && call.column === "created_at" && call.options.ascending === true));
});

test("export loader rejects an archive above its hard limit instead of truncating silently", async () => {
  const client = mockSupabase([
    [{ id: "1" }, { id: "2" }],
    [{ id: "3" }, { id: "4" }]
  ]);

  await assert.rejects(
    fetchAllConversationMessages(client, {
      ownerId: "user-1",
      conversationId: "conversation-1",
      pageSize: 2,
      maxMessages: 3
    }),
    (error) => error.code === "TALQERIN_EXPORT_LIMIT"
  );
});

test("loaders reject missing ownership identifiers", async () => {
  const client = mockSupabase([]);
  await assert.rejects(
    fetchLatestConversationMessages(client, { ownerId: "", conversationId: "conversation-1" }),
    TypeError
  );
  await assert.rejects(
    fetchAllConversationMessages(client, { ownerId: "user-1", conversationId: "" }),
    TypeError
  );
});
