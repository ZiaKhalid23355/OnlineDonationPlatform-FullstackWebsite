import { Router } from "express";
import Cause, { CATEGORIES } from "../models/Cause.js";
import Donation from "../models/Donation.js";
import { validate } from "../middleware/validate.js";
import { causeQuerySchema } from "../validation/schemas.js";
import { notFound } from "../utils/httpError.js";
import { publicDonation } from "../utils/publicDonation.js";

const router = Router();

const SORTS = {
  featured: { featured: -1, raisedCents: -1 },
  "most-funded": { raisedCents: -1 },
  newest: { createdAt: -1 },
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", validate(causeQuerySchema, "query"), async (req, res) => {
  const { category, q, sort } = req.valid.query;

  const filter = { isActive: true };
  if (category) filter.category = category;
  if (q) filter.title = { $regex: escapeRegex(q), $options: "i" };

  let causes;
  if (sort === "closest-to-goal") {
    // Sort by % funded, which isn't a stored field, so compute it in the query
    const docs = await Cause.aggregate([
      { $match: filter },
      { $addFields: { progress: { $divide: ["$raisedCents", "$goalCents"] } } },
      { $sort: { progress: -1 } },
    ]);
    causes = docs.map((doc) => Cause.hydrate(doc));
  } else {
    causes = await Cause.find(filter).sort(SORTS[sort]);
  }

  res.json({ causes, categories: CATEGORIES });
});

router.get("/:slug", async (req, res) => {
  const cause = await Cause.findOne({ slug: req.params.slug, isActive: true });
  if (!cause) throw notFound("We couldn't find that cause.");

  const recent = await Donation.find({ cause: cause._id }).sort({ createdAt: -1 }).limit(8);

  res.json({ cause, recentDonations: recent.map((d) => publicDonation(d)) });
});

export default router;
