# Harbor AI CRM

An AI-native CRM for small sales teams: a pipeline board, deals, contacts, companies, a unified inbox, reports, and an assistant that answers from your workspace. Package `@asharca/harbor-crm-template`; Next.js 16 static export, React 19, strict TypeScript, Tailwind CSS 4, Motion and Lucide.

## Run and export

```sh
bun install
bun run dev
bun run typecheck
bun run build   # writes the static site to out/
```

Deploy `out/` to any static host with directory-index support. Set `NEXT_PUBLIC_BASE_PATH` when serving from a sub-path.

## Routes

- `/` — Today: morning AI briefing, checkable priority tasks (today / tomorrow / this week), at-risk deal health with score rings, and the team activity feed.
- `/deals/` — Kanban pipeline (Lead → Closed Won) with live column totals, search, owner and health filters, drag and drop, Shift+←/→ keyboard moves and step buttons on touch. Any card opens the deal drawer: stage stepper, AI health breakdown, suggested next steps (one click to a task), editable next step and champion flag, line items, notes and an activity timeline.
- `/contacts/` — sortable, searchable table with saved views (All, Champions, Needs follow-up, My contacts) and a profile panel with deals, conversations and colleagues.
- `/companies/` — account cards or table with ARR, pipeline, open deals, health and key contacts, plus an account panel with a Harbor summary.
- `/inbox/` — threads grouped by day with search and unread filter, an AI summary banner listing open questions, one-click streamed reply drafts in three tones, and a contact panel.
- `/reports/` — revenue vs target by month, quarter forecast, stage conversion funnel, win/loss and rep leaderboard as SVG charts, with CSV export of the pipeline.
- `/settings/` — workspace name, AI toggles, default draft tone, team and a sample-data reset.
- `/login/` — split-screen sign-in with an auto-rotating “Your CRM, already on it” preview (Briefing / Deal health / Replies). Reach it from the profile menu’s **Sign out / Switch workspace**.

Press **⌘K** for search and **⌘J** (or the sidebar button) for Ask Harbor.

## AI and data boundary

All data is fictional sample data in `features/crm/data.ts`. Changes (stage moves, tasks, notes, replies, settings) persist in `localStorage` under `harbor-crm:v1`; an unreadable copy is replaced by the sample workspace with a notice.

Harbor’s AI is deterministic and local. `features/crm/insights.ts` scores deals from engagement and timing signals, and `features/ai/provider.ts` builds the briefing, thread summaries, reply drafts and assistant replies. Assistant actions (create task, move stage, open deal or thread, copy draft) are proposals the rep confirms with a click. To connect a real model, replace `generateAssistantReply` with a call to your provider that receives the same workspace snapshot and returns an `AssistantReply`.

Authentication, email sync and a backend require your own integrations: the sign-in screen does not verify credentials.
