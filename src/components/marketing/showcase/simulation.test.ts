import { describe, expect, it } from "vitest";
import { STAGES } from "@/domain/application";
import {
  INITIAL_SIMULATION,
  advance,
  phaseDuration,
  type Simulation,
} from "./simulation";

function play(
  phases: number,
  check: (before: Simulation, after: Simulation) => void,
) {
  let state = INITIAL_SIMULATION;
  for (let i = 0; i < phases; i++) {
    const next = advance(state);
    check(state, next);
    state = next;
  }
  return state;
}

describe("showcase simulation", () => {
  it("starts by moving the Maison Pivoine application to the interview stage", () => {
    let state = INITIAL_SIMULATION;
    while (state.phase !== "updated") state = advance(state);
    const moved = state.applications.find(
      (a) => a.company === "Maison Pivoine",
    );
    expect(moved).toMatchObject({ id: 0, stage: "interview" });
  });

  it("stays coherent and bounded over several hours", () => {
    const kinds = new Set<string>();
    const final = play(10_000, (before, after) => {
      const ids = after.applications.map((a) => a.id);
      expect(new Set(ids).size).toBe(ids.length);
      const companies = after.applications.map((a) => a.company);
      expect(new Set(companies).size).toBe(companies.length);
      for (const stage of STAGES) {
        const size = after.applications.filter((a) => a.stage === stage).length;
        expect(size).toBeLessThanOrEqual(3);
      }
      for (const a of after.applications) {
        expect(a.sentOn === null).toBe(a.stage === "saved");
        const previous = before.applications.find((b) => b.id === a.id);
        if (previous) {
          expect(STAGES.indexOf(a.stage)).toBeGreaterThanOrEqual(
            STAGES.indexOf(previous.stage),
          );
        }
      }
      if (after.phase === "updated") kinds.add(after.event!.kind);
    });
    expect(kinds.size).toBe(6);
    expect(final.count).toBe(2000);
  });

  it("changes only the application of the current event", () => {
    play(500, (before, after) => {
      const changed = after.applications.filter(
        (a) =>
          before.applications.find((b) => b.id === a.id)?.stage !== a.stage,
      );
      const expected =
        after.phase === "updated" ? [after.event!.applicationId] : [];
      expect(changed.map((a) => a.id)).toEqual(expected);
    });
  });

  it("leaves between 7 and 12 seconds from one event to the next", () => {
    let elapsed = 0;
    play(200, (before, after) => {
      elapsed += phaseDuration(before);
      if (after.phase !== "received") return;
      if (after.count > 1) {
        expect(elapsed).toBeGreaterThanOrEqual(7000);
        expect(elapsed).toBeLessThanOrEqual(12_000);
      }
      elapsed = 0;
    });
  });
});
