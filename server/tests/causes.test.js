import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { causeFixture, startTestApp, stopTestApp } from "./setup.js";

let t;
beforeAll(async () => {
  t = await startTestApp();
  await t.models.Cause.create([
    causeFixture({ featured: true, raisedCents: 200_000 }),
    causeFixture({ slug: "clean-water", title: "Clean Water Access", raisedCents: 900_000 }),
    causeFixture({ slug: "medical-camps", title: "Medical Camps", category: "Health", raisedCents: 500_000, goalCents: 500_000 }),
    causeFixture({ slug: "old-cause", title: "Old cause", isActive: false }),
  ]);
});
afterAll(stopTestApp);

const slugs = (res) => res.body.causes.map((c) => c.slug);

describe("browsing causes", () => {
  it("lists only active causes, in euros, featured first", async () => {
    const res = await t.client().get("/api/causes").expect(200);
    expect(slugs(res)).toEqual(["plant-trees", "clean-water", "medical-camps"]);
    expect(res.body.causes[0]).toMatchObject({ goal: 10_000, raised: 2_000 });
    expect(res.body.causes[0].goalCents).toBeUndefined();
    expect(res.body.categories).toContain("Health");
  });

  it("filters by category and searches titles", async () => {
    expect(slugs(await t.client().get("/api/causes?category=Health"))).toEqual(["medical-camps"]);
    expect(slugs(await t.client().get("/api/causes?q=water"))).toEqual(["clean-water"]);
  });

  it("treats search text literally (no regex injection)", async () => {
    const res = await t.client().get("/api/causes?q=.*(").expect(200);
    expect(res.body.causes).toEqual([]);
  });

  it("sorts by progress toward the goal", async () => {
    const res = await t.client().get("/api/causes?sort=closest-to-goal").expect(200);
    expect(slugs(res)).toEqual(["medical-camps", "clean-water", "plant-trees"]);
    expect(res.body.causes[0].progress).toBeUndefined();
  });

  it("rejects unknown filter values", async () => {
    await t.client().get("/api/causes?category=Crypto").expect(400);
    await t.client().get("/api/causes?sort=random").expect(400);
  });

  it("shows a cause page, and 404s for archived or unknown causes", async () => {
    const res = await t.client().get("/api/causes/clean-water").expect(200);
    expect(res.body.cause.title).toBe("Clean Water Access");
    expect(res.body.recentDonations).toEqual([]);

    await t.client().get("/api/causes/old-cause").expect(404);
    await t.client().get("/api/causes/does-not-exist").expect(404);
  });
});

describe("API basics", () => {
  it("returns JSON 404s for unknown routes and 400 for broken JSON", async () => {
    await t.client().get("/api/nope").expect(404);
    const res = await t.client().post("/api/messages").set("Content-Type", "application/json").send("{bad json").expect(400);
    expect(res.body.message).toMatch(/not valid JSON/);
  });

  it("sends security headers and never caches API responses", async () => {
    const res = await t.client().get("/api/health").expect(200);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["cache-control"]).toBe("no-store");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});
