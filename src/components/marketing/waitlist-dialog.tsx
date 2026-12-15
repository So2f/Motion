"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { CircleCheck, Copy, LoaderCircle, X } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BRAND } from "./content";
import { geist } from "./fonts";

type Source = "pricing" | "sync";
type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "error"; message: string; field: boolean }
  | {
      kind: "done";
      unsubscribePath: string | null;
      already: boolean;
      simulated: boolean;
    };

const MESSAGES: Record<string, string> = {
  invalid_email: "Entrez une adresse email valide, par exemple nom@exemple.fr.",
  rate_limited: "Trop de tentatives. Réessayez dans quelques minutes.",
  unavailable:
    "L’inscription est momentanément indisponible. Votre adresse n’a pas été enregistrée : réessayez plus tard.",
};
const NETWORK =
  "Connexion impossible. Votre adresse n’a pas été enregistrée : vérifiez votre réseau et réessayez.";
const LOOKS_LIKE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The window. Loaded on the first click by WaitlistButton, so the home page does not carry it.
 * Success is shown only once the server says the address is saved.
 */
export function WaitlistDialog({
  source,
  open,
  onOpenChange,
  returnFocus,
}: {
  source: Source;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocus: () => void;
}) {
  const [state, setState] = useState<State>({ kind: "idle" });

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        // A new opening starts again, unless a request is still running.
        if (!next) setState((s) => (s.kind === "sending" ? s : { kind: "idle" }));
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-[#101a16]/45 backdrop-blur-[2px]" />
        <Dialog.Content
          onOpenAutoFocus={(event) => {
            // The address field, rather than the close button that comes first.
            const field = (event.currentTarget as HTMLElement | null)?.querySelector<HTMLInputElement>(
              'input[name="email"]',
            );
            if (field) {
              event.preventDefault();
              field.focus();
            }
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocus();
          }}
          className={cn(
            geist.className,
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] data-[state=closed]:zoom-out-[0.98] fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 text-ink shadow-[0_24px_64px_-16px_rgb(20_46_41/0.35)] duration-200 sm:p-8",
          )}
        >
          <Dialog.Close
            aria-label="Fermer"
            className="text-ink-muted hover:text-ink hover:bg-mint absolute top-4 right-4 flex size-8 items-center justify-center rounded-md transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:outline-none"
          >
            <X className="size-4" />
          </Dialog.Close>
          {state.kind === "done" ? (
            <Success state={state} />
          ) : (
            <JoinForm source={source} state={state} setState={setState} />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function JoinForm({
  source,
  state,
  setState,
}: {
  source: Source;
  state: State;
  setState: (state: State) => void;
}) {
  const id = useId();
  const sending = useRef(false);
  const isSending = state.kind === "sending";
  const error = state.kind === "error" ? state : null;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // A second click, or Enter pressed twice, sends nothing more.
    if (sending.current) return;
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    if (!LOOKS_LIKE_EMAIL.test(email)) {
      setState({ kind: "error", message: MESSAGES.invalid_email, field: true });
      event.currentTarget.querySelector("input")?.focus();
      return;
    }
    sending.current = true;
    setState({ kind: "sending" });
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source,
          website: String(data.get("website") ?? ""),
        }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        status?: string;
        error?: string;
        unsubscribePath?: string;
        simulated?: boolean;
      };
      if (response.ok && (body.status === "joined" || body.status === "already")) {
        setState({
          kind: "done",
          unsubscribePath: body.unsubscribePath ?? null,
          already: body.status === "already",
          simulated: body.simulated === true,
        });
      } else {
        const code = body.error ?? "unavailable";
        setState({
          kind: "error",
          message: MESSAGES[code] ?? MESSAGES.unavailable,
          field: code === "invalid_email",
        });
      }
    } catch {
      setState({ kind: "error", message: NETWORK, field: false });
    } finally {
      sending.current = false;
    }
  };

  return (
    <>
      <Dialog.Title className="text-ink pr-8 text-2xl leading-tight font-medium tracking-[-0.02em]">
        Soyez parmi les premiers à découvrir {BRAND.pro}.
      </Dialog.Title>
      <Dialog.Description className="text-ink-muted mt-3 leading-relaxed">
        Nous vous préviendrons lorsque le suivi automatique sera disponible.
      </Dialog.Description>
      <form onSubmit={submit} noValidate className="mt-6">
        <label htmlFor={`${id}-email`} className="text-ink text-sm font-medium">
          Votre adresse email
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          maxLength={254}
          placeholder="nom@exemple.fr"
          disabled={isSending}
          aria-invalid={error?.field || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="border-line text-ink placeholder:text-ink-muted/60 aria-invalid:border-destructive mt-2 h-12 w-full rounded-[10px] border bg-white px-3.5 text-base transition-[border-color,box-shadow] duration-150 outline-none focus-visible:border-teal-500 focus-visible:ring-[3px] focus-visible:ring-teal-500/20 disabled:opacity-60"
        />
        {/* Hidden from people and assistive technologies: only bots fill it. */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Site web
            <input name="website" type="text" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <p
          id={`${id}-error`}
          role="alert"
          className={cn(
            "text-destructive text-sm leading-snug",
            error ? "mt-2" : "sr-only",
          )}
        >
          {error?.message}
        </p>
        <Button
          type="submit"
          disabled={isSending}
          className="bg-cta hover:bg-cta-hover mt-4 h-12 w-full rounded-[10px] text-base text-white transition-[background-color,translate] duration-200 active:translate-y-px"
        >
          {isSending ? (
            <>
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
              Inscription en cours…
            </>
          ) : (
            "M’inscrire sur la liste d’attente"
          )}
        </Button>
      </form>
      <p className="text-ink-muted mt-4 text-center text-[13px] leading-relaxed">
        Aucun paiement. Vous pourrez vous désinscrire à tout moment.
        <br />
        Votre adresse ne sert qu’à vous prévenir du lancement.{" "}
        <Link
          href="/confidentialite#liste-attente"
          className="hover:text-ink underline underline-offset-2"
        >
          Confidentialité
        </Link>
      </p>
    </>
  );
}

function Success({ state }: { state: Extract<State, { kind: "done" }> }) {
  const [copied, setCopied] = useState(false);
  const link =
    state.unsubscribePath && typeof window !== "undefined"
      ? new URL(state.unsubscribePath, window.location.origin).toString()
      : null;

  return (
    <div className="text-center">
      <CircleCheck aria-hidden className="text-primary mx-auto size-10" />
      <Dialog.Title className="text-ink mt-4 text-2xl font-medium tracking-[-0.02em]">
        Vous êtes sur la liste !
      </Dialog.Title>
      <Dialog.Description className="text-ink-muted mt-3 leading-relaxed">
        Nous vous informerons dès que {BRAND.pro} sera disponible.
      </Dialog.Description>
      {state.simulated && (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-left text-[13px] leading-snug text-amber-900">
          Mode simulation (développement) : aucune base de données n’est
          configurée, cette adresse n’est enregistrée que dans la mémoire du
          serveur local.
        </p>
      )}
      {link ? (
        <div className="bg-mint mt-5 rounded-xl p-4 text-left">
          <p className="text-ink text-sm font-medium">
            Conservez votre lien de désinscription
          </p>
          <p className="text-ink-muted mt-1 text-[13px] leading-snug">
            Aucun email n’est envoyé pour l’instant : ce lien est le seul moyen
            de quitter la liste.
          </p>
          <div className="mt-3 flex gap-2">
            <input
              readOnly
              value={link}
              aria-label="Lien de désinscription"
              onFocus={(event) => event.currentTarget.select()}
              className="border-line text-ink min-w-0 flex-1 truncate rounded-md border bg-white px-2.5 py-1.5 text-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-line shrink-0 bg-white"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link);
                  setCopied(true);
                } catch {
                  setCopied(false);
                }
              }}
            >
              <Copy aria-hidden className="size-3.5" />
              {copied ? "Copié" : "Copier"}
            </Button>
          </div>
        </div>
      ) : (
        state.already && (
          <p className="text-ink-muted mt-4 text-[13px] leading-relaxed">
            Cette adresse était déjà inscrite. Pour vous désinscrire, utilisez
            le lien obtenu lors de votre première inscription.
          </p>
        )
      )}
      <Dialog.Close asChild>
        <Button
          variant="outline"
          className="border-line mt-6 h-11 w-full rounded-[10px] text-base"
        >
          Fermer
        </Button>
      </Dialog.Close>
    </div>
  );
}
