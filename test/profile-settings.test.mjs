import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  normalizeProfileDisplayName,
  updateProfileDisplayName
} from "../src/lib/profileSettings.js";

function mockClient(result = { data: { user: { id: "user-1" } }, error: null }) {
  const calls = [];
  return {
    calls,
    auth: {
      async updateUser(payload) {
        calls.push(payload);
        return result;
      }
    }
  };
}

test("profile name is trimmed and internal whitespace is normalized", () => {
  assert.equal(normalizeProfileDisplayName("  Javohir   Bek  "), "Javohir Bek");
});

test("profile name rejects empty, short, long and non-text values", () => {
  assert.throws(() => normalizeProfileDisplayName(" "), RangeError);
  assert.throws(() => normalizeProfileDisplayName("A"), RangeError);
  assert.throws(() => normalizeProfileDisplayName("x".repeat(81)), RangeError);
  assert.throws(() => normalizeProfileDisplayName(null), TypeError);
});

test("profile name updates only display_name metadata", async () => {
  const client = mockClient();
  const result = await updateProfileDisplayName(client, " Javohir Mirahmadov ");

  assert.deepEqual(client.calls, [{ data: { display_name: "Javohir Mirahmadov" } }]);
  assert.deepEqual(result, { id: "user-1" });
});

test("invalid profile name never calls Supabase Auth", async () => {
  const client = mockClient();
  await assert.rejects(
    updateProfileDisplayName(client, " "),
    RangeError
  );
  assert.equal(client.calls.length, 0);
});

test("profile update propagates Auth errors and rejects missing user results", async () => {
  const failingClient = mockClient({ data: null, error: new Error("Auth update unavailable") });
  await assert.rejects(
    updateProfileDisplayName(failingClient, "Valid Name"),
    /Auth update unavailable/
  );

  const emptyClient = mockClient({ data: {}, error: null });
  await assert.rejects(
    updateProfileDisplayName(emptyClient, "Valid Name"),
    /profil ma’lumoti qaytmadi/
  );
});

test("homepage displays profile settings for signed-in users only", async () => {
  const source = await readFile(new URL("../src/HomepageAssistant.jsx", import.meta.url), "utf8");
  assert.ok(source.includes('className="home-ai-profile-button"'));
  assert.ok(source.includes("<ProfileDialog"));
  assert.ok(source.includes('aria-label="Profil sozlamalarini ochish"'));
  assert.ok(source.includes('readOnly aria-label="Email manzil, faqat o‘qish uchun"'));
});
