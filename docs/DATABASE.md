# Database

Motion stores applications in the browser. The server database holds only what cannot live there:
today, the Motion Pro waiting list.

## Stack

- **Neon PostgreSQL**, free plan. Serverless Postgres, branches for previews.
- **Drizzle ORM** with the Neon HTTP driver (`drizzle-orm/neon-http`): no connection pool to manage
  in serverless functions, no generated client, no engine binary.
- Migrations are plain SQL files in `drizzle/`, applied by `npm run db:migrate`
  (`scripts/migrate.mjs`, Drizzle's own migrator). Drizzle records applied files in
  `drizzle.__drizzle_migrations`, so each runs once.

`drizzle-kit` (which generates migrations from the schema) is not installed: its esbuild install
step fails in the current workspace. The first migration is written by hand and mirrors
`src/server/db/schema.ts`. When `drizzle-kit` installs on your machine, it can take over migration
generation.

## Schema

`pro_waitlist`: `id` (uuid), `email` (unique, lower case, ≤ 254), `source` (`pricing` | `sync`),
`consent_at`, `unsubscribe_token_hash` (unique, SHA-256 hex), `created_at`.

No status column: unsubscribing deletes the row. Nothing else about the visitor is stored.

## Waiting list

- `POST /api/waitlist` validates on the server (Zod), normalises the address, ignores duplicates
  through the unique constraint, and answers 503 when no database answers. Success is never shown
  before the row exists.
- Protections: same-origin check, JSON only, 2 KB body limit, hidden honeypot field, 5 attempts per
  client and 10 minutes per server instance. A shared limit would need a shared store (or Vercel's
  firewall rules); not added in this phase.
- Unsubscribing: a 32-byte random token, shown once after joining, stored only as its hash. The
  link opens a confirmation page (`/liste-attente/desinscription`); only its button deletes, so a
  link scanner cannot unsubscribe anyone. It is idempotent and never shows an address.
- No email is sent: no provider is configured. To send the link by email later, add a provider
  (for example Resend or Postmark, both with free plans) and send `unsubscribePath` with the
  confirmation.
- Simulation: with no `DATABASE_URL`, `next dev` keeps entries in memory and the dialog says so.
  `WAITLIST_SIMULATION=1` allows it with `next start`. Never on Vercel production.

## Setting up Neon

1. Create a free account at https://neon.tech, then a project named `motion`. Pick the region
   **AWS Europe Central 1 (Frankfurt)**, close to French users. Postgres 17.
2. In the project dashboard, click **Connect**. Keep the default branch `main` and database
   `neondb`, tick **Connection pooling**, and copy the connection string. It starts with
   `postgresql://` and ends with `?sslmode=require`.
3. Locally: copy `.env.example` to `.env.local`, paste the string as `DATABASE_URL=...`. The file is
   ignored by Git.
4. Run `npm run db:migrate`. It prints `Migrations applied.` In Neon's **Tables** view,
   `pro_waitlist` appears.
5. On Vercel (when you decide to deploy): Project › Settings › Environment Variables, add
   `DATABASE_URL` for Production (and Preview if wanted). Alternatively, Vercel › Storage ›
   Neon creates the database and the variable for you. Then run `npm run db:migrate` once against
   that database.

The free plan is enough for a waiting list. Neon suspends idle databases, so the first request
after a pause can take a second.
