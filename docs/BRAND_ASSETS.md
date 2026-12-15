# Brand assets

Motion shows the marks of other companies in two places: the platform where a candidate applied
(`ApplicationSource`) and the employer (`CompanyLogo`). Both live in `src/components/identity/`.

Rules:

- Never draw, trace or approximate a brand by hand. A mark comes from an official source or from a
  maintained library, unmodified.
- A mark identifies a company or a platform the user deals with. It never suggests a partnership,
  and the site never shows a strip of logos. The footer says Motion is not affiliated with any
  platform it names.
- Read the owner's guidelines before adding a mark, and record them below.

## Bundled marks

Drawings from [Simple Icons](https://simpleicons.org) 16.41.0, released under CC0-1.0, copied into
`src/components/identity/brand-marks.ts` (no runtime dependency, no request to a third party).
CC0 covers the drawing, not the trademark: each owner's guidelines still apply.

| Mark | Used for | Owner's guidelines | Notes |
|---|---|---|---|
| Indeed | source | https://indeed.design/resources | Indeed asks for prior approval for most uses of its logo. Used as a small identifier of the source, never as endorsement. **Ask Indeed before public launch.** |
| Welcome to the Jungle | source | https://www.welcometothejungle.com | No public guidelines found. |
| Glassdoor | source | https://www.glassdoor.com/about/newsroom | |
| Spotify | company | https://developer.spotify.com/documentation/design | Full logo or icon, unaltered colours. |
| Ubisoft | company | https://www.ubisoft.com/en-US/company/overview.aspx | No public guidelines found. |
| Vercel | company | https://vercel.com/geist/brands | No modification, no suggestion of sponsorship. |

## Not bundled, on purpose

| Brand | Why | Fallback |
|---|---|---|
| Gmail | Google allows its product icons only with its approval; the name "Gmail" in text is allowed. | Generic Mail icon and the word Gmail. |
| LinkedIn | Its logo needs a trademark licence, outside narrow API uses. Absent from Simple Icons. | Neutral initial. |
| HelloWork, Apec, France Travail, JobTeaser | Absent from Simple Icons. Their press kits were not reviewed yet. | Neutral initial. |
| Doctolib, Alan, Decathlon, Back Market | Absent from Simple Icons. | Initials on a fixed tint. |

These are not final refusals: each can be added after reading its official conditions, from its
press kit, into `brand-marks.ts`.

## Company logos

`CompanyLogo` resolves, in order:

1. a logo URL given by the user (https only, no credentials, dropped if it fails to load);
2. a bundled mark, found by the company's **official website** (`companyWebsite`), never by its
   name alone: "Alan" or "Nova" may be several companies;
3. initials on a tint derived from the name, the same every time;
4. a building icon.

Favicons are not fetched yet. Doing it from the browser would tell a third party which companies
the user applies to; doing it from a server needs SSRF protection (no private addresses, no
redirects to them, size limit, image content types only). Paid logo services are not used.

## Demo data

Real companies appear in the demo board, the hero and the Motion Sync section only to show how
Motion displays them. Every job and every event is invented and labelled as such. The demo
mailbox, which reads like real emails, uses fictional companies only.
