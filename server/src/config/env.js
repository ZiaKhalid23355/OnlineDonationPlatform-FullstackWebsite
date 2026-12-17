// All environment settings in one place, read once at startup.
// Real values come from server/.env locally and from Vercel's
// environment variables in production (see .env.example).

const toBool = (value) => value === "true";

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProduction: process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL),
  isTest: process.env.NODE_ENV === "test",
  port: Number(process.env.PORT ?? 5000),

  // MONGO_URI locally; MONGODB_URI is the name Vercel's MongoDB Atlas integration uses.
  mongoUri: process.env.MONGO_URI ?? process.env.MONGODB_URI,
  mongoDbName: process.env.MONGO_DB_NAME,

  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",

  // Demo mode: one-click demo accounts and sample data for the public demo.
  demoMode: toBool(process.env.DEMO_MODE),
  seedDemoData: toBool(process.env.SEED_DEMO_DATA),
  demoPassword: process.env.DEMO_PASSWORD ?? "demo1234",
};

export function getJwtSecret() {
  if (!env.jwtSecret) {
    throw new Error("JWT_SECRET is not set. Add it to server/.env (see .env.example).");
  }
  return env.jwtSecret;
}
