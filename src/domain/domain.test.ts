import { describe, expect, it } from "vitest";
import {
  applicationInputSchema,
  applicationSchema,
  createApplication,
  matchesSearch,
  updateApplication,
  type Application,
  type ApplicationFormValues,
} from "./application";
import { columnOf, groupByColumn, positionAt } from "./board";
import { computeStats } from "./stats";

const NOW = new Date(2026, 11, 14, 12);
let id = 0;
const context = { now: NOW, newId: () => `id-${id++}` };

const FORM: ApplicationFormValues = {
  jobTitle: "Front-end developer",
  company: "Acme",
  stage: "saved",
  outcome: "",
  appliedOn: "",
  jobUrl: "",
  salary: "",
  recruiter: "",
  notes: "",
  priority: "medium",
};

const make = (
  form: Partial<ApplicationFormValues> = {},
  position = 0,
): Application =>
  createApplication(
    applicationInputSchema.parse({ ...FORM, ...form }),
    position,
    context,
  );

const errorCode = (form: Partial<ApplicationFormValues>) =>
  applicationInputSchema.safeParse({ ...FORM, ...form }).error?.issues[0]
    ?.message;

describe("form input", () => {
  it("turns empty optional fields into explicit nulls", () => {
    expect(applicationInputSchema.parse(FORM)).toMatchObject({
      outcome: null,
      appliedOn: null,
      jobUrl: null,
      salary: null,
      recruiter: null,
      notes: null,
    });
  });

  it("accepts salaries typed with spaces or a decimal comma", () => {
    expect(
      applicationInputSchema.parse({ ...FORM, salary: "45 000,5" }).salary,
    ).toBe(45000.5);
  });

  it.each([
    [{ jobTitle: "   " }, "required"],
    [{ company: "" }, "required"],
    [{ jobUrl: "javascript:alert(1)" }, "invalid_url"],
    [{ jobUrl: "not a url" }, "invalid_url"],
    [{ salary: "a lot" }, "invalid_number"],
    [{ salary: "-5" }, "invalid_number"],
    [{ appliedOn: "2026-02-31" }, "invalid_date"],
    [{ notes: "x".repeat(5001) }, "too_long"],
  ])("rejects %o with %s", (form, code) => {
    expect(errorCode(form)).toBe(code);
  });
});

describe("application lifecycle", () => {
  it("produces a storable application with a creation event", () => {
    const application = make();
    expect(applicationSchema.parse(application)).toEqual(application);
    expect(application.events).toMatchObject([
      { type: "created", to: { stage: "saved" } },
    ]);
  });

  it("appends progress events without touching older ones", () => {
    const application = make({ stage: "applied" });
    const updated = updateApplication(
      application,
      { stage: "interview" },
      context,
    );
    expect(updated.events[0]).toBe(application.events[0]);
    expect(updated.events[1]).toMatchObject({
      type: "progress_changed",
      from: { stage: "applied", outcome: null },
      to: { stage: "interview", outcome: null },
    });
    expect(application.events).toHaveLength(1);
  });

  it("does not log an event when only details change", () => {
    expect(
      updateApplication(make(), { notes: "Call back" }, context).events,
    ).toHaveLength(1);
  });

  it("keeps the stage reached when closing, and logs the reopening", () => {
    const closed = updateApplication(
      make({ stage: "interview" }),
      { outcome: "rejected" },
      context,
    );
    expect(closed).toMatchObject({ stage: "interview", outcome: "rejected" });
    const reopened = updateApplication(closed, { outcome: null }, context);
    expect(reopened.events).toHaveLength(3);
  });

  it("dates an application today when it becomes applied", () => {
    expect(
      updateApplication(make(), { stage: "applied" }, context).appliedOn,
    ).toBe("2026-12-14");
  });

  it("never overwrites a known date nor invents one for later stages", () => {
    const dated = make({ appliedOn: "2026-12-01" });
    expect(
      updateApplication(dated, { stage: "applied" }, context).appliedOn,
    ).toBe("2026-12-01");
    expect(
      updateApplication(make(), { stage: "interview" }, context).appliedOn,
    ).toBeNull();
  });
});

describe("search", () => {
  it("ignores case and accents, and needs every word", () => {
    const application = make({ company: "Hermès", jobTitle: "Développeur" });
    expect(matchesSearch(application, "HERMES dev")).toBe(true);
    expect(matchesSearch(application, "hermes designer")).toBe(false);
    expect(matchesSearch(application, "  ")).toBe(true);
  });
});

describe("board", () => {
  it("puts finished applications in the closed column", () => {
    expect(columnOf({ stage: "applied", outcome: "rejected" })).toBe("closed");
    expect(columnOf({ stage: "applied", outcome: null })).toBe("applied");
  });

  it("inserts a card at the requested index", () => {
    const column = [make({}, 1), make({}, 2), make({}, 3)];
    for (const index of [0, 1, 2, 3]) {
      const moved = make({}, positionAt(column, index));
      expect(groupByColumn([...column, moved]).saved.indexOf(moved)).toBe(
        index,
      );
    }
    expect(positionAt([], 0)).toBe(0);
  });
});

describe("stats", () => {
  it("is all zeros without applications", () => {
    expect(computeStats([])).toEqual({
      total: 0,
      sent: 0,
      responded: 0,
      interviewed: 0,
      offers: 0,
    });
  });

  it("separates answers from interviews and ignores unsent applications", () => {
    const applications = [
      make({ stage: "saved" }),
      make({ stage: "saved", outcome: "withdrawn" }),
      make({ stage: "applied", appliedOn: "2026-12-14" }),
      make({ stage: "applied", appliedOn: "2026-12-13" }),
      make({ stage: "applied", appliedOn: "2026-12-01", outcome: "rejected" }),
      make({ stage: "applied", appliedOn: "2026-12-01", outcome: "withdrawn" }),
      make({ stage: "in_progress" }),
      make({ stage: "interview", outcome: "rejected" }),
      make({ stage: "offer" }),
    ];
    expect(computeStats(applications)).toEqual({
      total: 9,
      sent: 7,
      responded: 4,
      interviewed: 2,
      offers: 1,
    });
  });
});
