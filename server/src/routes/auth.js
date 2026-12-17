import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { DEMO_ACCOUNTS } from "../seed/demoAccounts.js";
import { clearAuthCookie, setAuthCookie, signToken } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { demoLoginSchema, loginSchema, registerSchema } from "../validation/schemas.js";
import { conflict, notFound, unauthorized } from "../utils/httpError.js";

const router = Router();

// Same response time whether or not the email exists, so attackers can't
// discover registered emails by timing the login endpoint.
const DUMMY_HASH = bcrypt.hashSync("timing-safe-placeholder", 10);

function signIn(res, user) {
  setAuthCookie(res, signToken(user));
  res.json({ user });
}

router.post("/register", authLimiter, validate(registerSchema), async (req, res) => {
  const { name, email, password } = req.valid.body;

  if (await User.exists({ email })) throw conflict("An account with this email already exists.");

  // Role is never taken from the request: everyone who signs up is a donor
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10), role: "donor" });
  res.status(201);
  signIn(res, user);
});

router.post("/login", authLimiter, validate(loginSchema), async (req, res) => {
  const { email, password } = req.valid.body;
  const user = await User.findOne({ email }).select("+passwordHash");

  const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !passwordOk) throw unauthorized("Incorrect email or password.");

  signIn(res, user);
});

// One-click sign-in for the public demo. Disabled unless DEMO_MODE=true.
router.post("/demo", authLimiter, validate(demoLoginSchema), async (req, res) => {
  if (!env.demoMode) throw notFound("Route not found.");

  const account = DEMO_ACCOUNTS[req.valid.body.role];
  const user = await User.findOne({ email: account.email });
  if (!user) throw notFound("The demo account is not set up yet. Run the seed script.");

  signIn(res, user);
});

router.post("/logout", (req, res) => {
  clearAuthCookie(res);
  res.status(204).end();
});

// Who is signed in. Signed out is a normal answer here, not an error.
router.get("/me", async (req, res) => {
  const user = req.user ? await User.findById(req.user.id) : null;
  if (req.user && !user) clearAuthCookie(res); // account no longer exists
  res.json({ user });
});

export default router;
