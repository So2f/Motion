import { eq } from "drizzle-orm";
import { getDatabase } from "../db/client";
import { proWaitlist } from "../db/schema";
import { createMemoryWaitlistStore, type WaitlistStore } from "./waitlist";

/**
 * The simulation is allowed in `next dev`, or when asked for explicitly outside Vercel production.
 * In production, a missing database is an error: nobody is told they joined when they did not.
 */
export function isSimulationAllowed(env = process.env): boolean {
  if (env.VERCEL_ENV === "production") return false;
  return env.NODE_ENV === "development" || env.WAITLIST_SIMULATION === "1";
}

// On globalThis, because the API route and the unsubscribe page are bundled apart and would
// otherwise each keep their own simulated list.
const shared = globalThis as typeof globalThis & {
  motionWaitlistMemory?: WaitlistStore;
};

/** Null when no store can be used: the caller answers "unavailable". */
export function getWaitlistStore(): WaitlistStore | null {
  const db = getDatabase();
  if (db) {
    return {
      simulated: false,
      async add(entry) {
        const inserted = await db
          .insert(proWaitlist)
          .values(entry)
          .onConflictDoNothing({ target: proWaitlist.email })
          .returning({ id: proWaitlist.id });
        return inserted.length > 0;
      },
      async removeByTokenHash(hash) {
        await db
          .delete(proWaitlist)
          .where(eq(proWaitlist.unsubscribeTokenHash, hash));
      },
    };
  }
  if (!isSimulationAllowed()) return null;
  shared.motionWaitlistMemory ??= createMemoryWaitlistStore();
  return shared.motionWaitlistMemory;
}
