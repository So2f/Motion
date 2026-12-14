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
- Product name: "Motion" and "Autopilot" are both used by existing products.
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
