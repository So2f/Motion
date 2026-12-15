import { describe, expect, it } from "vitest";
import {
  SYNC_DURATIONS,
  SYNC_PHASES,
  SYNC_SCENARIOS,
  advanceSync,
  nextScenario,
} from "./sync-scenarios";

describe("Motion Sync scenarios", () => {
  it("never plays the same email twice in a row, and reaches every one", () => {
    for (let current = 0; current < SYNC_SCENARIOS.length; current++) {
      const reachable = new Set<number>();
      for (const random of [0, 0.2, 0.4, 0.6, 0.8, 0.999]) {
        const next = nextScenario(current, random);
        expect(next).not.toBe(current);
        expect(next).toBeGreaterThanOrEqual(0);
        expect(next).toBeLessThan(SYNC_SCENARIOS.length);
        reachable.add(next);
      }
      expect(reachable.size).toBe(SYNC_SCENARIOS.length - 1);
    }
  });

  it("plays each phase once, in order, in 7 seconds", () => {
    let state = { scenario: 0, phase: "email" as const } as Parameters<
      typeof advanceSync
    >[0];
    const seen = [state.phase];
    for (let step = 1; step < SYNC_PHASES.length; step++) {
      state = advanceSync(state, 0.5);
      seen.push(state.phase);
    }
    expect(seen).toEqual([...SYNC_PHASES]);
    expect(Object.values(SYNC_DURATIONS).reduce((a, b) => a + b)).toBe(7000);
    expect(advanceSync(state, 0.5).phase).toBe("email");
  });

  it("keeps every scenario consistent", () => {
    for (const { from, to, notice, jobTitle, excerpt } of SYNC_SCENARIOS) {
      expect(from === null).toBe(notice.startsWith("Nouvelle candidature"));
      if (to.outcome) expect(from?.outcome).toBeUndefined();
      expect(jobTitle.length).toBeGreaterThan(0);
      expect(excerpt.length).toBeLessThan(140);
    }
  });
});
