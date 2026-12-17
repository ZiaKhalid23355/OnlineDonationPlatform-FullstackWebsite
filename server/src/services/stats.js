// Impact numbers, computed from the real donation records (no hardcoded
// figures). Used by the public Impact page and the admin overview.
import Cause from "../models/Cause.js";
import Donation from "../models/Donation.js";
import { toEuros } from "../utils/money.js";
import { publicDonation } from "../utils/publicDonation.js";

function lastMonths(count, now = new Date()) {
  const months = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    months.push(d.toISOString().slice(0, 7)); // "2026-12"
  }
  return months;
}

export async function getImpactStats({ months = 12 } = {}) {
  const monthKeys = lastMonths(months);
  const since = new Date(`${monthKeys[0]}-01T00:00:00Z`);

  const [[totals], byCategory, byMonth, topCauses, causesFunded, recent] = await Promise.all([
    Donation.aggregate([
      {
        $group: {
          _id: null,
          totalCents: { $sum: "$amountCents" },
          count: { $sum: 1 },
          // A donor is a signed-in account, or else an email, or else a name
          donors: { $addToSet: { $ifNull: ["$user", { $ifNull: ["$email", "$donorName"] }] } },
        },
      },
    ]),
    Donation.aggregate([
      { $lookup: { from: "causes", localField: "cause", foreignField: "_id", as: "cause" } },
      { $unwind: "$cause" },
      { $group: { _id: "$cause.category", totalCents: { $sum: "$amountCents" }, count: { $sum: 1 } } },
      { $sort: { totalCents: -1 } },
    ]),
    Donation.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          totalCents: { $sum: "$amountCents" },
          count: { $sum: 1 },
        },
      },
    ]),
    Cause.find({ isActive: true }).sort({ raisedCents: -1 }).limit(5),
    Cause.countDocuments({ $expr: { $gte: ["$raisedCents", "$goalCents"] } }),
    Donation.find().sort({ createdAt: -1 }).limit(8).populate("cause", "slug title"),
  ]);

  const monthMap = new Map(byMonth.map((m) => [m._id, m]));

  return {
    totals: {
      raised: toEuros(totals?.totalCents ?? 0),
      donations: totals?.count ?? 0,
      donors: totals?.donors.length ?? 0,
      averageGift: totals?.count ? toEuros(Math.round(totals.totalCents / totals.count)) : 0,
      causesFullyFunded: causesFunded,
    },
    byCategory: byCategory.map((c) => ({ category: c._id, raised: toEuros(c.totalCents), donations: c.count })),
    byMonth: monthKeys.map((month) => ({
      month,
      raised: toEuros(monthMap.get(month)?.totalCents ?? 0),
      donations: monthMap.get(month)?.count ?? 0,
    })),
    topCauses: topCauses.map((c) => ({
      slug: c.slug,
      title: c.title,
      category: c.category,
      raised: toEuros(c.raisedCents),
      goal: toEuros(c.goalCents),
    })),
    recentDonations: recent.filter((d) => d.cause).map((d) => publicDonation(d, d.cause)),
  };
}
