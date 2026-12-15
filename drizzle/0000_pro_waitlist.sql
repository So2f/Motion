-- Motion Pro waiting list. Mirrors src/server/db/schema.ts: change both together.
CREATE TABLE IF NOT EXISTS "pro_waitlist" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"source" text NOT NULL,
	"consent_at" timestamp with time zone NOT NULL,
	"unsubscribe_token_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pro_waitlist_email_unique" UNIQUE("email"),
	CONSTRAINT "pro_waitlist_unsubscribe_token_hash_unique" UNIQUE("unsubscribe_token_hash"),
	CONSTRAINT "pro_waitlist_source_check" CHECK ("source" IN ('pricing', 'sync')),
	CONSTRAINT "pro_waitlist_email_check" CHECK ("email" = lower(btrim("email")) AND length("email") <= 254)
);
