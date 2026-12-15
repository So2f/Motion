"use client";

import { Building2 } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { BrandGlyph } from "./brand-glyph";
import { companyBrand } from "./company-brands";
import { companyInitials, logoTint, safeLogoUrl } from "./company-identity";

/**
 * A company's mark, from the most to the least specific:
 * 1. a logo the user provided (https only), dropped if it fails to load;
 * 2. a bundled brand mark, when the company's official website is known;
 * 3. its initials on a tint that never changes;
 * 4. a building.
 * Favicons are not fetched yet: it would tell a third party which companies the user applies to.
 *
 * Always the same size, so nothing moves while it loads. Decorative by default, because the
 * company name is written next to it: give `label` when it is not.
 */
export function CompanyLogo({
  name,
  website,
  logoUrl,
  size = 32,
  label,
  className,
}: {
  name: string;
  website?: string | null;
  logoUrl?: string | null;
  size?: number;
  label?: string;
  className?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const url = safeLogoUrl(logoUrl);
  const brand = companyBrand(website);
  const initials = companyInitials(name);
  const style: CSSProperties = {
    width: size,
    height: size,
    borderRadius: Math.max(4, Math.round(size * 0.25)),
    fontSize: Math.round(size * (initials.length > 1 ? 0.36 : 0.42)),
  };
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  const tile = "inline-flex shrink-0 items-center justify-center overflow-hidden ring-1 ring-inset";

  if (url && url !== failedUrl) {
    return (
      <span {...a11y} style={style} className={cn(tile, "bg-white ring-black/8", className)}>
        {/* Any domain may appear here, which the image optimizer would have to allow one by one. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(url)}
          className="size-full object-contain p-[12%]"
        />
      </span>
    );
  }

  if (brand) {
    return (
      <span {...a11y} style={style} className={cn(tile, "bg-white ring-black/8", className)}>
        <BrandGlyph mark={brand} className="size-[58%]" />
      </span>
    );
  }

  return (
    <span
      {...a11y}
      style={style}
      className={cn(
        tile,
        "font-semibold tracking-tight ring-black/5 select-none",
        initials ? logoTint(name) : "bg-gray-100 text-gray-500",
        className,
      )}
    >
      {initials || <Building2 className="size-1/2" />}
    </span>
  );
}
