# Krishna Trailor Company

Public website and admin CMS for Krishna Trailor Company. Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Supabase (Postgres, Auth, Storage).

- Architecture: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- Admin guide for staff: [`docs/ADMIN_GUIDE.md`](docs/ADMIN_GUIDE.md)
- Content status: [`docs/WEBSITE_CONTENT.md`](docs/WEBSITE_CONTENT.md)
- Open items: [`docs/TODO.md`](docs/TODO.md)
- Image prompts: [`docs/IMAGE_PROMPTS.md`](docs/IMAGE_PROMPTS.md)

## Prerequisites

- Node.js 24 and pnpm
- Docker Desktop (running), for the local Supabase stack

## Setup

```bash
pnpm install

# Local Supabase (Postgres, Auth, Storage, Studio). Needs Docker running.
pnpm exec supabase start
pnpm exec supabase db reset     # applies supabase/migrations and supabase/seed.sql

# Environment
cp .env.example .env.local
pnpm exec supabase status -o env   # copy the local URL, anon key and service_role key into .env.local
```

`.env.local` must define:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase API URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key (safe in the browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only. Bypasses RLS. Never expose or commit it. |
| `ENQUIRY_IP_PEPPER` | Secret used to hash client IPs for enquiry rate limiting |
| `NEXT_PUBLIC_SITE_URL` | Public origin for canonical URLs, sitemap and JSON-LD. Defaults to `http://localhost:3100` when blank |
| `SUPABASE_DB_PASSWORD` | Only for `supabase db push` to a hosted project |

Create the first admin account (prompts for email and password):

```bash
pnpm create-admin
```

## Run

```bash
pnpm dev        # http://localhost:3000, admin at /admin/login
```

## Test

```bash
pnpm test         # unit tests (Vitest), no network
pnpm test:int     # integration tests (RLS, seed, queries, rate limit); needs local Supabase running
pnpm e2e          # Playwright (chromium); starts its own dev server on port 3100
pnpm lint         # ESLint
pnpm build        # production build
pnpm check:leak <sentinel>   # after `pnpm build`: fails if the sentinel string is in the client bundle
```

`pnpm e2e` writes `.env.local` with local keys if it is missing, and creates and deletes its own admin and non-admin accounts with random passwords. Run e2e and build through `scripts/with-lock.sh` when other processes share the port or `.next`:

```bash
scripts/with-lock.sh pnpm e2e
```

## Database

- Migrations live in `supabase/migrations/` and run in filename order. Numbers `0005` to `0009` are intentionally absent.
- Local: `pnpm exec supabase db reset` rebuilds from migrations and seed. Do not run it while other processes use the stack.
- Hosted: `pnpm exec supabase link --project-ref <ref>`, then `pnpm exec supabase db push`. Push migrations only. Load `supabase/seed.sql` separately if you want the starting content.

## Deploy (Hostinger)

The app runs as a Hostinger Node.js web app (hPanel). It is a Next.js server, so plain file hosting does not work. The database, auth and uploaded media stay on Supabase.

1. Create the hosted Supabase project, push the migrations (see Database) and disable public sign-ups.
2. In hPanel, add a Node.js web app. Connect the Git repository, or upload a ZIP made with `git archive --format=zip -o ktc.zip HEAD` (committed files only).
3. Choose framework Next.js, Node 22 or 24, package manager pnpm, build command `pnpm build`.
4. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL` (the live origin, no trailing slash) and `ENQUIRY_IP_PEPPER` (at least 16 characters) before the first build.
5. In Supabase Auth, set the site URL and redirect URLs to the live domain.
6. Create the first admin by running `pnpm create-admin` with the hosted project's values in `.env.local`. Do not commit that file.
7. Check the site images, `/sitemap.xml`, `/robots.txt` and an admin upload on the live domain.

## Project layout

```
src/app/          routes: (site) public pages, admin/ screens, api/ route handlers
src/components/   site/ (public design system and motion), admin/ (forms, lists, media library)
src/lib/          auth, env, Supabase clients, public query layer, admin actions, validation
supabase/         migrations, seed, local config
e2e/              Playwright specs
tests/support/    integration-test helpers
scripts/          create-admin, secret-leak check, lock helper
```
