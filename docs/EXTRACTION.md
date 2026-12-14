# Email extraction (M2)

Reads a recruitment email and proposes a change to an application. Fixed rules, no AI, no network, no mailbox access.

## Flow

`src/extraction/`: `text.ts` (markup, quoted replies and suggested jobs removed) → `classify.ts` (received, in progress, interview, offer, rejection, or nothing) → `fields.ts` (company, job title) → `propose.ts` (which application, what change).

Each field is `null` when not found and carries `sure`, which is true when independent clues agree. A proposal is `sure` only if it could be applied without asking. Today the `/read-email` page always waits for a click.

Fixed rules: an application never moves backwards, a closed one is never reopened, and an email older than the last change is never `sure`.

## Privacy

The email stays in React state on the page. Only the structured fields are saved, with an event marked `email`. Nothing is sent or logged. This holds for pasted emails: M4 will process Gmail messages on a server and needs its own review.

## Measured on 2026-12-14

All emails are synthetic, French and English, written by the same author as the rules.

| | Tuning set | Exam set, first run |
|---|---|---|
| Category | 49 / 49 | 35 / 36 |
| Company | 49 / 49 | 34 / 36 |
| Job title | 49 / 49 | 33 / 36 |
| Unrelated emails wrongly kept | 0 / 12 | 0 / 11 |
| Confirmations sure enough to be created without asking | 15 / 16 | 7 / 10 |
| Of which fully correct | 15 / 15 | 7 / 7 |

The rules were adjusted on the tuning set only. The exam set was run once, after that, and no rule was changed because of it. Seven cases and two rules were added later, after trying the app by hand: "nous vous invitons à un entretien" was missed when the subject did not mention it, and job titles such as "Développeur Next.js" or "Chef d'équipe" were missed.

**What this does not prove.** The target is 98 % precision on created applications. 22 out of 22 is encouraging, but far too few to establish 98 %, and real emails will be messier. Only real mailboxes (M4) can answer.

## Known misses

- Exam errors left as they are: an informal offer ("C'est un grand OUI") is ignored, a title runs on ("Responsable marketing passe à l'étape suivante"), "en tant qu'Infirmier" is not read, "Tess @ Pixel Forge" is not read as a company.
- Interview date and place are not extracted.
- French and English only.

## Next options

An AI fallback for emails the rules do not read with certainty. It costs money and sends content to a provider, so it needs approval. New rules need new corpus cases, never changes driven by the exam set.
