"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createLocalRepository,
  createMemoryRepository,
  STORAGE_KEY,
  UnreadableStorageError,
  upsert,
  type ApplicationRepository,
} from "@/data/application-repository";
import { createDemoApplications } from "@/data/demo-applications";
import {
  createApplication,
  updateApplication,
  type Application,
  type NewApplicationInput,
  type DomainContext,
} from "@/domain/application";
import { groupByColumn, columnOf, positionAt } from "@/domain/board";

type Status = "loading" | "ready" | "unreadable";
type EmailOrigin = DomainContext["email"];
type Changes = Parameters<typeof updateApplication>[1];
/** The form is closed, creating, or editing the application with this id. */
type Editor =
  { mode: "closed" } | { mode: "create" } | { mode: "edit"; id: string };

type ApplicationsContextValue = {
  applications: Application[];
  status: Status;
  saveFailed: boolean;
  isDemo: boolean;
  setDemo: (isDemo: boolean) => void;
  query: string;
  setQuery: (query: string) => void;
  editor: Editor;
  setEditor: (editor: Editor) => void;
  /** Each resolves to false when the change could not be saved. */
  create: (input: NewApplicationInput, email?: EmailOrigin) => Promise<boolean>;
  update: (
    id: string,
    changes: Changes,
    email?: EmailOrigin,
  ) => Promise<boolean>;
  /** Adds or replaces several applications at once, after an import. */
  saveAll: (changed: Application[]) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
};

const ApplicationsContext = createContext<ApplicationsContextValue | null>(
  null,
);

export function useApplications(): ApplicationsContextValue {
  const value = useContext(ApplicationsContext);
  if (!value)
    throw new Error("useApplications must be used within ApplicationsProvider");
  return value;
}

const domainContext = (email?: EmailOrigin): DomainContext => ({
  now: new Date(),
  newId: () => crypto.randomUUID(),
  email,
});

export function ApplicationsProvider({ children }: { children: ReactNode }) {
  const [repository, setRepository] = useState<ApplicationRepository | null>(
    null,
  );
  const [isDemo, setIsDemo] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [saveFailed, setSaveFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState<Editor>({ mode: "closed" });

  const setDemo = useCallback((demo: boolean) => {
    // Demo changes live in memory and never reach the user's own data.
    setRepository(
      demo
        ? createMemoryRepository(createDemoApplications(new Date()))
        : createLocalRepository(window.localStorage),
    );
    setIsDemo(demo);
    setApplications([]);
    setStatus("loading");
    setSaveFailed(false);
    setQuery("");
    setEditor({ mode: "closed" });
  }, []);

  // Storage only exists in the browser, so the repository is created after mount.
  useEffect(() => setDemo(false), [setDemo]);

  useEffect(() => {
    if (!repository) return;
    let ignore = false;
    const load = async () => {
      try {
        const loaded = await repository.list();
        if (ignore) return;
        setApplications(loaded);
        setStatus("ready");
      } catch {
        if (!ignore) setStatus("unreadable");
      }
    };
    // Another tab changed the data. `key` is null when the whole storage is cleared.
    const onStorage = ({ key }: StorageEvent) => {
      if (key === STORAGE_KEY || key === null) void load();
    };
    void load();
    window.addEventListener("storage", onStorage);
    return () => {
      ignore = true;
      window.removeEventListener("storage", onStorage);
    };
  }, [repository]);

  const value = useMemo<ApplicationsContextValue>(() => {
    /** Shows the change at once, and restores what is really stored if saving fails. */
    const commit = async (
      next: Application[],
      persist: (target: ApplicationRepository) => Promise<void>,
    ) => {
      if (!repository || status !== "ready") return false;
      setApplications(next);
      try {
        await persist(repository);
        setSaveFailed(false);
        return true;
      } catch (error) {
        setSaveFailed(true);
        if (error instanceof UnreadableStorageError) setStatus("unreadable");
        else setApplications(await repository.list());
        return false;
      }
    };

    return {
      applications,
      status,
      saveFailed,
      isDemo,
      setDemo,
      query,
      setQuery,
      editor,
      setEditor,
      create: (input, email) => {
        const column = groupByColumn(applications)[columnOf(input)];
        const created = createApplication(
          input,
          positionAt(column, 0),
          domainContext(email),
        );
        return commit([...applications, created], (target) =>
          target.save(created),
        );
      },
      update: async (id, changes, email) => {
        const current = applications.find(
          (application) => application.id === id,
        );
        if (!current) return false;
        const updated = updateApplication(
          current,
          changes,
          domainContext(email),
        );
        return commit(upsert(applications, updated), (target) =>
          target.save(updated),
        );
      },
      saveAll: (changed) =>
        commit(changed.reduce(upsert, applications), async (target) => {
          for (const application of changed) await target.save(application);
        }),
      remove: (id) =>
        commit(
          applications.filter((application) => application.id !== id),
          (target) => target.remove(id),
        ),
    };
  }, [
    applications,
    status,
    saveFailed,
    isDemo,
    setDemo,
    query,
    editor,
    repository,
  ]);

  return (
    <ApplicationsContext.Provider value={value}>
      {children}
    </ApplicationsContext.Provider>
  );
}
