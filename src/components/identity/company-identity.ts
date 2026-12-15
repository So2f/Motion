import { normalize } from "@/domain/text";

// Tinted backgrounds with a dark text of the same hue: at least 7:1, on light and dark surfaces.
export const LOGO_TINTS = [
  "bg-[#e3f0e9] text-[#1e5a4b]",
  "bg-[#f1eadc] text-[#634e2b]",
  "bg-[#e3ecf4] text-[#2a4e70]",
  "bg-[#ece6f3] text-[#553f73]",
  "bg-[#f4e6e4] text-[#743a40]",
  "bg-[#e8eddf] text-[#47572b]",
] as const;

const SMALL_WORDS = new Set([
  "de",
  "du",
  "des",
  "la",
  "le",
  "les",
  "l",
  "d",
  "et",
  "the",
  "of",
]);

/** "Maison Pivoine" gives "MP", "La Dérive" gives "D". Empty when the name has no letter or digit. */
export function companyInitials(name: string): string {
  const words = normalize(name).match(/[\p{L}\p{N}]+/gu) ?? [];
  const meaningful = words.filter((word) => !SMALL_WORDS.has(word));
  return (meaningful.length > 0 ? meaningful : words)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/** Always the same tint for the same company, wherever it appears. */
export function logoTint(name: string): string {
  let hash = 0;
  for (const character of normalize(name))
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return LOGO_TINTS[hash % LOGO_TINTS.length];
}

/** Only absolute https addresses without credentials are displayed. Anything else falls back. */
export function safeLogoUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}
