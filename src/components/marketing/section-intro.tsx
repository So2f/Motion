import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Eyebrow, title and lead of a section. Each line of `title` is kept on its own line. */
export function SectionIntro({
  id,
  eyebrow,
  title,
  lead,
  tone = "light",
  align = "left",
  className,
}: {
  id?: string;
  eyebrow: ReactNode;
  title: string[];
  lead?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div className={cn(align === "center" && "mx-auto text-center", className)}>
      <p
        className={cn(
          "flex items-center gap-3 text-xs font-semibold tracking-[0.14em] uppercase",
          align === "center" && "justify-center",
          dark ? "text-[#5eead4]" : "text-primary",
        )}
      >
        {eyebrow}
      </p>
      <h2
        id={id}
        className={cn(
          "mt-4 text-[clamp(2rem,5.2vw,3.25rem)] leading-[1.08] font-medium tracking-[-0.035em] text-balance",
          dark ? "text-[#f5f5f4]" : "text-ink",
        )}
      >
        {title.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h2>
      {lead && (
        <p
          className={cn(
            "mt-5 max-w-xl text-lg leading-[1.6] text-pretty",
            align === "center" && "mx-auto",
            dark ? "text-[#a1a1aa]" : "text-ink-muted",
          )}
        >
          {lead}
        </p>
      )}
    </div>
  );
}
