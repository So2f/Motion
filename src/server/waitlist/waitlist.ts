import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";

export const WAITLIST_SOURCES = ["pricing", "sync"] as const;
export type WaitlistSource = (typeof WAITLIST_SOURCES)[number];

/**
 * What the form sends. `website` is a field hidden from people: a bot that fills it is turned
 * away without being told.
 */
export const joinRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .pipe(z.email()),
  source: z.enum(WAITLIST_SOURCES),
  website: z.string().max(200).optional(),
});
export type JoinRequest = z.infer<typeof joinRequestSchema>;

/** 32 random bytes: about 10^77 possibilities, out of reach of guessing. */
export function createUnsubscribeToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/** A token as it can appear in a link: anything else is refused before reaching the database. */
export const tokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

export type NewEntry = {
  email: string;
  source: WaitlistSource;
  consentAt: Date;
  unsubscribeTokenHash: string;
};

/** Where entries live. The real one is Neon; the simulated one exists only for development. */
export interface WaitlistStore {
  readonly simulated: boolean;
  /** False when the address is already on the list: nothing is changed. */
  add(entry: NewEntry): Promise<boolean>;
  /** Deletes the entry with this token hash, if any. */
  removeByTokenHash(hash: string): Promise<void>;
}

export type JoinResult =
  | { status: "joined"; unsubscribeToken: string; simulated: boolean }
  | { status: "already"; simulated: boolean }
  | { status: "ignored" };

export async function joinWaitlist(
  store: WaitlistStore,
  request: JoinRequest,
  now: Date,
): Promise<JoinResult> {
  if (request.website) return { status: "ignored" };
  const unsubscribeToken = createUnsubscribeToken();
  const added = await store.add({
    email: request.email,
    source: request.source,
    consentAt: now,
    unsubscribeTokenHash: hashToken(unsubscribeToken),
  });
  return added
    ? { status: "joined", unsubscribeToken, simulated: store.simulated }
    : { status: "already", simulated: store.simulated };
}

/** The same answer whether or not the token matched: it never tells who is on the list. */
export async function leaveWaitlist(
  store: WaitlistStore,
  token: string,
): Promise<void> {
  if (!tokenSchema.safeParse(token).success) return;
  await store.removeByTokenHash(hashToken(token));
}

/** Development only: entries live in memory and vanish when the server restarts. */
export function createMemoryWaitlistStore(): WaitlistStore {
  const entries = new Map<string, NewEntry>();
  return {
    simulated: true,
    async add(entry) {
      if (entries.has(entry.email)) return false;
      entries.set(entry.email, entry);
      return true;
    },
    async removeByTokenHash(hash) {
      for (const [email, entry] of entries) {
        if (entry.unsubscribeTokenHash === hash) entries.delete(email);
      }
    },
  };
}

/**
 * At most `limit` attempts per key and window, per server instance. It slows a single client
 * down; a shared limit would need a shared store, which this phase does not add.
 */
export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (key: string, now: number): boolean => {
    const recent = (hits.get(key) ?? []).filter((at) => now - at < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 10_000) hits.clear();
    return true;
  };
}
