"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { subMonths } from "date-fns";
import { ImportReview } from "@/components/applications/import-review";
import { ReadingProgress } from "@/components/applications/reading-progress";
import { useApplications } from "@/components/applications/applications-provider";
import { Button } from "@/components/ui/button";
import { createDemoMailbox } from "@/data/demo-mailbox";
import {
  createGmailMailbox,
  GmailError,
  type GmailErrorCode,
} from "@/ingestion/gmail";
import {
  GOOGLE_CLIENT_ID,
  loadGoogleSignIn,
  requestGmailToken,
  SignInError,
  type SignInErrorCode,
} from "@/ingestion/google-sign-in";
import { importReadings, type ImportedApplication } from "@/ingestion/import";
import { readMailbox, type MailboxReport } from "@/ingestion/mailbox";

const PERIODS = [1, 3, 6, 12];

const ERRORS: Record<GmailErrorCode | SignInErrorCode, string> = {
  script:
    "La connexion Google n'a pas pu se charger. Vérifie ta connexion ou ton bloqueur de publicités.",
  popup_blocked:
    "Ton navigateur a bloqué la fenêtre Google. Autorise les fenêtres pour ce site, puis réessaie.",
  cancelled: "Tu as fermé la fenêtre Google. Rien n'a été lu.",
  denied:
    "Motion n'a pas reçu l'accès à Gmail. Réessaie en cochant la case de lecture des emails.",
  expired: "L'accès Google a expiré. Relance l'import.",
  api_disabled:
    "L'API Gmail n'est pas activée dans le projet Google. Active-la, attends une minute, puis réessaie.",
  forbidden: "Google a refusé l'accès à cette boîte.",
  quota:
    "Gmail limite les lectures pour l'instant. Réessaie dans quelques minutes.",
  unavailable: "Gmail ne répond pas. Vérifie ta connexion, puis réessaie.",
};

type State =
  | { step: "idle"; error?: string }
  | { step: "connecting" }
  | {
      step: "reading";
      progress: { done: number; total: number; kept: number } | null;
    }
  | {
      step: "review";
      id: number;
      report: MailboxReport;
      found: ImportedApplication[];
      withoutCompany: number;
    }
  | { step: "saved"; count: number };

export function GmailImportView() {
  const { applications, status, isDemo, setDemo } = useApplications();
  const [months, setMonths] = useState(3);
  const [state, setState] = useState<State>({ step: "idle" });
  const running = useRef<AbortController | null>(null);
  const isConfigured = GOOGLE_CLIENT_ID !== "";

  useEffect(() => {
    // Loaded ahead of the click, or the browser may block Google's window.
    if (isConfigured && !isDemo) loadGoogleSignIn().catch(() => {});
  }, [isConfigured, isDemo]);

  // Leaving the page, or switching between demo and real data, stops the import.
  useEffect(() => {
    setState({ step: "idle" });
    return () => running.current?.abort();
  }, [isDemo]);

  const start = async () => {
    const controller = new AbortController();
    running.current = controller;
    const show = (next: State) => {
      if (!controller.signal.aborted) setState(next);
    };
    try {
      setState(
        isDemo ? { step: "reading", progress: null } : { step: "connecting" },
      );
      const now = new Date();
      const mailbox = isDemo
        ? createDemoMailbox(now)
        : createGmailMailbox(await requestGmailToken());
      show({ step: "reading", progress: null });
      const report = await readMailbox(
        mailbox,
        subMonths(now, months),
        (progress) => show({ step: "reading", progress }),
        controller.signal,
      );
      const { found, withoutCompany } = importReadings(
        report.readings,
        applications,
        {
          now,
          newId: () => crypto.randomUUID(),
        },
      );
      show({
        step: "review",
        id: now.getTime(),
        report,
        found,
        withoutCompany,
      });
    } catch (error) {
      const code =
        error instanceof GmailError || error instanceof SignInError
          ? error.code
          : "unavailable";
      show({ step: "idle", error: ERRORS[code] });
    }
  };
  const cancel = () => {
    running.current?.abort();
    setState({ step: "idle" });
  };

  if (!isConfigured && !isDemo) {
    return (
      <Panel>
        <p className="font-semibold">Gmail n&apos;est pas encore connecté</p>
        <p className="text-muted-foreground text-sm">
          Il reste à créer l&apos;identifiant Google de Motion. En attendant,
          essaie l&apos;import sur une boîte inventée.
        </p>
        <Button variant="outline" onClick={() => setDemo(true)}>
          Essayer avec la démo
        </Button>
      </Panel>
    );
  }

  if (state.step === "reading" || state.step === "connecting") {
    const progress = state.step === "reading" ? state.progress : null;
    return (
      <ReadingProgress
        title={
          state.step === "connecting"
            ? "Continue dans la fenêtre Google"
            : progress
              ? "Motion lit tes emails"
              : "Recherche des emails de recrutement"
        }
        progress={progress}
        onCancel={cancel}
      />
    );
  }

  if (state.step === "review") {
    return (
      <ImportReview
        key={state.id}
        report={state.report}
        found={state.found}
        withoutCompany={state.withoutCompany}
        onCancel={() => setState({ step: "idle" })}
        onSaved={(count) => setState({ step: "saved", count })}
      />
    );
  }

  return (
    <Panel>
      {state.step === "saved" && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-3 rounded-md bg-teal-50 p-3 text-sm"
        >
          <p className="font-semibold">
            {state.count > 1
              ? `${state.count} candidatures enregistrées.`
              : "1 candidature enregistrée."}
          </p>
          <Button asChild size="sm" variant="outline">
            <Link href="/applications">Voir mes candidatures</Link>
          </Button>
        </div>
      )}
      {state.step === "idle" && state.error && (
        <p role="alert" className="text-destructive text-sm">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1.5 text-sm font-medium">
          Période
          <select
            value={months}
            onChange={({ target }) => setMonths(Number(target.value))}
            className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 block h-9 rounded-md border px-3 text-base font-normal shadow-xs outline-none focus-visible:ring-[3px] md:text-sm"
          >
            {PERIODS.map((value) => (
              <option key={value} value={value}>
                {value === 1 ? "Le dernier mois" : `Les ${value} derniers mois`}
              </option>
            ))}
          </select>
        </label>
        <Button disabled={status !== "ready"} onClick={start}>
          {isDemo ? "Lire la boîte inventée" : "Connecter Gmail et lire"}
        </Button>
      </div>
      {!isDemo && (
        <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
          <li>
            Accès en lecture seule : Motion ne peut ni envoyer, ni modifier, ni
            supprimer.
          </li>
          <li>
            Les emails vont de Google à ton navigateur. Leur texte n&apos;est ni
            enregistré ni envoyé ailleurs.
          </li>
          <li>
            Tu peux retirer l&apos;accès quand tu veux dans{" "}
            <a
              href="https://myaccount.google.com/connections"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline underline-offset-4"
            >
              ton compte Google
            </a>
            .
          </li>
        </ul>
      )}
    </Panel>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl bg-white p-6 shadow-lg">
      {children}
    </section>
  );
}
