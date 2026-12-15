import Link from "next/link";
import { LogoMark } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { PRODUCT_LINKS } from "./marketing-links";

const linkStyle =
  "text-ink-muted hover:text-ink rounded-md text-sm transition-colors";

// "Se connecter" comes with accounts. Until then, "Mon espace" opens the applications saved on
// this device.
export function MarketingNavbar() {
  return (
    <header className="bg-canvas sticky top-0 z-40">
      <nav
        aria-label="Navigation principale"
        className="marketing-container flex h-17 items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr]"
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 justify-self-start rounded-md"
        >
          <LogoMark className="size-8 rounded-lg shadow-none" />
          <span className="text-lg font-semibold tracking-tight">Motion</span>
        </Link>
        <div className="hidden items-center gap-7 md:flex">
          {PRODUCT_LINKS.map(({ label, href }) => (
            <Link key={href} href={href} prefetch={false} className={linkStyle}>
              {label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-6 justify-self-end">
          <Link
            href="/applications"
            prefetch={false}
            className={`${linkStyle} hidden xl:block`}
          >
            Mon espace
          </Link>
          <Button
            asChild
            className="bg-cta hover:bg-cta-hover h-10 rounded-[10px] px-4 text-white"
          >
            <Link href="/applications" prefetch={false}>
              <span>
                Commencer<span className="hidden sm:inline"> gratuitement</span>
              </span>
            </Link>
          </Button>
        </div>
      </nav>
    </header>
  );
}
