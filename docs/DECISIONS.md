# Decisions

## 2026-12-14: M1, manual tracking

**Local storage behind an interface.** M1 is usable without accounts. `ApplicationRepository` lets a database replace it in M3 without touching the UI. Limits: one browser, no backup, lost if site data is cleared.

**Stage and outcome are separate.** The former single status could not say how far a rejected application had gone. The board groups finished applications in one "closed" column and asks for the outcome on drop.

**Append-only events.** Each progress change stores the full state before and after. This is the base for undoing automated updates later.

**Applied date defaults to today only when moving to "applied".** For later stages, the real date is unknown and stays empty.

**Response rate counts companies that answered**, positively or not. The former metric was actually the interview rate. Withdrawing is not an answer. Rates use the current stage, so fixing a misplaced card fixes the figures.

**Unreadable data blocks writes.** The app reports it and leaves the stored data as is. There is no recovery tool yet.

**Demo data lives in memory.** It used to be written into the user's own data.

**Old `motion.candidatures.v1` data is not migrated.** It could only contain demo entries, since the creation button did nothing.

**Teal 700 for primary buttons.** White text on the brand teal (#14b8a6) is not readable enough. The brand color remains the focus color.

**Removed:** Prisma (unused), `tailwindcss-animate`, `autoprefixer`, empty pages, invented trends and notifications.
**Added:** `zod` (validation), `vitest` (tests).

**`postcss` is overridden** because Next 15 bundles a vulnerable version. Remove the override once Next ships a fixed one.

## Open

- Supabase without Prisma for M3 (recommended).
- Product name: "Motion" is used by an existing product. "Autopilot" was dropped for "Motion Sync" (December 2026).
- Dark mode: color variables exist, but there is no switch yet.

## 2026-12-14: Original visual design restored

The founder prefers the original look to the plainer one first shipped in M1: colored columns, priority badges, raised cards, icon tiles and teal gradients. This overrides the brief's "avoid gradients" guideline.

Differences kept on purpose: no invented trends, notification bell or fake avatar; no links to empty pages; a darker gradient under white button text; no blur on columns, because it breaks the position of a dragged card. Column, priority and outcome colors live in `src/lib/styles.ts`.

## Board on the Applications page

The Applications page opens on the draggable board, with a switch to the list. It used to show only the list, so the board was easy to miss. The dashboard keeps its figures and the same board below them.

## M2, email extraction

**Rules before AI.** They are free, private, explainable and testable. An AI fallback stays an option for emails the rules cannot read, with approval.

**Two corpora.** Rules are tuned on one and measured once on the other. Details and limits in `docs/EXTRACTION.md`.

**Email events carry the email's date**, not the time they were added. The history shows the day only, marked "par email".

**Sample emails exist only in demo mode**, so fictional applications never reach the user's own data.

## Gmail prototype before accounts

Planned order was M3 (accounts), then M4 (Gmail). The founder pointed out that pasting emails one by one is worth little: the value is the automatic import. A browser-only prototype tests that first, with no server to build and no email leaving the user's machine. Continuous sync will still need M3.

**The whole first import is reviewed** before saving. Applying certain results without asking is left for continuous sync, once accuracy is known on real mailboxes.

**"Read an email" left the navigation.** It stays linked from the import page for people without Gmail.

## 2026-12-15: Landing page, navigation and hero

**Two route groups.** The public website does not load the workspace code. `/demo` is a shareable link that turns the existing demo on.

**The hero shows a simulated job search that never resets.** `src/components/marketing/showcase/` holds a pure state machine (`simulation.ts`), one timer (`use-simulation.ts`) and a presentation-only board. Two rounds of events keep every column between zero and three cards: what enters a column also leaves it. Applications only move forward, and older offers fade out. It stops when out of view, in a hidden tab or on demand, and does not start by itself with reduced motion.

**No animation library.** Cards are siblings positioned by CSS variables, so a card that changes columns stays the same element and CSS transitions do the rest.

**It is labeled as a simulation**, because automatic tracking does not exist yet. The automation-focused description is ready in `hero-section.tsx`, behind `SYNC_AVAILABLE` in `src/components/marketing/content.ts`.

**"Votre prochain emploi. L'esprit plus libre." rather than "Motion s'occupe du reste".** The second one promises the automation that is still to come. Geist is used on the website only; the app keeps Inter.

**The copy says what exists.** Automatic tracking is announced as coming. "Comment ça marche", "Tarifs" and "Se connecter" appear in the navigation with the pages they lead to.

**Secondary text is #646C66, not #71717A**, which falls to 4.27:1 on mint.

## 2026-12-15: Brand identity, Motion Sync scenarios, waiting list

**Real marks only where a source allows them.** Six drawings from Simple Icons (CC0) are bundled;
Gmail, LinkedIn and the platforms absent from Simple Icons keep neutral marks. See
`docs/BRAND_ASSETS.md`.

**A company's logo is found by its official website, never by its name.** `companyWebsite` and
`source` are optional fields of an application: existing data stays valid, nothing is migrated or
guessed. Pasting a posting link fills the source when it is empty.

**Real companies in the demos, invented events.** The demo mailbox stays fictional, because it
imitates real emails.

**The Motion Sync section plays four scenarios in a random order, never the same twice in a row**,
on a 7-second timeline. A rejection shows "Refus", the label the app uses, rather than "Refusée".

**Neon PostgreSQL with Drizzle**, chosen as the foundation for the future server data. Only the
waiting list exists for now. See `docs/DATABASE.md`.

**The waiting list never fakes success in production**, and the simulation used in development
says so on screen.

## Later: source analytics

With the source stored on each application, Motion can later show, without any new data: the
response rate by source, the time to a first answer by source, and which sources lead to
interviews. Computed in the browser from the user's own applications, never shared or aggregated
across users without a separate decision.
