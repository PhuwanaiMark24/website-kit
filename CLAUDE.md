# CLAUDE.md

Cribdeck: a small catalog site where visitors download web development cheat sheets, with live download counters and a stats dashboard. In code and in the database a sheet is still called a `kit`. Portfolio demo with a fictional brand. Next.js (App Router) + TypeScript + Tailwind + shadcn/ui, Supabase (Postgres + Realtime), deployed on Vercel.

## Read before any task

- `AGENTS.md`: Next.js 16 notes. Check `node_modules/next/dist/docs/` before using any Next.js API (route handler params and `cookies()` may be async).
- Design direction below. If it is not filled in, stop and ask before writing UI code.
- Plan and decisions live in the Claude Project doc `presskit-plan.md` (pages, data model, schedule, cut list).

## Pages

1. `/` catalog: search, tag filter, sort, sheet rows, download counters that update live.
2. `/dashboard` real-time stats: totals, today, unique visitors, per-tag table, 7-day chart, recent activity.
3. `/tags` tag management behind one shared passcode (env `ADMIN_PASSCODE`, signed cookie). No user accounts.

## About the developer

- New to React. This project is how I learn. I write the code by hand.
- Explain in **Thai**. Keep code, comments, commit messages and site copy in **English**.
- Do not write whole features for me. Explain the idea, show a short snippet only when I ask, then review what I wrote.
- For every new or changed component, say what it does, its props, and which React concept it uses.

## Working rules

- Small steps. One ticket = one change I can read in a few minutes.
- No CI. Do not create `.github/workflows`. Before pushing, I run `npm run lint; npm run build` by hand (PowerShell: use `;`, not `&&`).
- Do not commit, push or install packages without asking me first.
- Never invent real people, brands or data. The brand is fictional; say so in the footer.
- Secrets (`SUPABASE_SERVICE`, `ADMIN_PASSCODE`, DB URLs) are server-only. Never prefix with `NEXT_PUBLIC_`, never log, never commit `.env.local`. Never paste real keys into chat.
- Download counting goes through the route handler `/dl/[slug]` (record, then redirect). Do not trust the client to report downloads.
- Visitors are anonymous: a random `visitor_id` cookie only. Store no names, emails or raw IPs.

## Frontend Design Rules (Anti-AI Slop)

Before writing any UI code, commit to a distinct visual direction (e.g., Editorial, Swiss Grid, Tactile Print, or Brutalist) and define CSS custom properties for colors (1 dominant accent, 2-3 neutrals) and a clear typographic scale.

STRICTLY AVOID:
- Generic default fonts (Inter, Roboto, Arial); pair one characterful display font with one clean body font.
- Purple/indigo gradients, excessive glassmorphism, uniform drop shadows, and generic bounce/scroll animations.
- Cookie-cutter layouts (centered hero + 3 identical feature cards with icon badges). Vary section width, alignment, and visual rhythm.
- Highlighting a single word in headlines with italic or accent color.
- Placeholder copy ("Elevate", "Seamless", Lorem ipsum); write concrete, domain-specific microcopy.

### How this applies with shadcn/ui

shadcn components give behavior (dialog, select, table, toast). Their default look is generic, so restyle through tokens only: fonts, colors and radius in `app/globals.css`, once. Do not hand-tweak each component. Vary layout at the page level instead.

### Design direction: Swiss grid (decided 12 Dec 2026, Figma file `W0ChiZvGKYPEXaJmdHPXtx`)

Flush-left type, hard rules instead of cards, huge numerals, one loud accent.

- **Accent (1 only):** signal orange `#FF4F1F`. Always put ink text on it, never paper-colored text (contrast). Use it only for: the active nav block, the live dot, the `+1` badge, today's chart bar, the primary action fill.
- **Neutrals:** paper `#F3F1EC` (background), ink `#111111` (text and rules), muted `#6B6A66` (secondary text). Helpers: pale `#E4E1D9`, mid `#C9C5BA`, light rule `#CFCBC2`.
- **Fonts:** display = **Funnel Display** (Bold/ExtraBold, tracking -2%), body = **Funnel Sans** (Regular/Medium/SemiBold). Both are open-licensed Google Fonts and cover Latin only, so site copy stays English. Load with `next/font/google`; if Next 16 does not list them, use `@fontsource-variable/funnel-display` and `@fontsource-variable/funnel-sans`.
- **Type scale (px):** 11 caps label (tracking +8%) · 13 · 15 body · 18 lead · 22-24 table figures · 36-52 sheet titles · 64-96 counters · 148-164 page titles.
- **Grid:** 1440 wide, 12 columns, 48 margin, 24 gutter (column = 90). Spans: 3 = 318, 5 = 546, 8 = 888, 9 = 1002, 12 = 1344.
- **Shape:** radius 0 everywhere. 1px ink rules between rows, 2px ink rules above sections. No shadows, no gradients, no icon badges.
- **Layout rhythm:** `/` is a ruled index, not a card grid. Row = 90 index | 318 image | 546 text | 318 counter + download. The first row is larger (taller image, 52px title). `/dashboard` has no cards: numerals separated by rules, tables and lists on an 8 + 4 column split.
- **Labels:** small caps with section markers like `(A) Downloads by tag`. Numbered nav: `01 Sheets`, `02 Dashboard`, `03 Tags`.
- **Implementation:** set the fonts, colors and `--radius: 0` once in `app/globals.css`. shadcn components inherit them; do not restyle components one by one.
