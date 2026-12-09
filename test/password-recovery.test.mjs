import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { completePasswordRecovery } from "../src/lib/passwordRecovery.js";

function mockClient(result = { error: null }) {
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

test("password recovery updates the signed-in user's password", async () => {
  const client = mockClient();
  const result = await completePasswordRecovery(client, {
    password: "TALQERIN-safe-2026",
    confirmation: "TALQERIN-safe-2026"
  });

  assert.equal(result, true);
  assert.deepEqual(client.calls, [{ password: "TALQERIN-safe-2026" }]);
});

test("password recovery rejects mismatched confirmation before contacting Auth", async () => {
  const client = mockClient();
  await assert.rejects(
    completePasswordRecovery(client, {
      password: "TALQERIN-safe-2026",
      confirmation: "different-password"
    }),
    /bir xil emas/
  );
  assert.equal(client.calls.length, 0);
});

test("password recovery enforces the existing 8–128 character form boundary", async () => {
  const client = mockClient();
  await assert.rejects(
    completePasswordRecovery(client, { password: "short", confirmation: "short" }),
    RangeError
  );
  await assert.rejects(
    completePasswordRecovery(client, { password: "x".repeat(129), confirmation: "x".repeat(129) }),
    RangeError
  );
  assert.equal(client.calls.length, 0);
});

test("provider errors are returned to the caller", async () => {
  const client = mockClient({ error: new Error("Auth update unavailable") });
  await assert.rejects(
    completePasswordRecovery(client, {
      password: "TALQERIN-safe-2026",
      confirmation: "TALQERIN-safe-2026"
    }),
    /Auth update unavailable/
  );
});


test("homepage auth UI handles PASSWORD_RECOVERY and offers the new-password form", async () => {
  const source = await readFile(new URL("../src/HomepageAssistant.jsx", import.meta.url), "utf8");
  assert.ok(source.includes('event === "PASSWORD_RECOVERY"'));
  assert.ok(source.includes('mode === "update-password"'));
  assert.ok(source.includes("completePasswordRecovery(supabase"));
  assert.ok(source.includes("onCancelPasswordRecovery"));
});
