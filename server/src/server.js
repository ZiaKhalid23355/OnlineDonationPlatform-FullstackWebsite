// Local development entry point: `npm run dev` in /server
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

try {
  await connectDB();
  createApp().listen(env.port, () => {
    console.log(`API running on http://localhost:${env.port}/api`);
  });
} catch (error) {
  console.error("Could not start the server:", error.message);
  process.exit(1);
}
