import { describe, expect, it } from "vitest";
import {
  applicationSchema,
  createApplication,
  updateApplication,
  type Application,
  type ApplicationInput,
} from "@/domain/application";
import { EXAM_CASES } from "./corpus/exam";
import { TUNING_CASES } from "./corpus/tuning";
import { evaluate } from "./evaluate";
import { extract, type Extraction } from "./extract";
import { findApplication, propose } from "./propose";
import { toPlainText } from "./text";

let id = 0;
const at = (day: string) => ({
  now: new Date(`${day}T12:00:00Z`),
  newId: () => `id-${id++}`,
});
const make = (
  fields: Partial<ApplicationInput> = {},
  day = "2026-12-01",
): Application =>
  createApplication(
    {
      jobTitle: "Développeur·se front-end",
      company: "Brumaire Labs",
      stage: "applied",
      outcome: null,
      appliedOn: "2026-12-01",
      jobUrl: null,
      salary: null,
      recruiter: null,
      notes: null,
      priority: "medium",
      ...fields,
    },
    0,
    at(day),
  );
const read = (fields: Partial<Extraction> = {}): Extraction => ({
  category: "received",
  company: { value: "Brumaire Labs", sure: true },
  jobTitle: { value: "Développeuse frontend", sure: true },
  ...fields,
});
const proposeFor = (
  extraction: Extraction,
  applications: Application[],
  day = "2026-12-10",
) =>
  propose(
    extraction,
    findApplication(extraction, applications),
    new Date(`${day}T12:00:00Z`),
    day,
  );

describe("synthetic corpora", () => {
  it("reads every tuning email correctly", () => {
    expect(evaluate(TUNING_CASES).errors).toEqual([]);
  });

  // First and only measured run, kept as a floor. See docs/EXTRACTION.md.
  it("does not regress on the exam", () => {
    const report = evaluate(EXAM_CASES);
    expect(report.categoryCorrect).toBeGreaterThanOrEqual(35);
    expect(report.companyCorrect).toBeGreaterThanOrEqual(34);
    expect(report.jobTitleCorrect).toBeGreaterThanOrEqual(33);
    expect(report.autoCreated).toBeGreaterThanOrEqual(7);
    expect(report.autoCreatedCorrect).toBe(report.autoCreated);
    expect(report.falseAlarms).toBe(0);
  });
});

describe("untrusted content", () => {
  it("drops markup, scripts, quoted replies and suggested jobs", () => {
    expect(
      toPlainText("<p>Bonjour&nbsp;!</p><script>alert(1)</script><p>Merci</p>"),
    ).toBe("Bonjour !\nMerci");
    expect(
      toPlainText("Merci\n\nLe 3 déc. 2026, Alix a écrit :\n> refus"),
    ).toBe("Merci");
    expect(toPlainText("Envoyée\nOffres similaires\nAutre poste")).toBe(
      "Envoyée",
    );
  });

  it("survives empty, odd and huge emails quickly", () => {
    expect(extract({ from: "", subject: "", body: "" })).toBeNull();
    const start = performance.now();
    for (const chunk of [
      "<",
      "&#99999999;",
      "poste de ",
      "the role ",
      "candidature a ",
      "« ",
      "chez A",
      " \n",
    ]) {
      extract({
        from: "a".repeat(5000),
        subject: chunk.repeat(5000),
        body: `candidature ${chunk.repeat(50_000)}`,
      });
    }
    expect(performance.now() - start).toBeLessThan(3000);
  });
});

describe("linking an email to an application", () => {
  it("creates an application dated like the email when none matches", () => {
    expect(proposeFor(read(), [])).toEqual({
      kind: "create",
      progress: { stage: "applied", outcome: null },
      appliedOn: "2026-12-10",
      sure: true,
    });
  });

  it("asks when a field is uncertain, or when the first email seen is not a confirmation", () => {
    expect(proposeFor(read({ jobTitle: null }), [])).toMatchObject({
      kind: "create",
      sure: false,
    });
    expect(proposeFor(read({ category: "interview" }), [])).toMatchObject({
      kind: "create",
      appliedOn: null,
      sure: false,
    });
  });

  it("recognizes the same job despite gender forms and spelling", () => {
    const application = make();
    expect(
      findApplication(read(), [make({ company: "Autre" }), application]),
    ).toEqual({ application, sure: true });
  });

  it("keeps two different jobs at the same company apart", () => {
    const extraction = read({ jobTitle: { value: "Comptable", sure: true } });
    expect(findApplication(extraction, [make()]).application).toBeNull();
  });

  it("asks when several open applications could match", () => {
    const applications = [make(), make({ jobTitle: "Comptable" })];
    expect(findApplication(read({ jobTitle: null }), applications).sure).toBe(
      false,
    );
  });

  it("moves forward, never backwards", () => {
    expect(proposeFor(read({ category: "interview" }), [make()])).toMatchObject(
      {
        kind: "update",
        changes: { stage: "interview" },
        sure: true,
      },
    );
    expect(proposeFor(read(), [make({ stage: "interview" })])).toEqual({
      kind: "nothing",
      reason: "already_known",
    });
  });

  it("closes on a rejection and keeps how far the application went", () => {
    expect(
      proposeFor(read({ category: "rejection" }), [
        make({ stage: "interview" }),
      ]),
    ).toMatchObject({
      kind: "update",
      changes: { stage: "interview", outcome: "rejected" },
    });
  });

  it("never reopens a closed application", () => {
    expect(
      proposeFor(read({ category: "interview" }), [
        make({ outcome: "withdrawn" }),
      ]),
    ).toEqual({
      kind: "nothing",
      reason: "closed",
    });
  });

  it("asks when the email is older than the last change", () => {
    const corrected = updateApplication(
      make(),
      { stage: "in_progress" },
      at("2026-12-12"),
    );
    expect(
      proposeFor(read({ category: "rejection" }), [corrected], "2026-12-05"),
    ).toMatchObject({ sure: false });
  });

  it("records the email as the source, at its own date", () => {
    const receivedAt = new Date("2026-12-05T12:00:00Z");
    const updated = updateApplication(
      make(),
      { stage: "interview" },
      { ...at("2026-12-12"), email: { receivedAt } },
    );
    expect(updated.events.at(-1)).toMatchObject({
      source: "email",
      occurredAt: receivedAt.toISOString(),
    });
    expect(applicationSchema.safeParse(updated).success).toBe(true);
  });
});
