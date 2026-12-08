import "dotenv/config";
import { seedDatabase } from "./seed";
import { pool } from "./index";

async function main() {
  console.log("Starting seed...");
  try {
    const res = await seedDatabase();
    console.log("Seed result:", res);
  } catch (err) {
    console.error("Seed failed:", err);
  } finally {
    await pool.end();
  }
}

main();
