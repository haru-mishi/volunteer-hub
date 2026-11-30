import { test } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "./password.js";

test("hash verifies the right password and rejects others", async () => {
  const stored = await hashPassword("Secret123");
  assert.notEqual(stored, "Secret123");
  assert.equal(await verifyPassword("Secret123", stored), true);
  assert.equal(await verifyPassword("secret123", stored), false);
  assert.equal(await verifyPassword("Secret123", "garbage"), false);
  assert.notEqual(await hashPassword("Secret123"), stored, "salt makes each hash unique");
});
