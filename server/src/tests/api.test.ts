/**
 * API integration tests: real Express app + real database.
 * Needs: database migrated and seeded (admin@volunteerhub.test must exist), .env with DATABASE_URL + JWT_SECRET.
 * Every record created here is tagged with this run's id and deleted in after().
 */
import "dotenv/config";
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { app } from "../app.js";
import { prisma } from "../lib/prisma.js";

const TAG = `test-${Date.now()}`;
let server: Server;
let base = "";

interface Res<T = Record<string, unknown>> {
  status: number;
  body: T;
}

async function call<T = Record<string, unknown>>(method: string, path: string, token?: string, body?: unknown): Promise<Res<T>> {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: (text ? JSON.parse(text) : null) as T };
}

async function login(email: string, password: string): Promise<string> {
  const res = await call<{ token: string }>("POST", "/api/auth/login", undefined, { email, password });
  assert.equal(res.status, 200, `login failed for ${email}. Did you run the seed?`);
  return res.body.token;
}

async function newUser(name: string): Promise<string> {
  const res = await call<{ token: string }>("POST", "/api/auth/register", undefined, {
    email: `${TAG}-${name}@volunteerhub.test`,
    password: "Testpass123",
    name: `ทดสอบ ${name}`,
  });
  assert.equal(res.status, 201);
  return res.body.token;
}

const activityBody = (overrides: Record<string, unknown> = {}) => ({
  title: `[${TAG}] กิจกรรมทดสอบ`,
  description: "รายละเอียดสำหรับการทดสอบอัตโนมัติ",
  location: "ห้องทดสอบ",
  province: "กรุงเทพมหานคร",
  date: "2027-03-01T09:00:00Z",
  capacity: 2,
  categoryId: 1,
  organizationId: 1,
  ...overrides,
});

let admin = "";

before(async () => {
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once("listening", () => resolve()));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
  admin = await login("admin@volunteerhub.test", "Admin1234");
});

after(async () => {
  await prisma.activity.deleteMany({ where: { title: { startsWith: `[${TAG}]` } } });
  await prisma.user.deleteMany({ where: { email: { startsWith: TAG } } });
  await prisma.$disconnect();
  server.close();
});

describe("public endpoints", () => {
  test("health check", async () => {
    assert.deepEqual((await call("GET", "/api/health")).body, { status: "ok" });
  });

  test("lists seeded activities with relations and seat count", async () => {
    const res = await call<Array<{ category: { name: string }; organization: { name: string }; _count: { registrations: number } }>>(
      "GET",
      "/api/activities",
    );
    assert.equal(res.status, 200);
    assert.ok(res.body.length >= 40, "seed should have at least 40 activities");
    assert.ok(res.body[0].category.name && res.body[0].organization.name);
    assert.equal(typeof res.body[0]._count.registrations, "number");
  });

  test("filters by category", async () => {
    const res = await call<Array<{ categoryId: number }>>("GET", "/api/activities?categoryId=1");
    assert.ok(res.body.length > 0);
    assert.ok(res.body.every((a) => a.categoryId === 1));
  });

  test("detail: 200, 404 for missing, 400 for bad id", async () => {
    assert.equal((await call("GET", "/api/activities/1")).status, 200);
    assert.equal((await call("GET", "/api/activities/999999")).status, 404);
    assert.equal((await call("GET", "/api/activities/abc")).status, 400);
  });

  test("unknown route → 404, malformed JSON → 400", async () => {
    assert.equal((await call("GET", "/api/nope")).status, 404);
    const res = await fetch(`${base}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{bad" });
    assert.equal(res.status, 400);
  });
});

describe("authentication", () => {
  test("register creates a USER even if role: ADMIN is sent", async () => {
    const res = await call<{ token: string; user: { role: string } }>("POST", "/api/auth/register", undefined, {
      email: `${TAG}-sneaky@volunteerhub.test`,
      password: "Testpass123",
      name: "แอบเป็นแอดมิน",
      role: "ADMIN",
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, "USER");
    assert.ok(res.body.token);
  });

  test("duplicate email → 409, weak password → 400", async () => {
    const body = { email: `${TAG}-dup@volunteerhub.test`, password: "Testpass123", name: "ซ้ำ" };
    assert.equal((await call("POST", "/api/auth/register", undefined, body)).status, 201);
    assert.equal((await call("POST", "/api/auth/register", undefined, body)).status, 409);
    assert.equal((await call("POST", "/api/auth/register", undefined, { ...body, email: `${TAG}-weak@volunteerhub.test`, password: "123" })).status, 400);
  });

  test("login: wrong password → 401, response never contains passwordHash", async () => {
    assert.equal((await call("POST", "/api/auth/login", undefined, { email: "admin@volunteerhub.test", password: "wrong" })).status, 401);
    const ok = await call("POST", "/api/auth/login", undefined, { email: "ADMIN@volunteerhub.test", password: "Admin1234" });
    assert.equal(ok.status, 200, "email should be case-insensitive");
    assert.ok(!JSON.stringify(ok.body).includes("passwordHash"));
  });

  test("/me requires a valid token", async () => {
    assert.equal((await call("GET", "/api/auth/me")).status, 401);
    assert.equal((await call("GET", "/api/auth/me", "not-a-token")).status, 401);
    assert.equal((await call<{ role: string }>("GET", "/api/auth/me", admin)).body.role, "ADMIN");
  });

  test("profile update and password change", async () => {
    const token = await newUser("profile");
    const updated = await call<{ name: string; phone: string; role: string }>("PATCH", "/api/auth/me", token, {
      name: "ชื่อใหม่",
      phone: "081-000-0000",
      role: "ADMIN",
    });
    assert.equal(updated.body.name, "ชื่อใหม่");
    assert.equal(updated.body.role, "USER", "cannot self-promote");

    assert.equal((await call("PATCH", "/api/auth/me", token, { newPassword: "Another123" })).status, 400, "needs current password");
    assert.equal((await call("PATCH", "/api/auth/me", token, { currentPassword: "bad", newPassword: "Another123" })).status, 400);
    const changed = await call<{ phone: string }>("PATCH", "/api/auth/me", token, { currentPassword: "Testpass123", newPassword: "Another123" });
    assert.equal(changed.status, 200);
    assert.equal(changed.body.phone, "081-000-0000", "password change must not wipe phone");
    await login(`${TAG}-profile@volunteerhub.test`, "Another123");
  });
});

describe("activity CRUD permissions", () => {
  test("anonymous → 401, USER → 403 on create/update/delete", async () => {
    const user = await newUser("crud");
    assert.equal((await call("POST", "/api/activities", undefined, activityBody())).status, 401);
    assert.equal((await call("POST", "/api/activities", user, activityBody())).status, 403);
    assert.equal((await call("PATCH", "/api/activities/1", user, { title: "แฮก" })).status, 403);
    assert.equal((await call("DELETE", "/api/activities/1", user)).status, 403);
  });

  test("ADMIN full CRUD with validation", async () => {
    assert.equal((await call("POST", "/api/activities", admin, { title: "x" })).status, 400);
    assert.equal((await call("POST", "/api/activities", admin, activityBody({ categoryId: 99999 }))).status, 400, "unknown FK");

    const created = await call<{ id: number; status: string; imageUrl: string | null }>("POST", "/api/activities", admin, activityBody({ imageUrl: "" }));
    assert.equal(created.status, 201);
    assert.equal(created.body.status, "OPEN", "default status");
    assert.equal(created.body.imageUrl, null);
    const id = created.body.id;

    await call("PATCH", `/api/activities/${id}`, admin, { status: "FULL" });
    const renamed = await call<{ title: string; status: string }>("PATCH", `/api/activities/${id}`, admin, { title: `[${TAG}] ชื่อใหม่` });
    assert.equal(renamed.status, 200);
    assert.equal(renamed.body.status, "FULL", "PATCH must not reset fields it didn't send");

    assert.equal((await call("DELETE", `/api/activities/${id}`, admin)).status, 204);
    assert.equal((await call("GET", `/api/activities/${id}`)).status, 404);
    assert.equal((await call("DELETE", `/api/activities/${id}`, admin)).status, 404);
  });
});

describe("registrations (join / edit own / cancel own)", () => {
  test("join rules, ownership and admin access", async () => {
    const activity = await call<{ id: number }>("POST", "/api/activities", admin, activityBody({ capacity: 2 }));
    const id = activity.body.id;
    const alice = await newUser("alice");
    const bob = await newUser("bob");
    const carol = await newUser("carol");

    assert.equal((await call("POST", `/api/activities/${id}/registrations`)).status, 401);

    const aliceReg = await call<{ id: number; note: string }>("POST", `/api/activities/${id}/registrations`, alice, { note: "สะดวกเช้า" });
    assert.equal(aliceReg.status, 201);
    assert.equal((await call("POST", `/api/activities/${id}/registrations`, alice, {})).status, 409, "duplicate join");
    assert.equal((await call("POST", `/api/activities/${id}/registrations`, bob)).status, 201);
    assert.equal((await call("POST", `/api/activities/${id}/registrations`, carol)).status, 409, "full");
    assert.equal((await call<{ _count: { registrations: number } }>("GET", `/api/activities/${id}`)).body._count.registrations, 2);

    const regId = aliceReg.body.id;
    assert.equal((await call("PATCH", `/api/registrations/${regId}`, bob, { note: "แฮก" })).status, 403, "not owner");
    assert.equal((await call("DELETE", `/api/registrations/${regId}`, bob)).status, 403, "not owner");
    assert.equal((await call<{ note: string }>("PATCH", `/api/registrations/${regId}`, alice, { note: "บ่ายก็ได้" })).body.note, "บ่ายก็ได้");

    const mine = await call<Array<{ activityId: number }>>("GET", "/api/auth/me/registrations", alice);
    assert.ok(mine.body.some((r) => r.activityId === id));

    assert.equal((await call("GET", `/api/activities/${id}/registrations`, alice)).status, 403, "participants list is admin-only");
    const participants = await call<unknown[]>("GET", `/api/activities/${id}/registrations`, admin);
    assert.equal(participants.body.length, 2);

    assert.equal((await call("DELETE", `/api/registrations/${regId}`, alice)).status, 204, "owner cancels");
    assert.equal((await call("POST", `/api/activities/${id}/registrations`, carol)).status, 201, "seat freed up");

    await call("PATCH", `/api/activities/${id}`, admin, { status: "CLOSED" });
    assert.equal((await call("POST", `/api/activities/${id}/registrations`, alice)).status, 409, "closed");
  });
});
