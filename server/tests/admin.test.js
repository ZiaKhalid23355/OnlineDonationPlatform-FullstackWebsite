import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { causeFixture, signInAs, startTestApp, stopTestApp } from "./setup.js";

let t, admin, donor;
beforeAll(async () => {
  t = await startTestApp();
  admin = await signInAs(t.client(), "admin");
  donor = await signInAs(t.client(), "donor");
  await t.models.Cause.create(causeFixture());
});
afterAll(stopTestApp);

const newCause = {
  title: "Plant Trees",
  category: "Environment",
  summary: "A second tree-planting drive in the north.",
  story: "Same mission, new region: restoring native forest along the northern river valley.",
  image: "/media/causes/plant-trees-1280.webp",
  goal: 5000,
};

describe("access control", () => {
  it.each(["/api/admin/overview", "/api/admin/causes", "/api/admin/donations", "/api/admin/messages"])(
    "blocks guests (401) and donors (403) from %s",
    async (path) => {
      await t.client().get(path).expect(401);
      await donor.get(path).expect(403);
      await admin.get(path).expect(200);
    }
  );

  it("blocks donors from creating causes", async () => {
    await donor.post("/api/admin/causes").send(newCause).expect(403);
  });
});

describe("managing causes", () => {
  let created;

  it("creates a cause with a unique slug", async () => {
    const res = await admin.post("/api/admin/causes").send(newCause).expect(201);
    created = res.body.cause;
    expect(created).toMatchObject({ slug: "plant-trees-2", goal: 5000, raised: 0, isActive: true });
  });

  it("only accepts site media or https links", async () => {
    const res = await admin.post("/api/admin/causes").send({ ...newCause, image: "javascript:alert(1)" }).expect(400);
    expect(res.body.fields.image).toBeDefined();
  });

  it("updates fields but never the raised total or the slug", async () => {
    const res = await admin
      .patch(`/api/admin/causes/${created.id}`)
      .send({ goal: 7500, featured: true, raisedCents: 99_999_999, raised: 99_999, slug: "hijacked" })
      .expect(200);
    expect(res.body.cause).toMatchObject({ goal: 7500, featured: true, raised: 0, slug: "plant-trees-2" });
  });

  it("rejects bad ids and empty updates", async () => {
    await admin.patch("/api/admin/causes/not-an-id").send({ goal: 100 }).expect(400);
    await admin.patch(`/api/admin/causes/${created.id}`).send({}).expect(400);
    await admin.patch("/api/admin/causes/0123456789abcdef01234567").send({ goal: 100 }).expect(404);
  });

  it("archives causes with donations and deletes causes without", async () => {
    await t.client().post("/api/donations").send({ causeSlug: "plant-trees", amount: 10, donorName: "Ines" }).expect(201);
    const original = await t.models.Cause.findOne({ slug: "plant-trees" });

    const archived = await admin.delete(`/api/admin/causes/${original.id}`).expect(200);
    expect(archived.body).toMatchObject({ archived: true, cause: { isActive: false } });
    await t.client().get("/api/causes/plant-trees").expect(404); // gone from the public site
    expect(await t.models.Donation.countDocuments()).toBe(1); // history kept

    await admin.delete(`/api/admin/causes/${created.id}`).expect(200, { deleted: true });
    expect(await t.models.Cause.exists({ _id: created.id })).toBeNull();
  });
});

describe("donations and messages", () => {
  it("lists donations with emails masked in the public demo", async () => {
    await t.models.Cause.updateOne({ slug: "plant-trees" }, { isActive: true });
    await t.client().post("/api/donations")
      .send({ causeSlug: "plant-trees", amount: 12, donorName: "Kenji", email: "kenji.tanaka@example.com" })
      .expect(201);

    const res = await admin.get("/api/admin/donations?limit=1").expect(200);
    expect(res.body).toMatchObject({ page: 1, total: 2, pages: 2 });
    expect(res.body.donations[0].email).toBe("k***@example.com");
  });

  it("receives contact messages and lets admins mark them read", async () => {
    await t.client().post("/api/messages").send({ name: "Leila", email: "leila@example.com", subject: "Hi", body: "too short" }).expect(400);
    await t.client()
      .post("/api/messages")
      .send({ name: "Leila", email: "leila@example.com", subject: "Volunteering", body: "How can I help at the next event?" })
      .expect(201);

    const list = await admin.get("/api/admin/messages").expect(200);
    const message = list.body.messages[0];
    expect(message).toMatchObject({ subject: "Volunteering", status: "new", email: "l***@example.com" });

    const updated = await admin.patch(`/api/admin/messages/${message.id}`).send({ status: "read" }).expect(200);
    expect(updated.body.message.status).toBe("read");
  });

  it("summarises everything on the overview", async () => {
    const { body } = await admin.get("/api/admin/overview").expect(200);
    expect(body.totals.raised).toBe(22);
    expect(body.byMonth).toHaveLength(6);
    expect(body.counts).toMatchObject({ activeCauses: 1, newMessages: 0 });
  });
});

describe("daily demo reset", () => {
  it("rejects calls without the cron secret", async () => {
    await t.client().get("/api/cron/reset-demo").expect(401);
    await t.client().get("/api/cron/reset-demo").set("Authorization", "Bearer wrong").expect(401);
  });

  it("restores the original demo data", async () => {
    const res = await t.client().get("/api/cron/reset-demo").set("Authorization", "Bearer test-cron-secret").expect(200);
    expect(res.body).toMatchObject({ ok: true, seeded: true, causes: 15 });

    const causes = await t.client().get("/api/causes").expect(200);
    expect(causes.body.causes).toHaveLength(15);
    expect(await t.models.Message.countDocuments({ subject: "Volunteering" })).toBe(0);

    // Seeded totals match the seeded donations exactly
    const [{ sum }] = await t.models.Donation.aggregate([{ $group: { _id: null, sum: { $sum: "$amountCents" } } }]);
    const [{ raised }] = await t.models.Cause.aggregate([{ $group: { _id: null, raised: { $sum: "$raisedCents" } } }]);
    expect(raised).toBe(sum);

    // The demo accounts still work after the reset
    await signInAs(t.client(), "admin");
  });
});
