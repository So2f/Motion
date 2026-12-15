import { sql } from "drizzle-orm";
import { check, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * People who asked to hear when Motion Pro launches. Nothing else: no name, no IP address, no
 * tracking. The unsubscribe token is stored hashed, so a leak of this table cannot unsubscribe
 * anyone, and the email is never needed to unsubscribe.
 */
// Mirrored by drizzle/0000_pro_waitlist.sql: change both together.
export const proWaitlist = pgTable(
  "pro_waitlist",
  {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Trimmed and lower-cased: one address, one row. */
  email: text("email").notNull().unique(),
  /** Which button the visitor used: "pricing" or "sync". */
  source: text("source").notNull(),
  /** When the visitor submitted the form, which is their consent to be told about the launch. */
  consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
  /** SHA-256 of the unsubscribe token, in hex. */
  unsubscribeTokenHash: text("unsubscribe_token_hash").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  },
  (table) => [
    check("pro_waitlist_source_check", sql`${table.source} IN ('pricing', 'sync')`),
    check(
      "pro_waitlist_email_check",
      sql`${table.email} = lower(btrim(${table.email})) AND length(${table.email}) <= 254`,
    ),
  ],
);

export type ProWaitlistRow = typeof proWaitlist.$inferSelect;
