import { describe, expect, it } from "vitest";
import { isSimulationAllowed } from "./store";
import {
  createMemoryWaitlistStore,
  createRateLimiter,
  hashToken,
  joinRequestSchema,
  joinWaitlist,
  leaveWaitlist,
  tokenSchema,
} from "./waitlist";

const NOW = new Date("2026-12-15T10:00:00Z");
const request = (email: string, extra: object = {}) =>
  joinRequestSchema.parse({ email, source: "pricing", ...extra });

describe("waiting list requests", () => {
  it("normalises the address", () => {
    expect(request("  Camille.Dupont@Exemple.FR ").email).toBe(
      "camille.dupont@exemple.fr",
    );
  });

  it.each(["", "camille", "camille@", "@exemple.fr", "a b@exemple.fr"])(
    "refuses %j",
    (email) => {
      expect(
        joinRequestSchema.safeParse({ email, source: "pricing" }).success,
      ).toBe(false);
    },
  );

  it("refuses long addresses and unknown sources", () => {
    const long = `${"a".repeat(250)}@exemple.fr`;
    expect(joinRequestSchema.safeParse({ email: long, source: "pricing" }).success).toBe(false);
    expect(joinRequestSchema.safeParse({ email: "a@exemple.fr", source: "ads" }).success).toBe(false);
  });
});

describe("joining and leaving", () => {
  it("adds an address once, whatever its case", async () => {
    const store = createMemoryWaitlistStore();
    const first = await joinWaitlist(store, request("a@exemple.fr"), NOW);
    const second = await joinWaitlist(store, request("A@Exemple.fr"), NOW);
    expect(first.status).toBe("joined");
    expect(second).toEqual({ status: "already", simulated: true });
  });

  it("gives an unpredictable token and keeps only its hash", async () => {
    const store = createMemoryWaitlistStore();
    const saved: string[] = [];
    const spy = { ...store, add: async (entry: Parameters<typeof store.add>[0]) => {
      saved.push(entry.unsubscribeTokenHash);
      return store.add(entry);
    } };
    const a = await joinWaitlist(spy, request("a@exemple.fr"), NOW);
    const b = await joinWaitlist(spy, request("b@exemple.fr"), NOW);
    if (a.status !== "joined" || b.status !== "joined") throw new Error();
    expect(a.unsubscribeToken).not.toBe(b.unsubscribeToken);
    expect(tokenSchema.safeParse(a.unsubscribeToken).success).toBe(true);
    expect(saved).toEqual([hashToken(a.unsubscribeToken), hashToken(b.unsubscribeToken)]);
    expect(saved).not.toContain(a.unsubscribeToken);
  });

  it("removes the right address, and does it again without error", async () => {
    const store = createMemoryWaitlistStore();
    const a = await joinWaitlist(store, request("a@exemple.fr"), NOW);
    await joinWaitlist(store, request("b@exemple.fr"), NOW);
    if (a.status !== "joined") throw new Error();
    await leaveWaitlist(store, a.unsubscribeToken);
    await leaveWaitlist(store, a.unsubscribeToken);
    await leaveWaitlist(store, "not-a-token");
    expect((await joinWaitlist(store, request("a@exemple.fr"), NOW)).status).toBe("joined");
    expect((await joinWaitlist(store, request("b@exemple.fr"), NOW)).status).toBe("already");
  });

  it("saves nothing when the hidden field is filled", async () => {
    const store = createMemoryWaitlistStore();
    const bot = await joinWaitlist(store, request("a@exemple.fr", { website: "x" }), NOW);
    expect(bot).toEqual({ status: "ignored" });
    expect((await joinWaitlist(store, request("a@exemple.fr"), NOW)).status).toBe("joined");
  });
});

describe("protections", () => {
  it("limits attempts per client and window", () => {
    const allow = createRateLimiter(2, 1000);
    expect(allow("x", 0)).toBe(true);
    expect(allow("x", 10)).toBe(true);
    expect(allow("x", 20)).toBe(false);
    expect(allow("y", 20)).toBe(true);
    expect(allow("x", 1015)).toBe(true);
  });

  it("never simulates in Vercel production", () => {
    expect(isSimulationAllowed({ NODE_ENV: "development" })).toBe(true);
    expect(isSimulationAllowed({ NODE_ENV: "production" })).toBe(false);
    expect(isSimulationAllowed({ NODE_ENV: "production", WAITLIST_SIMULATION: "1" })).toBe(true);
    expect(
      isSimulationAllowed({ NODE_ENV: "production", VERCEL_ENV: "production", WAITLIST_SIMULATION: "1" }),
    ).toBe(false);
  });
});
