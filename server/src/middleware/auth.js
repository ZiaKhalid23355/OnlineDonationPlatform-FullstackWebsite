// Authentication with a JWT stored in an httpOnly cookie.
// httpOnly means page JavaScript can't read the token, so an XSS bug
// can't steal it (unlike localStorage). SameSite=Lax stops other sites
// from sending it along with forged form posts.
import jwt from "jsonwebtoken";
import { env, getJwtSecret } from "../config/env.js";
import { forbidden, unauthorized } from "../utils/httpError.js";

export const AUTH_COOKIE = "odp_token";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, name: user.name }, getJwtSecret(), {
    expiresIn: env.jwtExpiresIn,
  });
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: SEVEN_DAYS_MS,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, { httpOnly: true, secure: env.isProduction, sameSite: "lax", path: "/" });
}

// Reads the cookie if there is one. Never blocks the request: routes that
// work for guests too (like donating) can still see who is signed in.
export function loadUser(req, res, next) {
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) return next();

  try {
    const payload = jwt.verify(token, getJwtSecret());
    req.user = { id: payload.sub, role: payload.role, name: payload.name };
  } catch {
    // Expired or tampered token: treat as signed out and clear it
    clearAuthCookie(res);
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return next(unauthorized());
  next();
}

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return next(unauthorized());
  if (!roles.includes(req.user.role)) return next(forbidden());
  next();
};
