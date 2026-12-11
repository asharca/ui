# Orbit AI Teammates

A black, motion-rich multi-page site for AI teammate products, built as an independently installable, static-exportable Next.js 16 / React 19 / Tailwind CSS 4 / Motion 12 app. Six original circular bot mascots carry the brand, and each section shows the product at work.

## Run and deploy

```sh
bun install
bun run dev
bun run typecheck
bun run build
```

`bun run build` writes a static site to `out/`. Deploy it to any static host that serves directory indexes. Routes use trailing slashes. Set `NEXT_PUBLIC_BASE_PATH` when you serve from a sub-path. The app has no API routes, remote fonts, required environment variables, or parent-directory imports. Geist ships locally from `app/fonts/` under the SIL Open Font License.

## Routes

- `/`: Announcement pill, a "Hire your first bot" hero with an animated mascot, and a live macOS-style Orbit window. Its sidebar holds pinned and recent bots. Each bot types and streams a conversation with tool-call badges and a finished-task card. Until you pick a bot, the window tours them in turn. Bot updates float over the window, and you can approve, decline or undo a refund. Below the window: four feature cards that play (a bot signs itself in, records a workflow, takes live call notes, saves a rule to memory), a job picker built on beUI pill tabs, a pricing preview, playbooks, an FAQ and a closing CTA.
- `/bots/`: Filterable bot directory (All, Sales, Marketing, Support, Product, Finance, Ops).
- `/bots/<slug>/`: One static page per bot (`outbound`, `launch`, `support`, `growth`, `onboarding`, `finance`, `travel`), produced by `generateStaticParams`. Each page has a cursor-following mascot, a typical-day timeline that draws as you scroll, the bot's rules, its connected tools with permission levels, and a sample chat that plays scripted answers to suggested questions.
- `/pricing/`: Monthly/annual toggle with rolling prices, Starter, Pro, Max and Enterprise plans, a full comparison table and a Talk to sales form.
- `/security/`: SOC 2, encryption and isolated-VM architecture cards, security principles, per-bot permission boundaries and a live audit log you can pause.
- `/download/`: macOS (Apple Silicon and Intel), Windows and Linux cards, with the visitor's platform highlighted. Also quick setup steps and collapsible release notes.

## Customize

All copy, bots, conversations, plans, security events and releases live in `features/orbit/data.ts`. Add a bot to `bots` and it appears in the directory and footer, and gets its own static page. Add its slug to `jobPicks` or `appWindow` to feature it on the home page. Theme tokens are CSS variables in `app/globals.css`. Motion tokens are in `lib/ease.ts`. Every animation respects `prefers-reduced-motion`: it keeps opacity and color changes and drops movement.

## Service boundary

This template is a browser-local demonstration. Conversations, the audit log and bot activity are scripted from `data.ts`. They are not produced by a model or a backend.

- **Downloads**: no installers ship. Set `href` on each entry in `platforms` to your release URL and the buttons become real download links. Until then, a button explains that no installer is attached; it never pretends a download started.
- **Talk to sales**: the form opens a pre-filled email to `site.salesEmail` in the visitor's own mail app. To send the request to your CRM instead, replace `onSubmit` in `features/orbit/pricing.tsx`.
- **Sign in** points to the setup step on the download page, because signing in happens inside the desktop app.
- **Tool tiles** are monograms in each brand's color. No third-party logos are bundled.
