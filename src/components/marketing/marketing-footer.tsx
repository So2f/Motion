import Link from "next/link";
import { LogoMark } from "@/components/layout/logo";
import { PRODUCT_LINKS } from "./marketing-links";

// Only pages that exist. Terms of service and a contact address come before any public launch.
const OTHER_LINKS = [
  { label: "Mon espace", href: "/applications" },
  { label: "Confidentialité", href: "/confidentialite" },
] as const;

export function MarketingFooter() {
  const linkStyle =
    "text-ink-muted hover:text-ink rounded-sm text-sm transition-colors";
  return (
    <footer className="marketing-container py-14 md:py-16">
      <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-md"
          >
            <LogoMark className="size-7 rounded-lg shadow-none" />
            <span className="text-ink font-semibold tracking-tight">
              Motion
            </span>
          </Link>
          <p className="text-ink-muted mt-3 text-sm leading-relaxed">
            Votre recherche d’emploi, simplifiée.
          </p>
        </div>
        <nav
          aria-label="Pied de page"
          className="grid grid-cols-2 gap-x-16 gap-y-3 sm:flex sm:gap-16"
        >
          <ul className="space-y-3">
            {PRODUCT_LINKS.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} prefetch={false} className={linkStyle}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="space-y-3">
            {OTHER_LINKS.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} prefetch={false} className={linkStyle}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-line text-ink-muted mt-12 border-t pt-6 text-[13px]">
        © {new Date().getFullYear()} Motion. Motion n’est affilié à aucune
        plateforme d’emploi citée sur ce site.
      </p>
    </footer>
  );
}
