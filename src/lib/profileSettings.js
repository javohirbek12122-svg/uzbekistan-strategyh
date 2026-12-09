export function normalizeProfileDisplayName(value) {
  if (typeof value !== "string") {
    throw new TypeError("Profil nomi matn bo‘lishi kerak.");
  }
  const normalized = value.replace(/\s+/gu, " ").trim();
  if (normalized.length < 2 || normalized.length > 80) {
    throw new RangeError("Profil nomi 2–80 belgi oralig‘ida bo‘lishi kerak.");
  }
  return normalized;
}

export async function updateProfileDisplayName(client, value) {
  if (!client?.auth || typeof client.auth.updateUser !== "function") {
    throw new TypeError("Supabase Auth client talab qilinadi.");
  }
  const displayName = normalizeProfileDisplayName(value);
  const { data, error } = await client.auth.updateUser({
    data: { display_name: displayName }
  });
  if (error) throw error;
  if (!data?.user) {
    throw new Error("Yangilangan profil ma’lumoti qaytmadi.");
  }
  return data.user;
}
