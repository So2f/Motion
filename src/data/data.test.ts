import { beforeEach, describe, expect, it } from "vitest";
import { applicationSchema } from "@/domain/application";
import { groupByColumn } from "@/domain/board";
import {
  createLocalRepository,
  createMemoryRepository,
  STORAGE_KEY,
  UnreadableStorageError,
} from "./application-repository";
import { createDemoApplications } from "./demo-applications";

const demo = createDemoApplications(new Date(2026, 11, 14, 12));

function fakeStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => void values.delete(key),
    setItem: (key, value) => void values.set(key, value),
  };
}

describe("demo data", () => {
  it("is valid and covers several columns, including finished ones", () => {
    for (const application of demo) applicationSchema.parse(application);
    const groups = groupByColumn(demo);
    expect(groups.applied.length).toBeGreaterThan(0);
    expect(groups.interview.length).toBeGreaterThan(0);
    expect(groups.closed.length).toBeGreaterThan(0);
  });
});

describe.each([
  ["local", () => createLocalRepository(fakeStorage())],
  ["memory", () => createMemoryRepository([])],
])("%s repository", (_name, create) => {
  it("starts empty, then inserts, replaces and removes", async () => {
    const repository = create();
    expect(await repository.list()).toEqual([]);
    await repository.save(demo[0]);
    await repository.save(demo[1]);
    await repository.save({ ...demo[0], company: "Renamed" });
    expect((await repository.list()).map(({ company }) => company)).toEqual([
      "Renamed",
      demo[1].company,
    ]);
    await repository.remove(demo[0].id);
    expect(await repository.list()).toEqual([demo[1]]);
  });
});

describe("local repository", () => {
  let storage: Storage;
  beforeEach(() => {
    storage = fakeStorage();
  });

  it("keeps changes made by another tab", async () => {
    const [tabA, tabB] = [
      createLocalRepository(storage),
      createLocalRepository(storage),
    ];
    await tabA.save(demo[0]);
    await tabB.save(demo[1]);
    expect(await tabA.list()).toHaveLength(2);
  });

  it.each(["{not json", '[{"id":"1"}]'])(
    "refuses to overwrite unreadable data: %s",
    async (raw) => {
      storage.setItem(STORAGE_KEY, raw);
      const repository = createLocalRepository(storage);
      await expect(repository.list()).rejects.toBeInstanceOf(
        UnreadableStorageError,
      );
      await expect(repository.save(demo[0])).rejects.toBeInstanceOf(
        UnreadableStorageError,
      );
      expect(storage.getItem(STORAGE_KEY)).toBe(raw);
    },
  );
});
