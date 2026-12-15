import { cn } from "@/lib/utils";
import { BRAND_MARKS, type BrandMarkId } from "./brand-marks";

/** Dark text on light brands (Welcome to the Jungle yellow), white on the others. */
export function isLightColor(hex: string): boolean {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6;
}

/** A brand drawing, unmodified, in the brand's color or the given one. */
export function BrandGlyph({
  mark,
  color,
  className,
}: {
  mark: BrandMarkId;
  color?: string;
  className?: string;
}) {
  const { path, hex } = BRAND_MARKS[mark];
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill={color ?? `#${hex}`}
      className={cn("shrink-0", className)}
    >
      <path d={path} />
    </svg>
  );
}
