import type { BrandMarkId } from "./brand-marks";

/**
 * Companies whose mark is bundled, found by their official domain only. A name is never enough:
 * "Nova" or "Alan" may be several companies, a domain the user gave is one.
 */
const COMPANY_DOMAINS: Partial<Record<BrandMarkId, string[]>> = {
  spotify: ["spotify.com"],
  ubisoft: ["ubisoft.com"],
  vercel: ["vercel.com"],
};

/** "https://www.lifeatspotify.com" gives nothing, "https://www.spotify.com/fr" gives Spotify. */
export function companyDomain(website: string | null | undefined): string | null {
  if (!website) return null;
  try {
    const url = new URL(website);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

export function companyBrand(website: string | null | undefined): BrandMarkId | null {
  const domain = companyDomain(website);
  if (!domain) return null;
  for (const [mark, domains] of Object.entries(COMPANY_DOMAINS)) {
    if (domains?.some((known) => domain === known || domain.endsWith(`.${known}`))) {
      return mark as BrandMarkId;
    }
  }
  return null;
}
