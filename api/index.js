// Vercel serverless entry point: every /api/* request is handled by the
// Express app (see the rewrites in vercel.json).
import { createApp } from "../server/src/app.js";

export default createApp();
