import type { ReactNode } from "react";
import { geist } from "@/components/marketing/fonts";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingNavbar } from "@/components/marketing/marketing-navbar";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${geist.className} marketing-page bg-canvas text-ink min-h-dvh`}
    >
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-md focus:bg-white focus:px-4 focus:py-2"
      >
        Aller au contenu
      </a>
      <MarketingNavbar />
      <main id="contenu">{children}</main>
      <MarketingFooter />
    </div>
  );
}
