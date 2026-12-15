import {
  BriefcaseBusiness,
  CircleHelp,
  Globe,
  Link,
  Mail,
  Users,
  type LucideIcon,
} from "lucide-react";
import { JOB_PLATFORMS, type ApplicationSource } from "@/domain/application-source";
import { SOURCE_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { BrandGlyph, isLightColor } from "./brand-glyph";
import { BRAND_MARKS, type BrandMarkId } from "./brand-marks";

/** The one mapping from a source to its mark. Platforms not listed here get a neutral mark. */
const PLATFORM_MARKS: Partial<Record<ApplicationSource, BrandMarkId>> = {
  indeed: "indeed",
  welcome_to_the_jungle: "welcome_to_the_jungle",
  glassdoor: "glassdoor",
};

const CHANNEL_ICONS: Partial<Record<ApplicationSource, LucideIcon>> = {
  career_site: Globe,
  agency: BriefcaseBusiness,
  referral: Users,
  email: Mail,
  other: Link,
  unknown: CircleHelp,
};

export function sourceLabel(source: ApplicationSource, customLabel?: string | null): string {
  return source === "other" && customLabel ? customLabel : SOURCE_LABELS[source];
}

/** 14 px by default. Brands sit on their own color, channels are muted symbols. */
export function ApplicationSourceIcon({
  source,
  className,
}: {
  source: ApplicationSource;
  className?: string;
}) {
  const mark = PLATFORM_MARKS[source];
  if (mark) {
    const { hex } = BRAND_MARKS[mark];
    return (
      <span
        aria-hidden
        style={{ backgroundColor: `#${hex}` }}
        className={cn(
          "inline-flex size-3.5 shrink-0 items-center justify-center rounded-[4px]",
          className,
        )}
      >
        <BrandGlyph
          mark={mark}
          color={isLightColor(hex) ? "#111111" : "#ffffff"}
          className="size-[68%]"
        />
      </span>
    );
  }
  const Icon = CHANNEL_ICONS[source];
  if (!JOB_PLATFORMS.has(source) && Icon) {
    return <Icon aria-hidden className={cn("size-3.5 shrink-0 opacity-80", className)} />;
  }
  // A platform whose mark we may not bundle yet: a neutral initial, never an imitation.
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-3.5 shrink-0 items-center justify-center rounded-[4px] bg-current/12 text-[8.5px] leading-none font-bold",
        className,
      )}
    >
      {SOURCE_LABELS[source][0]}
    </span>
  );
}

/**
 * Where the candidate applied: mark and name. Long names are cut, and kept whole in the tooltip
 * and for assistive technologies.
 */
export function ApplicationSourceLabel({
  source,
  customLabel,
  variant = "regular",
  className,
}: {
  source: ApplicationSource;
  customLabel?: string | null;
  variant?: "compact" | "regular";
  className?: string;
}) {
  const label = sourceLabel(source, customLabel);
  return (
    <span
      title={label}
      className={cn(
        "inline-flex min-w-0 items-center",
        variant === "compact" ? "gap-1.5 text-[11px]" : "gap-2 text-xs",
        className,
      )}
    >
      <ApplicationSourceIcon source={source} />
      <span className="truncate">
        <span className="sr-only">Source : </span>
        {label}
      </span>
    </span>
  );
}
