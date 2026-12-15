import {
  ArrowRight,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Unplug,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { SECTIONS } from "./content";
import { SectionIntro } from "./section-intro";

// Every sentence describes the current version, checked against src/ingestion: permission
// gmail.readonly, Google Identity Services token model (no server, no refresh token), access token
// kept in memory, emails analysed in the browser and never stored, only approved results saved.
const PROMISES: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ShieldCheck,
    title: "Lecture seule",
    text: "Motion ne peut ni envoyer, ni modifier, ni supprimer vos emails.",
  },
  {
    icon: Mail,
    title: "Gmail facultatif",
    text: "Utilisez Motion sans connecter votre messagerie.",
  },
  {
    icon: LockKeyhole,
    title: "Traitement local",
    text: "Dans la version actuelle, vos emails sont analysés directement dans votre navigateur.",
  },
  {
    icon: Unplug,
    title: "Vous gardez le contrôle",
    text: "Retirez votre autorisation Gmail à tout moment.",
  },
];

export function PrivacySection() {
  return (
    <section
      aria-labelledby="confiance-titre"
      id={SECTIONS.privacy}
      className="scroll-mt-20 py-24 md:py-32"
    >
      <div className="marketing-container grid gap-12 lg:grid-cols-[5fr_6fr] lg:items-center lg:gap-20">
        <div>
          <SectionIntro
            id="confiance-titre"
            eyebrow="La confiance avant tout"
            title={["Votre boîte mail", "vous appartient."]}
            lead="Votre recherche d’emploi nous concerne. Votre vie privée, non."
          />
          <Link
            href="/confidentialite"
            className="group text-ink decoration-line hover:decoration-ink mt-8 inline-flex items-center gap-2 rounded-sm font-medium underline underline-offset-4 transition-colors duration-200"
          >
            En savoir plus sur la confidentialité
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </Link>
        </div>
        <div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {PROMISES.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="bg-mint rounded-2xl border border-[#d3e3da] p-5 transition-[border-color,box-shadow] duration-200 hover:border-[#bcd8c8] hover:shadow-[0_8px_24px_-16px_rgb(20_46_41/0.35)] sm:p-6"
              >
                <span className="text-primary flex size-9 items-center justify-center rounded-[10px] bg-white">
                  <Icon aria-hidden className="size-[18px]" />
                </span>
                <h3 className="text-ink mt-4 font-medium tracking-tight">
                  {title}
                </h3>
                <p className="text-ink-muted mt-1.5 text-[15px] leading-relaxed">
                  {text}
                </p>
              </li>
            ))}
          </ul>
          <div className="text-ink-muted mt-5 space-y-3 px-1 text-sm leading-relaxed">
            <p>
              L’autorisation Gmail couvre l’ensemble de votre boîte de
              réception. Motion n’y recherche que les messages liés au
              recrutement et n’enregistre que les candidatures que vous
              validez.
            </p>
            <p>
              Ces engagements décrivent la version actuelle. Le suivi
              automatique fonctionnera différemment : il fera l’objet d’une
              information détaillée avant son lancement.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
