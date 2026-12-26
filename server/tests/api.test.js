// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Automated API tests. Run "npm run db:setup" first, then "npm test".
// They create their own test users and delete them at the end.
import "dotenv/config";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { app } from "../src/app.js";
import { pool } from "../src/db.js";

let server, base;
const stamp = Date.now();
const mail = (name) => `${name}-${stamp}@test.local`;
const s = {}; // tokens and ids shared between the tests

async function api(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body)
  });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
}

const register = (name, role) =>
  api("POST", "/auth/register", { body: { fullName: name, email: mail(name), password: "secret123", role } });
const profile = { gradYear: 2020, company: "Test Co", position: "Developer", fields: ["backend"], about: "", openSlots: 1 };
const ask = () => ({ alumnusId: s.alumnusId, goal: "cv-review", format: "online", message: "Please look at my CV" });

before(async () => {
  await new Promise((done) => { server = app.listen(0, done); });
  base = `http://localhost:${server.address().port}/api`;
});

after(async () => {
  await pool.query("DELETE FROM users WHERE email LIKE $1", [`%-${stamp}@test.local`]);
  await pool.end();
  server.close();
});

test("register: 201, token, and no password hash in the answer", async () => {
  const res = await register("mentor", "alumnus");
  assert.equal(res.status, 201);
  assert.ok(res.data.token);
  assert.ok(!JSON.stringify(res.data).toLowerCase().includes("hash"));
  s.mentor = res.data.token;
  s.student = (await register("student", "student")).data.token;
  s.other = (await register("other", "student")).data.token;
});

test("register: 409 for a used email, 400 for bad input", async () => {
  assert.equal((await register("mentor", "alumnus")).status, 409);
  assert.equal((await api("POST", "/auth/register", { body: { email: "x" } })).status, 400);
});

test("login: 200 when correct, 401 when wrong", async () => {
  const email = mail("student");
  assert.equal((await api("POST", "/auth/login", { body: { email, password: "secret123" } })).status, 200);
  assert.equal((await api("POST", "/auth/login", { body: { email, password: "wrong-one" } })).status, 401);
});

test("protected routes: 401 without a token or with a fake one", async () => {
  assert.equal((await api("GET", "/asks")).status, 401);
  assert.equal((await api("GET", "/auth/me", { token: "fake" })).status, 401);
});

test("mentor profile: create, read, update", async () => {
  assert.equal((await api("POST", "/alumni", { token: s.student, body: profile })).status, 403);
  const made = await api("POST", "/alumni", { token: s.mentor, body: profile });
  assert.equal(made.status, 201);
  s.alumnusId = made.data.id;
  assert.equal((await api("POST", "/alumni", { token: s.mentor, body: profile })).status, 409);
  const changed = await api("PUT", `/alumni/${s.alumnusId}`, { token: s.mentor, body: { ...profile, company: "New Co" } });
  assert.equal(changed.data.company, "New Co");
  const found = await api("GET", "/alumni?search=new%20co&field=backend&available=true");
  assert.ok(found.data.some((a) => a.id === s.alumnusId));
});

test("ids: 400 for text, 404 for an unknown number", async () => {
  assert.equal((await api("GET", "/alumni/abc")).status, 400);
  assert.equal((await api("GET", "/alumni/2000000000")).status, 404);
});

test("requests: create, edit, and no duplicates", async () => {
  const made = await api("POST", "/asks", { token: s.student, body: ask() });
  assert.equal(made.status, 201);
  s.askId = made.data.id;
  assert.equal((await api("POST", "/asks", { token: s.student, body: ask() })).status, 409);
  const edited = await api("PUT", `/asks/${s.askId}`, { token: s.student, body: { ...ask(), message: "A better message" } });
  assert.equal(edited.data.message, "A better message");
});

test("requests: other people cannot see or change them", async () => {
  assert.equal((await api("GET", "/asks", { token: s.other })).data.length, 0);
  assert.equal((await api("PUT", `/asks/${s.askId}`, { token: s.other, body: ask() })).status, 403);
  assert.equal((await api("PATCH", `/asks/${s.askId}/stage`, { token: s.student, body: { stage: "accepted" } })).status, 403);
});

test("stages: accepting uses the slot, completing gives it back", async () => {
  const second = await api("POST", "/asks", { token: s.other, body: ask() });
  const move = (id, stage) => api("PATCH", `/asks/${id}/stage`, { token: s.mentor, body: { stage } });
  const slots = async () => (await api("GET", `/alumni/${s.alumnusId}`)).data.openSlots;

  assert.equal((await move(s.askId, "accepted")).status, 200);
  assert.equal(await slots(), 0);
  assert.equal((await move(second.data.id, "accepted")).status, 409); // no slots left
  assert.equal((await api("GET", "/asks?stage=pending", { token: s.other })).data.length, 1); // still pending
  assert.equal((await api("DELETE", `/asks/${s.askId}`, { token: s.student })).status, 409); // not pending
  assert.equal((await move(s.askId, "completed")).status, 200);
  assert.equal(await slots(), 1);
  assert.equal((await move(s.askId, "accepted")).status, 409); // completed is final
  assert.equal((await api("DELETE", `/asks/${second.data.id}`, { token: s.other })).status, 204);
});

test("SQL injection text is treated as normal text", async () => {
  const res = await api("GET", `/alumni?search=${encodeURIComponent("'; DROP TABLE users; --")}`);
  assert.equal(res.status, 200);
  assert.equal((await api("GET", "/pulse")).status, 200);
});

test("mentor profile: delete", async () => {
  assert.equal((await api("DELETE", `/alumni/${s.alumnusId}`, { token: s.mentor })).status, 204);
  assert.equal((await api("GET", `/alumni/${s.alumnusId}`)).status, 404);
});
