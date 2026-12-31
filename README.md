# Cribdeck Cheat Sheet Library

Free web development cheat sheets, written in Thai by a first-year student.

**Live demo:** <https://cribedeck-cheat-sheet-library.vercel.app/>

**Try the admin page:** open [`/tags`](https://website-kit-wine.vercel.app/tags) and use the passcode `phuwanai24`. It is a demo passcode, shared on purpose so you can create, rename and delete tags.

> Cribdeck is a fictional brand made as a portfolio project. The contact address on the site is not real, and the starting download numbers are random demo data.

## Sheets

| Sheet | Topic | Pages |
|---|---|---|
| TypeScript and React | Frontend | 28 |
| Next.js App Router | Frontend, Full-stack | 27 |
| Node.js and Express | Backend, Full-stack | 18 |
| PostgreSQL | Database, Full-stack | 30 |
| Mark Bike full-stack project | Full-stack | 30 |
| Figma design for Mark Bike | Design | 9 |

## What it does

- **Browse.** Search, filter by tag, sort and preview a sheet before downloading.
- **Count downloads on the server.** The button goes to `/dl/[slug]`, which calls one SQL function. It logs the download and adds 1 to the counter in a single transaction. The same visitor is not counted twice within a minute.
- **Live counters.** Open two tabs and download in one. The number in the other tab changes without a refresh (Supabase Realtime).
- **Stats page** (`/dashboard`). Totals, today, unique visitors (Bangkok time), downloads per tag, a 7-day chart and CSV export.
- **Tag admin** (`/tags`). Behind a passcode that is checked on the server. The demo passcode is at the top of this file.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase (Postgres and Realtime), Vercel.

## How it works

```
click Download
  -> GET /dl/[slug]                 (route handler, server)
  -> track_download(slug, visitor)  (SQL function: log the row, add 1)
  -> redirect to /cheatsheet/<file>.pdf

change in the kits table
  -> Supabase Realtime
  -> the catalog and dashboard update
```

In the code and the database a sheet is called a `kit`, because the project started as a press kit library.

| Table | What is in it |
|---|---|
| `kits` | one row per sheet: title, description, file path, download count |
| `tags` | tag names |
| `kit_tags` | which sheet has which tag |
| `downloads` | one row per download, with an anonymous visitor id |

Row Level Security is on for every table. The browser can read `kits`, `tags` and `kit_tags`, but not `downloads`.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Create `.env.local` and never commit it:

```
NEXT_PUBLIC1=          # Supabase project URL
NEXT_PUBLIC2=          # Supabase anon key
SUPABASE_SERVICE=      # server only
ADMIN_PASSCODE=        # server only
COOKIE_SECRET=         # server only, long random string
```

Then run the files in `supabase/` in order, `01` to `07`, in the Supabase SQL Editor. Run `04-seed.sql` once only. `07-cheatsheets.sql` replaces its data with the cheat sheets.

## Known limits

- The PDFs are public files, so a direct file link downloads without being counted.
- No file upload. Sheets are added with SQL.
- One shared passcode and no real rate limit. Fine for a demo, not for real use.
- Free Supabase projects pause after 7 days without use. The site can fail until the project is restored.

## What I learned

Building a search bar and filters, connecting a Next.js page to a SQL database, and counting downloads safely on the server.

I built this with help from an AI assistant.

Technology logos on the covers belong to their owners.
