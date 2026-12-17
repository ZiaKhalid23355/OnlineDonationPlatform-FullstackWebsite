// `npm run seed` loads the demo data into an empty database.
// `npm run seed -- --reset` wipes the database first.
import { connectDB, disconnectDB } from "../config/db.js";
import { resetDemoData, seedDemoData } from "./seedDemoData.js";

const reset = process.argv.includes("--reset");

try {
  await connectDB();
  const result = reset ? await resetDemoData() : await seedDemoData();
  console.log(result.seeded ? `Seeded ${result.causes} causes and ${result.donations} donations.` : "Database already has data. Use --reset to start over.");
} catch (error) {
  console.error("Seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
