import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set(
  (Deno.env.get("TALQERIN_ALLOWED_ORIGINS")
    || "https://javohirbek12122-svg.github.io,http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
);

function headersFor(origin: string): Headers {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info"
  });
  if (allowedOrigins.has(origin)) headers.set("Access-Control-Allow-Origin", origin);
  return headers;
}

function json(origin: string, status: number, payload: Record<string, unknown>, extra: Record<string, string> = {}) {
  const headers = headersFor(origin);
  Object.entries(extra).forEach(([key, value]) => headers.set(key, value));
  return new Response(JSON.stringify(payload), { status, headers });
}

function serviceKey(): string {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;

  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    if (typeof keys.default === "string") return keys.default;
    const first = Object.values(keys).find((value) => typeof value === "string");
    return typeof first === "string" ? first : "";
  } catch {
    return "";
  }
}

function clean(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

async function readRequestBody(request: Request, maxBytes: number): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (!value) continue;
      if (total + value.byteLength > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
      total += value.byteLength;
    }
  } catch {
    return null;
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin") || "";

  if (request.method === "OPTIONS") {
    if (!allowedOrigins.has(origin)) {
      return json(origin, 403, { error: "Origin ruxsat etilmagan." });
    }
    return new Response(null, { status: 204, headers: headersFor(origin) });
  }

  if (!allowedOrigins.has(origin)) {
    return json(origin, 403, { error: "Bu manbadan so‘rov qabul qilinmaydi." });
  }
  if (request.method !== "POST") {
    return json(origin, 405, { error: "Faqat POST so‘rovi qabul qilinadi." });
  }

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(declaredLength) && declaredLength > 12_000) {
    return json(origin, 413, { error: "So‘rov hajmi ruxsat etilgan chegaradan katta." });
  }

  const raw = await readRequestBody(request, 12_000);
  if (raw === null) {
    return json(origin, 413, { error: "So‘rov hajmi ruxsat etilgan chegaradan katta." });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(raw);
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return json(origin, 400, { error: "So‘rov formati noto‘g‘ri." });
    }
  } catch {
    return json(origin, 400, { error: "JSON ma’lumotini o‘qib bo‘lmadi." });
  }

  // Silent success for automated submissions that fill the hidden honeypot.
  if (clean(payload.website, 160)) return json(origin, 200, { ok: true });

  const name = clean(payload.name, 90);
  const email = clean(payload.email, 180).toLowerCase();
  const projectType = clean(payload.projectType, 80) || "Other";
  const message = clean(payload.message, 3000);

  if (name.length < 2 || email.length < 5 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || message.length < 10 || message.length > 3000) {
    return json(origin, 400, { error: "Ism, email yoki xabar maydonini tekshiring." });
  }

  const url = Deno.env.get("SUPABASE_URL") || "";
  const key = serviceKey();
  if (!url || !key) {
    console.error("TALQERIN contact endpoint is missing server credentials.");
    return json(origin, 503, { error: "Xabar xizmati vaqtincha sozlanmagan." });
  }

  const admin = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  try {
    // Persistent per-email throttling: up to 3 submissions in a rolling 10-minute window.
    const cutoff = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count, error: countError } = await admin
      .from("nova_contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("email", email)
      .eq("source", "nova-web")
      .gte("created_at", cutoff);

    if (countError) {
      console.error("TALQERIN contact rate check failed:", countError.message);
      return json(origin, 503, { error: "Xabar yuborish xizmati vaqtincha ishlamayapti." });
    }
    if ((count || 0) >= 3) {
      return json(origin, 429, { error: "Juda ko‘p urinish. Keyinroq qayta urinib ko‘ring." }, {
        "Retry-After": "600"
      });
    }

    const { error: insertError } = await admin
      .from("nova_contact_messages")
      .insert({
        name,
        email,
        project_type: projectType,
        message,
        source: "nova-web"
      });

    if (insertError) {
      console.error("TALQERIN contact insert failed:", insertError.message);
      return json(origin, 503, { error: "Xabarni saqlab bo‘lmadi. Keyinroq urinib ko‘ring." });
    }

    return json(origin, 200, { ok: true });
  } catch (error) {
    console.error("TALQERIN contact endpoint error:", error instanceof Error ? error.message : "unknown");
    return json(origin, 500, { error: "Kutilmagan server xatosi yuz berdi." });
  }
});
