// Scheduled jobs, called by Vercel Cron (see vercel.json).
// Vercel sends "Authorization: Bearer <CRON_SECRET>" with every cron call,
// so nobody else can trigger these.
import { Router } from "express";
import crypto from "node:crypto";
import { env } from "../config/env.js";
import { resetDemoData } from "../seed/seedDemoData.js";
import { notFound, unauthorized } from "../utils/httpError.js";

const router = Router();

function isAuthorized(header = "") {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(header);
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

// The public demo is open to everyone (including the shared admin login),
// so it's restored to its original state once a day.
router.get("/reset-demo", async (req, res) => {
  if (!env.demoMode) throw notFound("Route not found.");
  if (!isAuthorized(req.get("authorization"))) throw unauthorized("Invalid cron secret.");

  const result = await resetDemoData();
  res.json({ ok: true, ...result });
});

export default router;
