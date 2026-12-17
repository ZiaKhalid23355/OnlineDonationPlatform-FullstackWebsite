import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { causeFixture, signInAs, startTestApp, stopTestApp } from "./setup.js";

let t;
beforeAll(async () => (t = await startTestApp()));
afterAll(stopTestApp);
beforeEach(async () => {
  await t.models.Donation.deleteMany({});
  await t.models.Cause.deleteMany({});
  await t.models.Cause.create(causeFixture());
  await t.models.Cause.create(causeFixture({ slug: "closed-cause", title: "Closed cause", isActive: false }));
});

const donate = (client, body) => client.post("/api/donations").send({ causeSlug: "plant-trees", ...body });

describe("demo checkout", () => {
  it("records a guest donation, returns a receipt and updates the cause total", async () => {
    const res = await donate(t.client(), { amount: 25.5, donorName: "Maria C." }).expect(201);

    expect(res.body.receipt).toMatchObject({ amount: 25.5, currency: "EUR", donorName: "Maria C." });
    expect(res.body.receipt.reference).toMatch(/^DEMO-[A-Z2-9]{8}$/);
    expect(res.body.cause).toMatchObject({ raised: 25.5, donationCount: 1 });

    const stored = await t.models.Donation.findOne();
    expect(stored.amountCents).toBe(2550); // stored as whole cents
  });

  it.each([
    [0.5, /minimum/],
    [10_001, /maximum/],
    [10.555, /2 decimal/],
    ["ten", /enter an amount/],
  ])("rejects an amount of %s", async (amount, message) => {
    const res = await donate(t.client(), { amount, donorName: "Al" }).expect(400);
    expect(res.body.fields.amount).toMatch(message);
  });

  it("requires a name unless the gift is anonymous", async () => {
    await donate(t.client(), { amount: 10 }).expect(400);
    await donate(t.client(), { amount: 10, isAnonymous: true }).expect(201);
  });

  it("refuses donations to archived or unknown causes and leaves totals alone", async () => {
    await donate(t.client(), { causeSlug: "closed-cause", amount: 10, donorName: "Al" }).expect(404);
    await donate(t.client(), { causeSlug: "nope", amount: 10, donorName: "Al" }).expect(404);
    expect(await t.models.Donation.countDocuments()).toBe(0);
    expect((await t.models.Cause.findOne({ slug: "closed-cause" })).raisedCents).toBe(0);
  });

  it("keeps the total exact under many simultaneous donations", async () => {
    const gifts = Array.from({ length: 25 }, (_, i) => 1 + i * 0.37);
    await Promise.all(gifts.map((amount) => donate(t.client(), { amount: Number(amount.toFixed(2)), donorName: "Rush" }).expect(201)));

    const expectedCents = gifts.reduce((sum, g) => sum + Math.round(Number(g.toFixed(2)) * 100), 0);
    const cause = await t.models.Cause.findOne({ slug: "plant-trees" });
    expect(cause.raisedCents).toBe(expectedCents);
    expect(cause.donationCount).toBe(25);
  });
});

describe("privacy of donations", () => {
  it("hides anonymous names and never exposes emails publicly", async () => {
    await donate(t.client(), { amount: 40, donorName: "Secret Sam", email: "sam@example.com", isAnonymous: true }).expect(201);

    const detail = await t.client().get("/api/causes/plant-trees").expect(200);
    const impact = await t.client().get("/api/impact").expect(200);
    const publicText = JSON.stringify([detail.body, impact.body]);

    expect(detail.body.recentDonations[0].donorName).toBe("Anonymous");
    expect(publicText).not.toContain("Secret Sam");
    expect(publicText).not.toContain("sam@example.com");
  });
});

describe("receipts and giving history", () => {
  it("looks up a receipt by reference", async () => {
    const { body } = await donate(t.client(), { amount: 15, donorName: "Ines" }).expect(201);
    const res = await t.client().get(`/api/donations/receipt/${body.receipt.reference}`).expect(200);
    expect(res.body.receipt).toMatchObject({ amount: 15, cause: { slug: "plant-trees" } });

    await t.client().get("/api/donations/receipt/DEMO-AAAAAAAA").expect(404);
    await t.client().get("/api/donations/receipt/not-a-reference").expect(404);
  });

  it("links donations to the signed-in donor and totals them", async () => {
    const donor = await signInAs(t.client(), "donor");
    await donate(donor, { amount: 20 }).expect(201); // name comes from the account
    await donate(donor, { amount: 30.25 }).expect(201);
    await donate(t.client(), { amount: 99, donorName: "Someone else" }).expect(201);

    const res = await donor.get("/api/donations/mine").expect(200);
    expect(res.body.summary).toEqual({ totalGiven: 50.25, donationCount: 2, causesSupported: 1 });
    expect(res.body.donations).toHaveLength(2);
    expect(res.body.donations[0].cause.slug).toBe("plant-trees");
  });

  it("requires a session for the giving history", async () => {
    await t.client().get("/api/donations/mine").expect(401);
  });
});

describe("impact numbers", () => {
  it("adds up to the real donations", async () => {
    await donate(t.client(), { amount: 10, donorName: "Al" }).expect(201);
    await donate(t.client(), { amount: 32.5, donorName: "Bo" }).expect(201);

    const { body } = await t.client().get("/api/impact").expect(200);
    expect(body.totals).toMatchObject({ raised: 42.5, donations: 2, donors: 2, averageGift: 21.25 });
    expect(body.byCategory).toEqual([{ category: "Environment", raised: 42.5, donations: 2 }]);
    expect(body.byMonth).toHaveLength(12);
    expect(body.byMonth.at(-1).raised).toBe(42.5);
  });
});
