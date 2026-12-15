import { z } from "zod";
import { applicationSchema, type Application } from "@/domain/application";

/**
 * Persistence contract. The UI and domain only know this interface, so a server
 * backed implementation can replace the browser one without touching them.
 */
export interface ApplicationRepository {
  list(): Promise<Application[]>;
  /** Inserts or replaces by id. */
  save(application: Application): Promise<void>;
  remove(id: string): Promise<void>;
}

export const STORAGE_KEY = "motion.applications.v1";

/** Stored data could not be read. Nothing has been overwritten. */
export class UnreadableStorageError extends Error {
  constructor(cause: unknown) {
    super("Stored applications could not be read", { cause });
    this.name = "UnreadableStorageError";
  }
}

export function createLocalRepository(storage: Storage): ApplicationRepository {
  // Reads before each write so that two open tabs do not erase each other's changes.
  const read = (): Application[] => {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    try {
      return z.array(applicationSchema).parse(JSON.parse(raw));
    } catch (error) {
      throw new UnreadableStorageError(error);
    }
  };
  const write = (applications: Application[]) =>
    storage.setItem(STORAGE_KEY, JSON.stringify(applications));

  return {
    list: async () => read(),
    save: async (application) => write(upsert(read(), application)),
    remove: async (id) => write(read().filter((item) => item.id !== id)),
  };
}

/** Lives only as long as the page: used by demo mode. */
export function createMemoryRepository(
  initial: Application[],
): ApplicationRepository {
  let applications = initial;
  return {
    list: async () => applications,
    save: async (application) => {
      applications = upsert(applications, application);
    },
    remove: async (id) => {
      applications = applications.filter((item) => item.id !== id);
    },
  };
}

export function upsert(
  applications: Application[],
  application: Application,
): Application[] {
  return applications.some(({ id }) => id === application.id)
    ? applications.map((item) =>
        item.id === application.id ? application : item,
      )
    : [...applications, application];
}
