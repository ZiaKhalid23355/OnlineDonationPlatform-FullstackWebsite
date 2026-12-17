// Starts a throwaway MongoDB replica set in memory (transactions need a
// replica set), points the app at it and returns a supertest agent factory.
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import request from "supertest";

let replSet;

export async function startTestApp(extraEnv = {}) {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: "wiredTiger" } });

  Object.assign(process.env, {
    NODE_ENV: "test",
    MONGO_URI: replSet.getUri(),
    MONGO_DB_NAME: "odp_test",
    JWT_SECRET: "test-secret",
    DEMO_MODE: "true",
    SEED_DEMO_DATA: "false",
    CRON_SECRET: "test-cron-secret",
    ...extraEnv,
  });

  // Import after the env is set: config is read once at import time
  const { createApp } = await import("../src/app.js");
  const { connectDB } = await import("../src/config/db.js");
  const { ensureDemoUsers } = await import("../src/seed/seedDemoData.js");
  await connectDB();
  await ensureDemoUsers();
  const app = createApp();

  return {
    app,
    // A fresh client with its own cookie jar (like a separate browser)
    client: () => request.agent(app),
    models: {
      User: (await import("../src/models/User.js")).default,
      Cause: (await import("../src/models/Cause.js")).default,
      Donation: (await import("../src/models/Donation.js")).default,
      Message: (await import("../src/models/Message.js")).default,
    },
  };
}

export async function stopTestApp() {
  const { disconnectDB } = await import("../src/config/db.js");
  await disconnectDB();
  await replSet?.stop();
}

export const causeFixture = (overrides = {}) => ({
  slug: "plant-trees",
  title: "Plant Trees",
  category: "Environment",
  summary: "Reforest cleared land with native trees.",
  story: "Every tree we plant is a native species, grown in a local nursery.",
  image: "/media/causes/plant-trees-1280.webp",
  goalCents: 1_000_000,
  ...overrides,
});

export async function signInAs(client, role) {
  await client.post("/api/auth/demo").send({ role }).expect(200);
  return client;
}
