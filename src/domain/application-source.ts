/**
 * Where the candidate applied. It is neither the employer nor whoever writes the emails: a LinkedIn
 * application to Spotify has Spotify as employer, LinkedIn as source, and may be answered from Workday.
 *
 * Kept apart from the application schema, so that the public website can use it without the
 * validation library.
 */
export const APPLICATION_SOURCES = [
  "linkedin",
  "indeed",
  "welcome_to_the_jungle",
  "hellowork",
  "apec",
  "france_travail",
  "glassdoor",
  "jobteaser",
  "career_site",
  "agency",
  "referral",
  "email",
  "other",
  "unknown",
] as const;
export type ApplicationSource = (typeof APPLICATION_SOURCES)[number];

/** Job platforms, shown by their name. The other sources describe a channel. */
export const JOB_PLATFORMS: ReadonlySet<ApplicationSource> = new Set([
  "linkedin",
  "indeed",
  "welcome_to_the_jungle",
  "hellowork",
  "apec",
  "france_travail",
  "glassdoor",
  "jobteaser",
]);

/** Hosts that identify a platform without doubt, with their subdomains and local versions. */
const PLATFORM_HOSTS: [RegExp, ApplicationSource][] = [
  [/(^|\.)linkedin\.com$/, "linkedin"],
  [/(^|\.)indeed\.(com|fr|be|ch|ca|co\.uk|de|es|it|nl)$/, "indeed"],
  [/(^|\.)welcometothejungle\.(com|co)$/, "welcome_to_the_jungle"],
  [/(^|\.)hellowork\.com$/, "hellowork"],
  [/(^|\.)apec\.fr$/, "apec"],
  [/(^|\.)(francetravail\.fr|pole-emploi\.fr)$/, "france_travail"],
  [/(^|\.)glassdoor\.(com|fr|co\.uk|de|ca|be|ch)$/, "glassdoor"],
  [/(^|\.)jobteaser\.com$/, "jobteaser"],
];

/**
 * The platform a job posting link belongs to, or null. An unknown host stays unknown: it may be a
 * career site, but also an agency, an applicant tracking system or a job board we do not list.
 */
export function detectSourceFromUrl(link: string | null | undefined): ApplicationSource | null {
  if (!link) return null;
  let host: string;
  try {
    const url = new URL(link);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    host = url.hostname.toLowerCase().replace(/\.$/, "");
  } catch {
    return null;
  }
  return PLATFORM_HOSTS.find(([pattern]) => pattern.test(host))?.[1] ?? null;
}
