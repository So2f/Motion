// Applies the SQL files of ./drizzle to the database in DATABASE_URL, each one once.
// Drizzle records what it applied in the table drizzle.__drizzle_migrations.
// Usage: npm run db:migrate (reads .env.local), never in the browser.
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local first (see .env.example).");
  process.exit(1);
}

await migrate(drizzle(neon(url)), { migrationsFolder: "./drizzle" });
console.log("Migrations applied.");
