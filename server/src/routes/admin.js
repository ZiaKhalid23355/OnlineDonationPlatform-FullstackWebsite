import { Router } from "express";
import Cause from "../models/Cause.js";
import Donation from "../models/Donation.js";
import Message from "../models/Message.js";
import { env } from "../config/env.js";
import { requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { getImpactStats } from "../services/stats.js";
import { maskEmail } from "../utils/publicDonation.js";
import { notFound } from "../utils/httpError.js";
import { toCents, toEuros } from "../utils/money.js";
import { slugify } from "../utils/slug.js";
import {
  createCauseSchema,
  idParamSchema,
  messageStatusSchema,
  pageQuerySchema,
  updateCauseSchema,
} from "../validation/schemas.js";

const router = Router();
router.use(requireRole("admin"));

// The public demo shares one admin login with every visitor, so emails that
// visitors typed in are masked there. A real deployment shows them in full.
const showEmail = (email) => (env.demoMode ? maskEmail(email) : email);

// zod gives euros; the database stores cents
function toCauseFields({ goal, ...rest }) {
  return goal === undefined ? rest : { ...rest, goalCents: toCents(goal) };
}

async function uniqueSlug(title) {
  const base = slugify(title) || "cause";
  let slug = base;
  for (let n = 2; await Cause.exists({ slug }); n++) slug = `${base}-${n}`;
  return slug;
}

router.get("/overview", async (req, res) => {
  const [stats, activeCauses, archivedCauses, newMessages] = await Promise.all([
    getImpactStats({ months: 6 }),
    Cause.countDocuments({ isActive: true }),
    Cause.countDocuments({ isActive: false }),
    Message.countDocuments({ status: "new" }),
  ]);
  res.json({ ...stats, counts: { activeCauses, archivedCauses, newMessages } });
});

// ----- Causes -----

router.get("/causes", async (req, res) => {
  const causes = await Cause.find().sort({ isActive: -1, createdAt: -1 });
  res.json({ causes });
});

router.post("/causes", validate(createCauseSchema), async (req, res) => {
  const fields = toCauseFields(req.valid.body);
  const cause = await Cause.create({ ...fields, slug: await uniqueSlug(fields.title) });
  res.status(201).json({ cause });
});

router.patch("/causes/:id", validate(idParamSchema, "params"), validate(updateCauseSchema), async (req, res) => {
  // The slug stays fixed after creation so existing links keep working
  const cause = await Cause.findByIdAndUpdate(req.valid.params.id, toCauseFields(req.valid.body), {
    returnDocument: "after",
    runValidators: true,
  });
  if (!cause) throw notFound("Cause not found.");
  res.json({ cause });
});

// Causes with donations are archived (hidden from the site, history kept);
// causes that never received a donation are removed completely.
router.delete("/causes/:id", validate(idParamSchema, "params"), async (req, res) => {
  const cause = await Cause.findById(req.valid.params.id);
  if (!cause) throw notFound("Cause not found.");

  if (await Donation.exists({ cause: cause._id })) {
    cause.isActive = false;
    await cause.save();
    return res.json({ cause, archived: true });
  }

  await cause.deleteOne();
  res.json({ deleted: true });
});

// ----- Donations -----

router.get("/donations", validate(pageQuerySchema, "query"), async (req, res) => {
  const { page, limit } = req.valid.query;

  const [donations, total] = await Promise.all([
    Donation.find()
      .select("+email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("cause", "slug title"),
    Donation.estimatedDocumentCount(),
  ]);

  res.json({
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    total,
    donations: donations.map((d) => ({
      id: d._id.toString(),
      reference: d.reference,
      amount: toEuros(d.amountCents),
      donorName: d.donorName,
      email: showEmail(d.email),
      isAnonymous: d.isAnonymous,
      registered: Boolean(d.user),
      message: d.message || undefined,
      createdAt: d.createdAt,
      cause: d.cause ? { slug: d.cause.slug, title: d.cause.title } : null,
    })),
  });
});

// ----- Contact messages -----

router.get("/messages", async (req, res) => {
  const messages = await Message.find().sort({ createdAt: -1 }).limit(100);
  res.json({
    messages: messages.map((m) => ({ ...m.toJSON(), email: showEmail(m.email) })),
  });
});

router.patch("/messages/:id", validate(idParamSchema, "params"), validate(messageStatusSchema), async (req, res) => {
  const message = await Message.findByIdAndUpdate(req.valid.params.id, { status: req.valid.body.status }, { returnDocument: "after" });
  if (!message) throw notFound("Message not found.");
  res.json({ message: { ...message.toJSON(), email: showEmail(message.email) } });
});

export default router;
