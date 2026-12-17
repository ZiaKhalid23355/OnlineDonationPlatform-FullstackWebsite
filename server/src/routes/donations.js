import { Router } from "express";
import mongoose from "mongoose";
import Cause from "../models/Cause.js";
import Donation from "../models/Donation.js";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { donationSchema } from "../validation/schemas.js";
import { badRequest, notFound } from "../utils/httpError.js";
import { toCents, toEuros } from "../utils/money.js";
import { makeReference } from "../utils/reference.js";

const router = Router();

function receipt(donation, cause) {
  return {
    reference: donation.reference,
    amount: toEuros(donation.amountCents),
    currency: donation.currency,
    donorName: donation.isAnonymous ? "Anonymous" : donation.donorName,
    message: donation.message || undefined,
    createdAt: donation.createdAt,
    cause: { slug: cause.slug, title: cause.title, image: cause.image },
  };
}

// Demo checkout: no payment provider and no card details. The donation is
// recorded and the cause total updated together in one transaction, so the
// two can never disagree (e.g. if the server crashes halfway).
router.post("/", writeLimiter, validate(donationSchema), async (req, res) => {
  const input = req.valid.body;
  const amountCents = toCents(input.amount);

  // Signed-in donors get the donation linked to their account
  const user = req.user ? await User.findById(req.user.id) : null;
  // Guests must give a name unless they give anonymously; accounts already have one
  if (!input.isAnonymous && !input.donorName && !user) {
    throw badRequest("Some fields need attention.", { donorName: "Add your name, or choose to give anonymously." });
  }
  const donorName = input.donorName ?? user?.name ?? "Anonymous";
  const email = input.email ?? user?.email;

  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const cause = await Cause.findOneAndUpdate(
        { slug: input.causeSlug, isActive: true },
        { $inc: { raisedCents: amountCents, donationCount: 1 } },
        { returnDocument: "after", session }
      );
      if (!cause) throw notFound("This cause is no longer accepting donations.");

      const [donation] = await Donation.create(
        [
          {
            cause: cause._id,
            user: user?._id,
            amountCents,
            donorName,
            email,
            isAnonymous: input.isAnonymous,
            message: input.message,
            reference: makeReference(),
          },
        ],
        { session }
      );
      result = { donation, cause };
    });

    res.status(201).json({ receipt: receipt(result.donation, result.cause), cause: result.cause });
  } finally {
    await session.endSession();
  }
});

router.get("/receipt/:reference", async (req, res) => {
  const reference = String(req.params.reference).toUpperCase();
  if (!/^DEMO-[A-Z0-9]{8}$/.test(reference)) throw notFound("Receipt not found.");

  const donation = await Donation.findOne({ reference }).populate("cause", "slug title image");
  if (!donation || !donation.cause) throw notFound("Receipt not found.");

  res.json({ receipt: receipt(donation, donation.cause) });
});

// The signed-in donor's own giving history and totals
router.get("/mine", requireAuth, async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user.id);

  const [donations, [totals]] = await Promise.all([
    Donation.find({ user: userId }).sort({ createdAt: -1 }).limit(200).populate("cause", "slug title image category"),
    Donation.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalCents: { $sum: "$amountCents" },
          count: { $sum: 1 },
          causes: { $addToSet: "$cause" },
        },
      },
    ]),
  ]);

  res.json({
    summary: {
      totalGiven: toEuros(totals?.totalCents ?? 0),
      donationCount: totals?.count ?? 0,
      causesSupported: totals?.causes.length ?? 0,
    },
    donations: donations
      .filter((d) => d.cause)
      .map((d) => ({
        id: d._id.toString(),
        reference: d.reference,
        amount: toEuros(d.amountCents),
        isAnonymous: d.isAnonymous,
        message: d.message || undefined,
        createdAt: d.createdAt,
        cause: { slug: d.cause.slug, title: d.cause.title, image: d.cause.image, category: d.cause.category },
      })),
  });
});

export default router;
