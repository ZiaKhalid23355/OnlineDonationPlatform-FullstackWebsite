// Request validation rules (zod). Unknown fields are dropped, so a client
// can never set things like `role` or `raisedCents` by sending extra keys.
import { z } from "zod";
import { CATEGORIES } from "../models/Cause.js";
import { MAX_DONATION_EUR, MIN_DONATION_EUR } from "../utils/money.js";

const name = z.string().trim().min(2, "Please enter at least 2 characters.").max(80);
const email = z.string().trim().toLowerCase().pipe(z.email("Please enter a valid email address.")).pipe(z.string().max(254));
const password = z.string().min(8, "Use at least 8 characters.").max(128);
const euros = z.coerce
  .number({ message: "Please enter an amount." })
  .refine((v) => Number.isFinite(v), "Please enter an amount.")
  .refine((v) => Math.abs(Math.round(v * 100) - v * 100) < 1e-6, "Use at most 2 decimal places.");
// Images and videos must be site files (/media/...) or https links
const mediaPath = z.string().trim().max(500).regex(/^(\/media\/|https:\/\/)/, "Use a /media/... path or an https:// link.");

export const registerSchema = z.object({ name, email, password });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Please enter your password.").max(128),
});

export const demoLoginSchema = z.object({ role: z.enum(["donor", "admin"]) });

export const causeQuerySchema = z.object({
  category: z.enum(CATEGORIES).optional(),
  q: z.string().trim().max(60).optional(),
  sort: z.enum(["featured", "most-funded", "closest-to-goal", "newest"]).default("featured"),
});

// (Whether a name is required depends on who is signed in, so the route checks that.)
export const donationSchema = z.object({
    causeSlug: z.string().trim().min(1).max(80),
    amount: euros.refine((v) => v >= MIN_DONATION_EUR, `The minimum donation is €${MIN_DONATION_EUR}.`).refine(
      (v) => v <= MAX_DONATION_EUR,
      `The maximum donation is €${MAX_DONATION_EUR.toLocaleString("en")}.`
    ),
    donorName: name.optional(),
    email: email.optional().or(z.literal("").transform(() => undefined)),
    isAnonymous: z.boolean().default(false),
    message: z.string().trim().max(280, "Keep your message under 280 characters.").optional(),
});

export const messageSchema = z.object({
  name,
  email,
  subject: z.string().trim().min(3, "Please add a subject.").max(120),
  body: z.string().trim().min(10, "Please write at least 10 characters.").max(2000),
});

const causeFields = {
  title: z.string().trim().min(3).max(80),
  category: z.enum(CATEGORIES),
  summary: z.string().trim().min(10).max(160),
  story: z.string().trim().min(30).max(3000),
  image: mediaPath,
  video: mediaPath.optional().or(z.literal("").transform(() => undefined)),
  goal: euros.refine((v) => v >= 100, "Set a goal of at least €100.").refine((v) => v <= 10_000_000, "That goal is too large."),
  featured: z.boolean().optional(),
  isActive: z.boolean().optional(),
};

export const createCauseSchema = z.object(causeFields);
export const updateCauseSchema = z
  .object(causeFields)
  .partial()
  .refine((d) => Object.keys(d).length > 0, "Nothing to update.");

export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const idParamSchema = z.object({ id: z.string().regex(/^[a-f0-9]{24}$/i, "Invalid id.") });

export const messageStatusSchema = z.object({ status: z.enum(["new", "read"]) });
