export async function completePasswordRecovery(
  client,
  { password, confirmation } = {}
) {
  if (!client?.auth || typeof client.auth.updateUser !== "function") {
    throw new TypeError("Supabase Auth client talab qilinadi.");
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    throw new RangeError("Parol 8–128 belgi oralig‘ida bo‘lishi kerak.");
  }
  if (password !== confirmation) {
    throw new Error("Yangi parollar bir xil emas. Qayta tekshiring.");
  }

  const { error } = await client.auth.updateUser({ password });
  if (error) throw error;
  return true;
}
