const MESSAGE_COLUMNS = "id, role, content, model, created_at";

function assertQueryIdentity(ownerId, conversationId) {
  if (typeof ownerId !== "string" || !ownerId.trim()) {
    throw new TypeError("ownerId bo‘sh bo‘lmasligi kerak.");
  }
  if (typeof conversationId !== "string" || !conversationId.trim()) {
    throw new TypeError("conversationId bo‘sh bo‘lmasligi kerak.");
  }
}

function assertClient(client) {
  if (!client || typeof client.from !== "function") {
    throw new TypeError("Supabase client talab qilinadi.");
  }
}

export async function fetchLatestConversationMessages(
  client,
  { ownerId, conversationId, limit = 120 } = {}
) {
  assertClient(client);
  assertQueryIdentity(ownerId, conversationId);
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
    throw new RangeError("limit 1 dan 1000 gacha bo‘lishi kerak.");
  }

  const { data, error } = await client
    .from("talqerin_ai_messages")
    .select(MESSAGE_COLUMNS)
    .eq("owner_id", ownerId)
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return Array.isArray(data) ? [...data].reverse() : [];
}

export async function fetchAllConversationMessages(
  client,
  {
    ownerId,
    conversationId,
    pageSize = 500,
    maxMessages = 10000
  } = {}
) {
  assertClient(client);
  assertQueryIdentity(ownerId, conversationId);
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 1000) {
    throw new RangeError("pageSize 1 dan 1000 gacha bo‘lishi kerak.");
  }
  if (!Number.isInteger(maxMessages) || maxMessages < pageSize) {
    throw new RangeError("maxMessages pageSize dan katta yoki teng bo‘lishi kerak.");
  }

  const messages = [];
  for (let offset = 0; offset <= maxMessages; offset += pageSize) {
    const { data, error } = await client
      .from("talqerin_ai_messages")
      .select(MESSAGE_COLUMNS)
      .eq("owner_id", ownerId)
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) throw error;
    if (!Array.isArray(data)) {
      throw new TypeError("Supabase xabarlar ro‘yxatini qaytarmadi.");
    }
    if (messages.length + data.length > maxMessages) {
      const limitError = new RangeError("Eksport limiti 10 000 ta xabar.");
      limitError.code = "TALQERIN_EXPORT_LIMIT";
      throw limitError;
    }

    messages.push(...data);
    if (data.length < pageSize) break;
  }

  return messages;
}
