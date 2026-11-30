import { test } from "node:test";
import assert from "node:assert/strict";
import { activityCreateSchema, activityUpdateSchema } from "./activity.schema.js";
import { registerSchema, updateMeSchema } from "./auth.schema.js";

const base = {
  title: "ทดสอบ",
  description: "รายละเอียดยาวพอ",
  location: "ที่นี่",
  province: "กทม",
  date: "2027-01-01T09:00:00Z",
  capacity: "5",
  categoryId: 1,
  organizationId: 1,
};

test("create fills defaults and coerces", () => {
  const out = activityCreateSchema.parse(base);
  assert.equal(out.status, "OPEN");
  assert.equal(out.imageUrl, null);
  assert.equal(out.capacity, 5);
  assert.ok(out.date instanceof Date);
  assert.equal(activityCreateSchema.parse({ ...base, imageUrl: "" }).imageUrl, null);
});

test("PATCH only contains the fields that were sent", () => {
  assert.deepEqual(activityUpdateSchema.parse({ title: "ชื่อใหม่" }), { title: "ชื่อใหม่" });
  assert.equal(activityUpdateSchema.safeParse({ capacity: -1 }).success, false);
});

test("changing password does not wipe phone; empty string clears it", () => {
  const out = updateMeSchema.parse({ currentPassword: "old", newPassword: "Newpass123" });
  assert.equal("phone" in out && out.phone !== undefined, false);
  assert.equal(updateMeSchema.parse({ phone: "" }).phone, null);
  assert.equal(updateMeSchema.safeParse({ newPassword: "Newpass123" }).success, false);
});

test("email is normalised and validated", () => {
  const out = registerSchema.parse({ email: "  USER@Example.com ", password: "Secret123", name: "ทดสอบ" });
  assert.equal(out.email, "user@example.com");
  assert.equal(registerSchema.safeParse({ email: "nope", password: "Secret123", name: "ทดสอบ" }).success, false);
});
