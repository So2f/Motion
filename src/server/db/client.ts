import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export type Database = ReturnType<typeof drizzle<typeof schema>>;

let database: Database | null = null;

/**
 * The Neon database, over HTTP: no connection to keep open, which suits serverless functions.
 * Null when DATABASE_URL is not set, so callers decide what that means for them.
 */
export function getDatabase(): Database | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  database ??= drizzle(neon(url), { schema });
  return database;
}
