# Motion

Job search management for candidates. The goal is automation (Motion Sync, from Gmail); the board is only a feature.

## Status

- **Implemented**: manual tracking (create, edit, delete, search, board, table), event history, basic stats, demo mode. Data is stored in the browser only.
- **Partially implemented**: email extraction. Rules read a pasted email on `/read-email`; measured on synthetic emails only. See `docs/EXTRACTION.md`.
- **Partially implemented**: Gmail import prototype on `/gmail`, in the browser only. Works on a real mailbox, accuracy on real recruitment emails unknown. See `docs/GMAIL.md`.
- **Partially implemented**: landing page on `/`, navigation and hero only.
- **Not started**: accounts, database, continuous Gmail sync, billing. Never describe these as available.
- **Next**: try the Gmail prototype on the founder's mailbox. Then M3 accounts and database, M4 Gmail history import with testers.

Decisions and their reasons: `docs/DECISIONS.md`.

## Commands

`npm run dev` · `npm run lint` · `npm run typecheck` · `npm test` · `npm run build`

All four checks must pass before a change is called done.

## Architecture

- `src/domain/`: pure TypeScript, no React, storage or clock access. Time and ids are injected.
- `src/extraction/`: pure TypeScript, turns an email into a proposed change. `corpus/exam.ts` is for measuring: never tune a rule on it.
- `src/ingestion/`: reads a mailbox and turns it into applications. Only `gmail.ts` and `google-sign-in.ts` know Google.
- `src/data/`: persistence behind `ApplicationRepository`, plus demo data.
- `src/components/applications/`: application UI. `applications-provider.tsx` is the only place that talks to a repository.
- `src/app/(marketing)/`, `src/components/marketing/`: public website, server-rendered. `src/app/(app)/`: the workspace, not indexed.
- `src/components/ui/`: shadcn/ui primitives.
- `src/lib/labels.ts`: French copy for domain values.

## Rules

- Code, comments and docs in English. UI copy in French: informal "tu" in the app, "vous" on the public website.
- `stage` (how far) and `outcome` (how it ended) are separate. Closing keeps the stage.
- `events` is append-only. Never edit or drop past events.
- Unknown values are `null`, never guessed.
- Validate everything entering the domain with Zod, including stored data. Never overwrite data that fails to parse.
- URLs must be http(s) before being rendered as links.
- No fake numbers, no page without a function. Demo data is fictional, labeled and never mixed with user data.
- Rates are always shown with their counts.

## Privacy and security (applies as soon as email is involved)

- Never persist or log email bodies, HTML, subjects or attachments, including in job payloads and error reports.
- Email content is untrusted input: the model reading it gets no tools, secrets or other users' data.
- Gmail data must not train shared models (Google Limited Use).
- No claim such as "zero retention", "GDPR compliant" or "Google verified" without proof.

## Needs the founder's approval

Paid services, new production dependencies, deployment, access to real mailboxes, architecture changes.
