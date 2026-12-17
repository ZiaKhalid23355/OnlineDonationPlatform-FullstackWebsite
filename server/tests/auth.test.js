import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { signInAs, startTestApp, stopTestApp } from "./setup.js";

let t;
beforeAll(async () => (t = await startTestApp()));
afterAll(stopTestApp);

const newDonor = { name: "Zia Khalid", email: "Zia@Example.com", password: "s3cure-pass" };
const cookieOf = (res) => res.headers["set-cookie"]?.find((c) => c.startsWith("odp_token=")) ?? "";

describe("registration", () => {
  it("creates a donor account and signs them in with an httpOnly cookie", async () => {
    const res = await t.client().post("/api/auth/register").send(newDonor).expect(201);

    expect(res.body.user).toMatchObject({ name: "Zia Khalid", email: "zia@example.com", role: "donor" });
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(cookieOf(res)).toMatch(/HttpOnly/i);
    expect(cookieOf(res)).toMatch(/SameSite=Lax/i);
  });

  it("never lets someone register as an admin", async () => {
    const res = await t.client().post("/api/auth/register")
      .send({ name: "Mallory", email: "mallory@example.com", password: "password123", role: "admin" })
      .expect(201);
    expect(res.body.user.role).toBe("donor");
  });

  it("rejects a duplicate email, whatever its case", async () => {
    const res = await t.client().post("/api/auth/register").send({ ...newDonor, email: "ZIA@example.com" }).expect(409);
    expect(res.body.message).toMatch(/already exists/);
  });

  it("explains which fields are invalid", async () => {
    const res = await t.client().post("/api/auth/register").send({ name: "Z", email: "nope", password: "short" }).expect(400);
    expect(Object.keys(res.body.fields).sort()).toEqual(["email", "name", "password"]);
  });

  it("stores only a bcrypt hash of the password", async () => {
    const user = await t.models.User.findOne({ email: "zia@example.com" }).select("+passwordHash");
    expect(user.passwordHash).toMatch(/^\$2[aby]\$/);
    expect(user.passwordHash).not.toContain(newDonor.password);
  });
});

describe("sign in and session", () => {
  it("gives the same error for a wrong password and an unknown email", async () => {
    const wrong = await t.client().post("/api/auth/login").send({ email: newDonor.email, password: "wrong-pass" }).expect(401);
    const unknown = await t.client().post("/api/auth/login").send({ email: "ghost@example.com", password: "whatever1" }).expect(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  it("signs in, returns the profile from /me, and signs out", async () => {
    const client = t.client();
    await client.post("/api/auth/login").send({ email: newDonor.email, password: newDonor.password }).expect(200);

    const me = await client.get("/api/auth/me").expect(200);
    expect(me.body.user.email).toBe("zia@example.com");

    await client.post("/api/auth/logout").expect(204);
    expect((await client.get("/api/auth/me").expect(200)).body.user).toBeNull();
  });

  it("reports no user when signed out", async () => {
    expect((await t.client().get("/api/auth/me").expect(200)).body.user).toBeNull();
  });

  it("treats a forged token as signed out", async () => {
    const forged = "odp_token=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIiwicm9sZSI6ImFkbWluIn0.bad-signature";
    await t.client().get("/api/admin/overview").set("Cookie", forged).expect(401);
    expect((await t.client().get("/api/auth/me").set("Cookie", forged).expect(200)).body.user).toBeNull();
  });
});

describe("demo sign-in", () => {
  it("signs in as the demo donor and the demo admin", async () => {
    const donor = await signInAs(t.client(), "donor");
    expect((await donor.get("/api/auth/me")).body.user.role).toBe("donor");

    const admin = await signInAs(t.client(), "admin");
    expect((await admin.get("/api/auth/me")).body.user.role).toBe("admin");
  });

  it("only accepts the two demo roles", async () => {
    await t.client().post("/api/auth/demo").send({ role: "superuser" }).expect(400);
  });
});
