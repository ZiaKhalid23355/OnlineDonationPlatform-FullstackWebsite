// Demo data for the public deployment: demo accounts, the 15 causes and a
// realistic history of donations. Uses a fixed random seed, so every reset
// produces exactly the same data.
import bcrypt from "bcryptjs";
import Cause from "../models/Cause.js";
import Donation from "../models/Donation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { makeReference } from "../utils/reference.js";
import { toCents } from "../utils/money.js";
import { DEMO_ACCOUNTS } from "./demoAccounts.js";
import { SEED_CAUSES } from "./causes.js";

// Small deterministic random number generator (mulberry32)
function createRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = ["Maria", "Luca", "Aisha", "Daniel", "Sofia", "Omar", "Elena", "James", "Priya", "Mateo", "Hannah", "Yusuf", "Chloe", "Arjun", "Nina", "Karl", "Leila", "Tomás", "Grace", "Ravi", "Emma", "Samir", "Julia", "Kenji", "Amara", "Noah", "Zara", "Pavel", "Ines", "David"];
const LAST = "ABCDEFGHJKLMNPRSTVWZ";
const GIFTS = [5, 10, 10, 15, 20, 20, 25, 25, 30, 40, 50, 50, 50, 75, 100, 100, 150, 200, 250, 500];
const MESSAGES = [
  "Keep up the amazing work!",
  "In memory of my grandmother.",
  "Happy to help, every bit counts.",
  "From our office team.",
  "Thank you for being so transparent about where the money goes.",
  "Small gift, big hopes.",
  "For a better future.",
];
// How far along each cause is (share of its goal already raised)
const PROGRESS = [0.82, 0.64, 0.41, 1.06, 0.93, 0.37, 0.55, 0.71, 0.29, 1.12, 0.78, 0.22, 0.6, 0.47, 0.68];

const DAY = 24 * 60 * 60 * 1000;

function buildDonations(causes, demoDonor, random, now) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  const donations = [];

  causes.forEach((cause, index) => {
    const target = cause.goalCents * PROGRESS[index % PROGRESS.length];
    let raised = 0;

    while (raised < target) {
      const amountCents = toCents(pick(GIFTS));
      // Skew dates toward recent months, so the trend chart shows growth
      const daysAgo = Math.floor(300 * random() ** 1.6);
      const createdAt = new Date(now - daysAgo * DAY - Math.floor(random() * DAY));
      const isAnonymous = random() < 0.18;

      donations.push({
        cause: cause._id,
        amountCents,
        donorName: `${pick(FIRST)} ${pick(LAST.split(""))}.`,
        isAnonymous,
        message: random() < 0.15 ? pick(MESSAGES) : undefined,
        reference: makeReference(),
        createdAt,
        updatedAt: createdAt,
      });
      raised += amountCents;
    }
  });

  // A few gifts from the shared demo donor, so "My donations" isn't empty
  [0, 1, 8, 10, 14].forEach((causeIndex, i) => {
    const createdAt = new Date(now - (12 + i * 37) * DAY);
    donations.push({
      cause: causes[causeIndex]._id,
      user: demoDonor._id,
      amountCents: toCents([25, 50, 30, 20, 100][i]),
      donorName: demoDonor.name,
      email: demoDonor.email,
      isAnonymous: false,
      reference: makeReference(),
      createdAt,
      updatedAt: createdAt,
    });
  });

  return donations;
}

export async function ensureDemoUsers() {
  const passwordHash = await bcrypt.hash(env.demoPassword, 10);
  const users = {};
  for (const [key, account] of Object.entries(DEMO_ACCOUNTS)) {
    users[key] = await User.findOneAndUpdate(
      { email: account.email },
      { $setOnInsert: { ...account, passwordHash } },
      { upsert: true, returnDocument: "after" }
    );
  }
  return users;
}

export async function seedDemoData({ now = Date.now() } = {}) {
  const users = await ensureDemoUsers();

  // Already seeded: leave existing data alone
  if (await Cause.estimatedDocumentCount()) return { seeded: false };

  let causes;
  try {
    causes = await Cause.insertMany(
      SEED_CAUSES.map(({ goal, ...cause }, i) => ({
        ...cause,
        goalCents: toCents(goal),
        createdAt: new Date(now - (320 - i * 9) * DAY),
      }))
    );
  } catch (error) {
    // Another server instance seeded at the same moment; that's fine
    if (error?.code === 11000) return { seeded: false };
    throw error;
  }

  const donations = buildDonations(causes, users.donor, createRandom(2027), now);
  await Donation.insertMany(donations, { timestamps: false });

  // Keep each cause's running totals equal to the sum of its donations
  const totals = new Map();
  for (const d of donations) {
    const t = totals.get(String(d.cause)) ?? { raisedCents: 0, donationCount: 0 };
    t.raisedCents += d.amountCents;
    t.donationCount += 1;
    totals.set(String(d.cause), t);
  }
  await Cause.bulkWrite(
    causes.map((c) => ({ updateOne: { filter: { _id: c._id }, update: { $set: totals.get(String(c._id)) } } }))
  );

  await Message.insertMany([
    {
      name: "Maria Camilleri",
      email: "maria@example.com",
      subject: "Volunteering at the next clean-up",
      body: "Hi! I'd love to volunteer at the next city clean-up day. Do I need to register in advance?",
    },
    {
      name: "Daniel Okafor",
      email: "daniel@example.com",
      subject: "Corporate matching",
      body: "Our company matches employee donations. Can you send the details we need to set up matching?",
      status: "read",
    },
  ]);

  return { seeded: true, causes: causes.length, donations: donations.length };
}

// Used by the daily reset: wipe everything and start again from the seed
export async function resetDemoData() {
  await Promise.all([Donation.deleteMany({}), Message.deleteMany({}), Cause.deleteMany({}), User.deleteMany({})]);
  return seedDemoData();
}
