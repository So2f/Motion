"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { EmailResult } from "@/components/applications/email-result";
import { useApplications } from "@/components/applications/applications-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SAMPLE_EMAILS } from "@/data/sample-emails";
import type { Email } from "@/extraction/email";
import { extract, type Extraction } from "@/extraction/extract";

const EMPTY: Email = { from: "", subject: "", body: "" };
const today = () => format(new Date(), "yyyy-MM-dd");

type Reading = {
  id: number;
  extraction: Extraction | null;
  receivedOn: string;
};

export function ReadEmailView() {
  const { isDemo, setDemo } = useApplications();
  // The email only ever lives in this state: never store, log or send it.
  const [email, setEmail] = useState<Email>(EMPTY);
  const [receivedOn, setReceivedOn] = useState(today);
  const [reading, setReading] = useState<Reading | null>(null);
  const [done, setDone] = useState<string | null>(null);

  // On narrow screens the result sits below the form, out of sight.
  const result = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reading || done) result.current?.scrollIntoView({ block: "nearest" });
  }, [reading, done]);

  const change = (next: Partial<Email>) => {
    setEmail((current) => ({ ...current, ...next }));
    setReading(null);
    setDone(null);
  };
  const read = (source: Email, date: string) => {
    setDone(null);
    setReading((previous) => ({
      id: (previous?.id ?? 0) + 1,
      extraction: extract(source),
      receivedOn: date,
    }));
  };
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    read(email, receivedOn || today());
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl bg-white p-6 shadow-lg"
      >
        {isDemo ? (
          <div className="space-y-2">
            <p className="text-sm font-medium">Essayer avec un email inventé</p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_EMAILS.map((sample) => (
                <Button
                  key={sample.label}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEmail(sample.email);
                    setReceivedOn(today());
                    read(sample.email, today());
                  }}
                >
                  {sample.label}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">
            Pas d&apos;email sous la main ?{" "}
            <button
              type="button"
              className="text-primary font-medium underline underline-offset-4"
              onClick={() => setDemo(true)}
            >
              Ouvre la démo
            </button>{" "}
            pour essayer avec des exemples.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">
            Expéditeur
            <Input
              value={email.from}
              onChange={({ target }) => change({ from: target.value })}
              placeholder="Entreprise <recrutement@entreprise.fr>"
              autoComplete="off"
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            Reçu le
            <Input
              type="date"
              value={receivedOn}
              max={today()}
              onChange={({ target }) => {
                setReceivedOn(target.value);
                setReading(null);
              }}
            />
          </label>
        </div>
        <label className="block space-y-1.5 text-sm font-medium">
          Objet
          <Input
            value={email.subject}
            onChange={({ target }) => change({ subject: target.value })}
            autoComplete="off"
          />
        </label>
        <label className="block space-y-1.5 text-sm font-medium">
          Texte de l&apos;email
          <textarea
            required
            rows={10}
            value={email.body}
            onChange={({ target }) => change({ body: target.value })}
            className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border px-3 py-2 text-base font-normal shadow-xs outline-none focus-visible:ring-[3px] md:text-sm"
          />
        </label>
        <Button type="submit">Lire cet email</Button>
      </form>

      <div ref={result} aria-live="polite" className="scroll-my-6">
        {done && (
          <div className="space-y-3 rounded-xl bg-white p-6 shadow-lg">
            <p className="font-semibold">{done}</p>
            <Button asChild variant="outline" size="sm">
              <Link href="/applications">Voir mes candidatures</Link>
            </Button>
          </div>
        )}
        {reading && !reading.extraction && (
          <div className="space-y-2 rounded-xl bg-white p-6 shadow-lg">
            <p className="font-semibold">Rien à suivre dans cet email</p>
            <p className="text-muted-foreground text-sm">
              Motion n&apos;y voit pas de nouvelle d&apos;une candidature déjà
              envoyée. Si c&apos;est une erreur, ajoute-la à la main.
            </p>
          </div>
        )}
        {reading?.extraction && (
          <EmailResult
            key={reading.id}
            extraction={reading.extraction}
            receivedOn={reading.receivedOn}
            onApplied={(message) => {
              setEmail(EMPTY);
              setReading(null);
              setDone(message);
            }}
          />
        )}
      </div>
    </div>
  );
}
