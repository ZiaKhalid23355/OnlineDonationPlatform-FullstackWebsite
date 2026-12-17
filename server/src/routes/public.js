import { Router } from "express";
import Message from "../models/Message.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { messageSchema } from "../validation/schemas.js";
import { getImpactStats } from "../services/stats.js";
import { env } from "../config/env.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok", demoMode: env.demoMode });
});

router.get("/impact", async (req, res) => {
  res.json(await getImpactStats());
});

router.post("/messages", writeLimiter, validate(messageSchema), async (req, res) => {
  await Message.create(req.valid.body);
  res.status(201).json({ message: "Thanks for getting in touch. We'll reply by email." });
});

export default router;
