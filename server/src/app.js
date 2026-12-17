// Builds the Express app. Kept separate from server.js so the same app runs
// locally, on Vercel (api/index.js) and in the tests.
import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { connectDB } from "./config/db.js";
import { loadUser } from "./middleware/auth.js";
import { apiNotFound, errorHandler } from "./middleware/errors.js";
import adminRoutes from "./routes/admin.js";
import authRoutes from "./routes/auth.js";
import causeRoutes from "./routes/causes.js";
import cronRoutes from "./routes/cron.js";
import donationRoutes from "./routes/donations.js";
import publicRoutes from "./routes/public.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1); // behind Vercel's proxy: use the real client IP for rate limits

  app.use(helmet());
  app.use(express.json({ limit: "20kb" }));
  app.use(cookieParser());

  // Make sure the database is connected before any route runs
  app.use(async (req, res, next) => {
    try {
      await connectDB();
      next();
    } catch (error) {
      next(error);
    }
  });

  // API responses are personal or change often, so never cache them
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });

  app.use(loadUser);

  const api = express.Router();
  api.use("/", publicRoutes);
  api.use("/auth", authRoutes);
  api.use("/causes", causeRoutes);
  api.use("/donations", donationRoutes);
  api.use("/admin", adminRoutes);
  api.use("/cron", cronRoutes);
  api.use(apiNotFound);

  app.use("/api", api);
  app.use(errorHandler);

  return app;
}
