// One MongoDB connection, created on first use and then reused.
// On Vercel the same function instance serves many requests, so caching the
// connection avoids opening a new one per request.
import mongoose from "mongoose";
import { env } from "./env.js";
import { seedDemoData } from "../seed/seedDemoData.js";

let connectionPromise = null;

export function connectDB() {
  if (connectionPromise) return connectionPromise;

  if (!env.mongoUri) {
    return Promise.reject(new Error("MONGO_URI is not set. Add it to server/.env (see .env.example)."));
  }

  const options = env.mongoDbName ? { dbName: env.mongoDbName } : {};

  connectionPromise = mongoose
    .connect(env.mongoUri, options)
    .then(async () => {
      if (env.seedDemoData) await seedDemoData();
      return mongoose.connection;
    })
    .catch((error) => {
      connectionPromise = null; // let the next request retry
      throw error;
    });

  return connectionPromise;
}

export async function disconnectDB() {
  connectionPromise = null;
  await mongoose.disconnect();
}
