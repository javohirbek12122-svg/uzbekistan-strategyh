function formatTimestamp(value) {
  if (!value) return "Sana ko‘rsatilmagan";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "Sana ko‘rsatilmagan";
  return new Intl.DateTimeFormat("uz-UZ", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

function singleLine(value, fallback) {
  const normalized = String(value ?? "").replace(/[\r\n]+/g, " ").trim();
  return normalized || fallback;
}

export function buildConversationMarkdown({ title, messages, exportedAt = new Date() } = {}) {
  if (!Array.isArray(messages)) {
    throw new TypeError("messages massiv bo‘lishi kerak.");
  }

  const safeTitle = singleLine(title, "Yangi suhbat");
  const entries = messages.map((message) => {
    const role = message?.role === "assistant"
      ? "TALQERIN AI"
      : message?.role === "user"
        ? "Foydalanuvchi"
        : "Ishtirokchi";
    const timestamp = formatTimestamp(message?.created_at);
    const content = String(message?.content ?? "");
    return [
      "## " + role,
      "",
      "_" + timestamp + "_",
      "",
      content,
      ""
    ].join("\n");
  });

  return [
    "# " + safeTitle,
    "",
    "**TALQERIN — shaxsiy suhbat eksporti**",
    "Eksport vaqti: " + formatTimestamp(exportedAt),
    "Xabarlar soni: " + messages.length,
    "",
    "---",
    "",
    ...entries
  ].join("\n").trimEnd() + "\n";
}

export function buildConversationFilename(title = "Yangi suhbat", exportedAt = new Date()) {
  const slug = String(title || "Yangi suhbat")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[ʻʼ‘’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "yangi-suhbat";

  const date = exportedAt instanceof Date ? exportedAt : new Date(exportedAt);
  const day = Number.isNaN(date.getTime())
    ? new Date().toISOString().slice(0, 10)
    : date.toISOString().slice(0, 10);
  return "talqerin-suhbat-" + slug + "-" + day + ".md";
}
