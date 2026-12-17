// Basic abuse protection for public write endpoints.
// Note: the in-memory store is per server instance, which is fine for a
// demo; a production setup would share counts through Redis or similar.
import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";

const message = { message: "Too many requests. Please wait a few minutes and try again." };

const limiter = (windowMinutes, limit) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message,
    skip: () => env.isTest,
  });

export const authLimiter = limiter(15, 30); // sign-in and sign-up attempts
export const writeLimiter = limiter(10, 40); // donations and contact messages
