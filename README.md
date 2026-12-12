# KitHub: Website Kit Template 

**Live demo:** [https://<โดเมน-production>](https://website-kit-wine.vercel.app/)

A press and brand kit catalog for a **fictional brand** (KitHub), built as a portfolio project.
Visitors browse kits, search, filter by tag and download. Every download is counted in a database
and shows up **live** (no refresh) on the catalog and on a stats dashboard.

> KitHub is not a real company. All names, data and images are made up. The press email is not real.

![Catalog](docs/screens/home.png)

| Dashboard | Tags admin |
|---|---|
| ![Dashboard](docs/screens/dashboard.png) | ![Tags admin](docs/screens/tags.png) |

## What it does

- **Counts every download on the server.** The Download button goes to `/dl/[slug]`, which calls one SQL function that logs the download and adds 1 to the counter in a single transaction. The same visitor is not counted twice within a minute.
- **Live counters.** Open the catalog in two tabs and download in one: the number moves in the other without a refresh (Supabase Realtime).
- **Stats dashboard.** Totals, today and unique visitors (Asia/Bangkok time), downloads per tag, recent activity, a 7-day chart and CSV export.
- **Tag admin behind one passcode.** The passcode is checked on the server and the session is a signed HttpOnly cookie. Every Server Action checks it again, so calling an action directly does not work either.
- **Row Level Security on every table.** The browser can only read `kits`, `tags` and `kit_tags`. The download log is never readable from the browser.

**Stack:** Next.js (App Router), TypeScript, Tailwind, shadcn/ui, Supabase (Postgres and Realtime), Vercel.
**Design:** Swiss grid, Funnel Display and Funnel Sans, one orange accent. No CI by design: checks are run by hand.

## Known limits

- Kit files live in `public/kits/`, so someone who knows a direct file URL can download without being counted.
- No file upload. Kits are seeded from SQL.
- One shared passcode with only a one second delay after a wrong try. There is no real rate limit, so this is fine for a demo and not for real use.
- Supabase free projects pause after 7 days without use. The first visit after a pause can fail until the project is restored.
- Filtering and sorting run in the app, which is fine for six kits but not for thousands.

The rest of this file is the plan I followed to build it: branches, tickets and checks.

---

## 1. Pages

| Route | What it does |
|---|---|
| `/` | Catalog. Search, tag filter, sort, Preview modal, Download button, live download counter per kit. |
| `/dashboard` | Live stats: total downloads, today, unique visitors, downloads per tag, recent activity, 7-day bars, CSV export. |
| `/tags` | Tag management behind one passcode: create, rename, delete tags, assign kits to tags. |

---

## 2. How it works (read this first)

```
Browser ──click Download──▶ GET /dl/[slug]  (Route Handler, server)
                                │ calls SQL function track_download(slug, visitor_id)
                                │   - inserts a row in `downloads`
                                │   - adds 1 to kits.download_count   (one transaction)
                                │   - ignores the same visitor + kit within 1 minute
                                ▼
                           redirect to /kits/<file>   (file in public/kits/)

Postgres change on `kits` ──Supabase Realtime──▶ Catalog page   (updates the number)
                          └─────────────────────▶ Dashboard      (a "ping" → refetch /api/stats)
```

Why it is built this way:

- **Counting happens on the server** (`/dl/[slug]`), not in the browser. The browser cannot fake a count by calling a public API with any number.
- **One SQL function does insert + increment together**, so the counter and the log never disagree.
- **Realtime uses Supabase**, not SSE. Vercel serverless functions do not keep long connections open, so a database-pushed event fits better.
- **Visitors are anonymous.** A random `visitor_id` cookie is the only identifier. No names, emails or IPs are stored.
- **Secrets stay on the server.** Service-role key and `ADMIN_PASSCODE` are never `NEXT_PUBLIC_`, never logged, never committed.
- **Known limit:** kit files live in `public/kits/`, so someone who knows the direct URL can skip counting. Accepted for this demo.
- **"Today"** is computed in Asia/Bangkok time.
- A kit with several tags counts toward each of its tags.

### Data model

| Table | Columns |
|---|---|
| `kits` | id, slug, title, description, meta (e.g. "ZIP · 8 files · 1.2 MB"), thumbnail_url, file_path, download_count, created_at |
| `tags` | id, name, slug |
| `kit_tags` | kit_id, tag_id |
| `downloads` | id, kit_id, visitor_id, created_at |

Row Level Security is on for all tables. Public read policies exist only for `kits`, `tags`, `kit_tags`. `downloads` has no public policy.

### Folder map (target)

```
app/
  page.tsx                 catalog (server component, reads searchParams)
  dashboard/page.tsx       dashboard
  tags/page.tsx            tag admin (checks passcode on the server)
  dl/[slug]/route.ts       counts a download, then redirects
  api/stats/route.ts       numbers for the dashboard
  api/export/route.ts      CSV export (stretch)
components/
  ui/                      shadcn components (generated, do not hand-edit much)
  kit-row.tsx  filter-bar.tsx  preview-dialog.tsx  live-counter.tsx
  navbar.tsx  footer.tsx  press-contact.tsx
lib/
  supabase/server.ts       server client (service role, server only)
  supabase/browser.ts      browser client (anon key, read + realtime)
  admin.ts                 requireAdmin() passcode check
  types.ts                 shared TypeScript types
supabase/
  01-schema.sql ... 06-stats.sql   run in order in the Supabase SQL editor
public/kits/               downloadable files
```

---

## 3. How the work is split

**Rules for the split**

- **6 branches**, each one a feature that can be shown on its own.
- **At most 10 tickets per branch** (the plan uses 4–8). Tickets are big enough to finish in about 30–90 minutes. No tiny sub-tasks.
- One ticket = one commit (or a few). One branch = one pull request into `main`.
- Order matters: `foundation → database → catalog → dashboard → tags-admin → release`. Start each branch from the latest `main` after the previous branch is merged.
- Each branch is a **Pull Request on GitHub** (see "GitHub workflow" below).

**How each ticket is worked (learning loop)**

1. **Claude gives the skeleton:** file names, function signatures, `// TODO` comments and the idea in plain words.
2. **You write the body** (or Claude writes it and you rewrite it from memory afterwards).
3. **Explain it back** in 3 sentences, in your own words. If you cannot, the ticket is not finished.
4. Run `npm run lint; npm run build`, then commit.

The goal is to understand the code and explain it, not to type every line alone.

**Working rules**

- No CI. Do not add `.github/workflows`. Before every push run `npm run lint; npm run build` by hand.
- Vercel preview deploys of a branch are fine (that is hosting, not CI).
- Do not commit `.env.local`. Never paste real keys into chat.
- Commit messages in English, e.g. `feat(catalog): add kit row`.
- Merge a branch only when every ticket in it meets its "Done when".

### Branch overview

| # | Branch | Purpose | Tickets | Time box (all in one day) |
|---|---|---|---|---|
| 1 | `feat/foundation` | Style tokens, layout shell, brand data, first deploy | F1–F5 | 09:15–11:00 |
| 2 | `feat/database` | Tables, security rules, counting function, seed data | D1–D5 | 11:00–12:15 |
| 3 | `feat/catalog` | Page `/`, download route, realtime counters | C1–C8 | 13:00–16:00 |
| 4 | `feat/dashboard` | Page `/dashboard` with live stats | S1–S5 | 16:00–17:30 |
| 5 | `feat/tags-admin` | Page `/tags` with passcode | A1–A5 | 18:15–19:45 |
| 6 | `chore/release` | Metadata, responsive, final test, final README | R1–R4 | 19:45–21:00 |

Total: 32 tickets. Everything must be merged and live **by 23:00 on the same day**.

### Day schedule

| Time | What |
|---|---|
| 09:15–12:15 | Branch 1 and 2 |
| 12:15–13:00 | Lunch |
| 13:00–16:00 | Branch 3 (the biggest one, protect this time) |
| 16:00–17:30 | Branch 4 |
| 17:30–18:15 | Dinner |
| 18:15–19:45 | Branch 5 |
| 19:45–21:00 | Branch 6 |
| 21:00–22:00 | Final production test (checklist in section 7) |
| 22:00–23:00 | **Buffer only.** Fix bugs, never start new features |

**Checkpoints.** If a branch is not merged 30 minutes after its time box ends, stop and cut from the list in section 5 instead of squeezing the next branch. Stretch tickets (S5 and similar) start only if the branch is ahead of schedule.

### GitHub workflow (one loop per branch)

```bash
git switch main
git pull
git switch -c feat/foundation          # 1. new branch from an up-to-date main
# ... work on one ticket ...
git add -p                             # 2. review what you stage
git commit -m "feat(foundation): add design tokens"   # one ticket = one commit
git push -u origin feat/foundation     # 3. first push of this branch
# repeat commits and pushes for each ticket
```

4. On GitHub open a **Pull Request** from the branch into `main`. Put the ticket list from this README in the description as a checklist and tick each one.
5. Vercel builds a **preview URL** for the PR. Open it and test there.
6. Read your own diff on the "Files changed" tab. Explain each file to yourself. This is the code review practice.
7. Merge with **"Create a merge commit"** (keeps each ticket commit visible in history), then delete the branch.
8. `git switch main; git pull` and start the next branch from the fresh `main`.

Notes: `main` is always the deployed version. Never commit straight to `main` after the first commit. If two branches touch the same file, the later one may show a merge conflict, which is normal and a good thing to practice. No GitHub Actions, no required status checks.

---

## 4. Tickets

Legend: **Done when** is the check. Items marked *(stretch)* are done last if time remains. Everything else is required.

### Branch 1: `feat/foundation`

- **F1 · First commit and deploy.** Commit the current setup to `main`, push to GitHub, connect the repo to Vercel. Done when: the default Next.js page is live on a `vercel.app` URL.
- **F2 · Design tokens.** In `app/globals.css` set fonts (Funnel Display, Funnel Sans), colors (paper, ink, orange accent) and `--radius: 0`. Done when: a test page shows the right fonts and colors, and shadcn buttons have square corners.
- **F3 · Layout shell.** `navbar.tsx` (numbered nav, active item in orange), `footer.tsx`, `press-contact.tsx` with a Copy email button; wire them in `app/layout.tsx`. Done when: all three routes (empty pages) show the same nav and footer.
- **F4 · Brand data.** Decide the 6 kits and 5 tags, write them in `supabase/04-seed.sql` draft, create thumbnails and kit files in `public/kits/`. Done when: every kit has a thumbnail and a downloadable file.
- **F5 · Supabase project and env.** Create the Supabase project, put keys in `.env.local` and Vercel env settings (server-only keys without `NEXT_PUBLIC_`). Add `lib/supabase/server.ts` and `browser.ts`. Done when: a test server component reads one row on localhost and on Vercel.

### Branch 2: `feat/database`

- **D1 · Schema.** `supabase/01-schema.sql` with the four tables and indexes. Done when: tables exist in Supabase.
- **D2 · Security rules (RLS).** Enable RLS everywhere; public `select` only on `kits`, `tags`, `kit_tags`. Done when: the browser client cannot read `downloads`, and can read `kits`.
- **D3 · `track_download` function.** SQL function: insert into `downloads` and add 1 to `download_count` in one transaction, skip repeats from the same visitor + kit within 1 minute. Done when: calling it twice quickly adds 1, a minute later adds another 1.
- **D4 · Seed data.** `supabase/04-seed.sql` loads kits, tags, `kit_tags`, plus some past downloads so the dashboard has history. Done when: the table counts match the design (6 kits).
- **D5 · Realtime and types.** `alter publication supabase_realtime add table kits;` and `lib/types.ts` for the row types. Done when: a change to `download_count` in the SQL editor arrives in a test listener.

### Branch 3: `feat/catalog`

- **C1 · Kit list from the database.** Server component fetches kits with their tags and renders a plain list. Done when: 6 kits appear from real data.
- **C2 · Kit row UI.** `kit-row.tsx` in the Swiss index layout (index, image, text, counter, buttons). Done when: it matches the Figma frame 1.
- **C3 · Search, tag filter, sort with URL state.** `filter-bar.tsx` changes `?q=&tag=&sort=`; the server page reads `searchParams`. Done when: a copied URL opens the same filtered view.
- **C4 · Download route.** `app/dl/[slug]/route.ts`: read visitor cookie (create if missing), call `track_download`, redirect to the file. Done when: clicking Download saves the file and the database count goes up by 1.
- **C5 · Live counters.** `live-counter.tsx` subscribes to Realtime on `kits` and updates the number, with the small "+1" marker. Done when: two browser tabs, download in one, the other updates without refresh.
- **C6 · Preview dialog.** `preview-dialog.tsx` (shadcn Dialog) as in Figma frame 1a, with Download and Copy boilerplate. Done when: Preview opens and closes with keyboard (Esc) and mouse.
- **C7 · Empty and error states.** No results message, failed download message. Done when: searching for nonsense shows a clear message.
- **C8 · Merge check.** Lint, build, click through on the Vercel preview. Done when: the whole catalog flow works in production.

### Branch 4: `feat/dashboard`

- **S1 · Stats queries.** `app/api/stats/route.ts` returns totals, today, unique visitors today (Asia/Bangkok), downloads per tag, recent activity, last 7 days, top kits. Done when: the JSON matches the seed data when checked by hand.
- **S2 · Dashboard layout.** Page with KPI numbers and the per-tag table (8 + 4 split, no cards). Done when: it matches Figma frame 2.
- **S3 · Recent activity and 7-day bars.** Recent list and a simple bar chart (today in orange). Done when: bars show real numbers.
- **S4 · Live updates.** Subscribe to Realtime on `kits` as a ping, then refetch `/api/stats`. Done when: downloading on `/` changes the dashboard numbers within a couple of seconds.
- **S5 · CSV export with range.** *(stretch)* `app/api/export/route.ts` plus the 7 days / 30 days / All time selector. Done when: the downloaded CSV matches the chosen range. If skipped, remove the button.

### Branch 5: `feat/tags-admin`

- **A1 · Passcode check.** `lib/admin.ts` `requireAdmin()`: compare with `ADMIN_PASSCODE`, signed HttpOnly cookie, about 1 second delay after a wrong code. Done when: a wrong code is rejected and a correct one sets the cookie.
- **A2 · Passcode gate page.** `/tags` shows the gate when not signed in (Figma frame 3a). Done when: visiting `/tags` without the cookie never shows tag data.
- **A3 · Tag list and create/rename/delete.** Server Actions that call `requireAdmin()` first. Done when: changes persist after refresh.
- **A4 · Assign kits to tags.** The "Kits with this tag" checklist writes `kit_tags`. Done when: the catalog filter reflects the new assignment.
- **A5 · Sign out.** Clear the cookie. Done when: after sign out the gate comes back.

### Branch 6: `chore/release`

- **R1 · Metadata and social image.** Page titles, description, one static OG image. Done when: a link preview tool shows title and image.
- **R2 · Responsive pass.** The grid works on a phone width (rows stack, nav collapses). Done when: no horizontal scroll at 390 px.
- **R3 · Production test.** On the real Vercel URL: download, live counter in two tabs, dashboard update, tag edit, passcode. Done when: every item in the checklist below is ticked.
- **R4 · Final README.** Add screenshots, live URL, what was learned. Done when: the README tells a stranger what this is in one minute.

---

## 5. If time runs short (cut in this order)

1. S5 CSV export with range
2. 7-day bar chart (S3 keeps the recent list)
3. Sort options (keep only "Most downloaded")
4. A4 assigning tags in the UI (tags fixed in the seed)
5. S4 realtime on the dashboard (fall back to refetch every few seconds)

**Never cut:** C4 download route + counting · C5 live counters on `/` · per-tag table on the dashboard · A1/A2 passcode.

## 6. Out of scope for now

Mini-CMS with file upload and Draft/Published, zip bundles generated on request, Supabase Storage / R2 with signed links, per-kit pages with dynamic OG images, JWT/middleware auth and database rate limiting, SSE.

## 7. Final test checklist

- [ ] Download a kit: file saves, count +1, repeat within 1 minute does not add
- [ ] Two tabs: counter on `/` moves without refresh
- [ ] `/dashboard` numbers move after a download
- [ ] Search, tag filter and sort work, and the URL can be shared
- [ ] `/tags` shows nothing without the passcode; changes persist
- [ ] No secret in the browser bundle or in git (`git grep -i service_role`)
- [ ] `npm run lint; npm run build` pass, and the Vercel production URL works

## 8. Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Create `.env.local` (never commit it):

```
NEXT_PUBLIC1=...
NEXT_PUBLIC2=...
SUPABASE_SERVICE=...   # server only
ADMIN_PASSCODE=...              # server only
COOKIE_SECRET=...               # server only, random long string
```

Then run the files in `supabase/` in order (`01-schema.sql` to `06-stats.sql`) in the Supabase SQL editor. Run `04-seed.sql` only once, because running it again duplicates the download history.
