# SDD ledger — plan: docs/superpowers/plans/2026-11-18-ktc-foundation-and-cms.md

Branch: feat/foundation-and-cms (user chose a new branch). Base commit: 6fbea9d (plan doc on master).
Spec: ~/.claude/plans/users-karun-downloads-priyanshi-devi-bh-dazzling-zebra.md (reachable, read).
Env: Node 24, pnpm 12, Docker Desktop installed but NOT running, Supabase CLI NOT installed, Playwright chromium present.
Models: implementers = sonnet (plan is prose, not full code); task reviewers = sonnet; final review = opus.

## Pre-flight scan

| Row | What I checked | Finding |
|---|---|---|
| T1 self | tests vs code vs files | Step 1 does `git init`; repo already initialised. `create-next-app@latest` may install Next 16, Global Constraints say Next 15. |
| T2 self | env throws at import vs Step 6 `pnpm build` | Build would fail with no env. Step 6 greps for the *name*, which proves little. |
| T1->T2 | tokens/fonts vs clients | no shared file; independent |
| T3 self | RLS "authenticated admin all" | `is_admin()` never defined. `site_settings` columns unspecified. No storage buckets created anywhere. `site_settings` has no `published` column so anon-select rule leaves contact info unreadable. |
| T3->T4 | T4 FKs to media_assets/business_divisions | ok; T4 consumes `is_admin()` from T3 |
| T4 self | enquiries vs T14 signed-URL attachments | no `attachment_path` column specified; `enquiry-attachments` bucket not created |
| T4->T5 | seed uses T4 tables | ok |
| T5 self | "9 client logos" in seed | Seed SQL cannot create storage objects; client names are not verified. Headline copy "exact headline copy from Global Constraints" is not in Global Constraints. |
| T5->T6 | queries read seeded rows | ok |
| T6 self | consumes media_assets url | ok after anon select on media_assets (already fixed in plan) |
| T6->T11/12 | screens write what T6 reads | ok |
| T7 self | e2e POSTs `/api/admin/services` | That route does not exist; T11 services use Server Actions. Test would hit a 404, not 401. |
| T7->T9 | requireAdmin consumed by media route | ok |
| T8 self | counts vs seed | ok (images=0 until upload) |
| T9 self | MIME check | client-declared MIME can lie; dimensions need an image lib. |
| T9->T10 | route consumed by Dropzone | ok |
| T10 self | usage lookup across FK tables | ok |
| T11 self | `SortableList` | no DnD dependency in stack; "avoid unnecessary dependencies" |
| T11->T12 | primitives composed by screens | ok |
| T12 self | smoke test needs auth fixture | E2E admin account fixture unspecified |
| T13 self | rate limit by IP | In-memory limiter does not work on serverless Vercel. No table for it. |
| T13->T14 | attachment path/signed URL | see T4 |

## Rulings

Ruling: Skip `git init` in T1 Step 1; commit on feat/foundation-and-cms — repo already initialised — none.
Ruling: Scaffold with `create-next-app@15` — Global Constraints say Next 15 — if wrong, a version bump later.
Ruling: T2 Step 6 builds with inline dummy env incl. sentinel `SUPABASE_SERVICE_ROLE_KEY=sentinel-service-role-DO-NOT-LEAK` and greps `.next/static` for the sentinel *value* — proves the secret value never ships, name-grep proves less — none.
Ruling: T3 defines `public.is_admin()` (security definer, reads `profiles`); all admin policies use it; T4+ consume it — plan omitted it — none.
Ruling: `site_settings` = `key text primary key, value jsonb not null`; anon SELECT unrestricted (public contact info only, never secrets); contact stored under key `contact` — spec requires editable contact details — none.
Ruling: T3 creates public bucket `media` + storage policies (public read, admin write); T4 creates private bucket `enquiry-attachments` and adds `enquiries.attachment_path text` — plan never created buckets — migration rework if wrong.
Ruling: T5 does NOT seed `client_logos` — names unverified and SQL cannot create storage objects; logos go in via admin media library; logged in TODO — user must upload 9 logos manually (or Plan 2 adds an import script) — minor.
Ruling: T5 headline copy = spec copy: "ANY LOAD. ANY ROAD.", "WE MOVE WHAT OTHERS CAN'T.", "WHEN THE LOAD IS EXTRAORDINARY, THE LOGISTICS MUST BE TOO.", "LET'S MOVE SOMETHING EXTRAORDINARY." — plan referenced copy that was not in Global Constraints — none.
Ruling: T7 adds `GET /api/admin/me` (200 identity or 401) for the auth E2E; the "unauthenticated POST returns 401 and writes nothing" assertion moves to T9 against `POST /api/admin/media` — `/api/admin/services` never exists — none.
Ruling: T9 validates by decoding with `sharp` (explicit dependency; it also yields width/height), not by trusting declared MIME; undecodable or non-allowed format => 400 — a lying Content-Type must not store an object — none.
Ruling: T11 `SortableList` uses accessible up/down buttons, no DnD library — no dependency, works on touch and keyboard — less flashy than drag, upgradeable later.
Ruling: E2E admin fixture: Playwright global-setup creates an admin via service role with a runtime-generated random password (never committed) and deletes it in teardown — T12 unspecified, security rule against committed creds — none.
Ruling: T13 rate limit is DB-backed: migration `0003_rate_limits.sql` with `enquiry_rate_events(ip_hash text, created_at)`, IPs stored hashed, counted via admin client — in-memory limiter fails on serverless — none.
Ruling: Tasks 3–5 need local Supabase: start Docker Desktop (`open -a Docker`) and add `supabase` as an npm devDependency (`pnpm exec supabase`) when T3 starts. Cloud keys are not needed until deployment — user said they would create the project; local covers the build — if Docker will not start, STOP and ask.

## Progress
Task 1: dispatched implementer (sonnet) agent acf4092a184969e0e, BASE 6fbea9d82127510a9ec4d824a3c475aea9336661, brief task-1-brief.md, report task-1-report.md
Task 1: implementer DONE_WITH_CONCERNS (commits d0068c2, 278023e; 6/6 tests, lint+build clean). Concerns: folder name @KTC invalid npm name -> package named `ktc`; added "type":"module"; extras = test script, fonts object export, deleted default public/ SVGs. Reviewer (sonnet) a85beb7f459b9f3ef dispatched against diff review-6fbea9d..278023e.diff.
Ruling: `"type": "module"` accepted provisionally — any later CommonJS config file must use `.cjs` — reviewer asked to check Next/eslint/postcss config extensions.
Task 1: complete (commits 6fbea9d..278023e, review clean; 0 Critical, 0 Important)
Parked Minor (T1 review): tokens.test.ts regex lacks trailing boundary/@theme scoping and uses cwd-relative path; `fonts` object unused; README/test-script duplicate. Revisit only if the test is touched again.
Task 2: dispatched implementer (sonnet), BASE 278023ef403910a9b37e072a45953b764162c543, brief task-2-brief.md, report task-2-report.md
Task 2: implementer DONE_WITH_CONCERNS (commit 190381b; 14/14 tests, lint/tsc/build clean, check:leak vacuous until a route imports admin.ts). Concern to adjudicate: env.ts also names SUPABASE_SERVICE_ROLE_KEY and is shared with client.ts (constraint says exactly one file: admin.ts). Reviewer dispatched.
Docker Desktop launched via 'open -a Docker' ahead of Task 3 (per ruling).
Task 2: review 1 = spec ❌ + Needs fixes (a3b4eaf216debd051). Important #1: key name in src/lib/env.ts:9,37 violates global constraint "exactly one file: admin.ts". Important #2: no non-vacuous guard that admin.ts starts with `import 'server-only'`.
Ruling: Task 2 brief step 3 ("optional in the schema") conflicts with the spec's Global Constraint (service-role key referenced in exactly one file, admin.ts) — spec is binding, so key handling moves wholly into admin.ts (direct process.env read + empty/whitespace check there); a public-only env module holds the two NEXT_PUBLIC_* vars and is what client.ts/server.ts import — costs a small refactor of env.ts + env.test.ts; no waiver granted.
Task 2: minor (deferred): scripts/check-no-secret-leak.sh treats grep exit 2 (error) like exit 1 (no match) -> false pass possible; distinguish rc=1 vs rc>1.
Task 2: minor (deferred): createAdminClient "present" test only asserts toBeDefined; z.url() accepts any scheme (restrict http/https); trim whitespace before min(1) on keys (also moves into admin.ts with the ruling).
Task 2: carry-forward: `pnpm check:leak sentinel-service-role-DO-NOT-LEAK` is vacuous until a route imports admin.ts. OWNER: Task 9 (first route importing createAdminClient) — its dispatch must require re-running check:leak against a build that includes the route and showing the sentinel is reachable only under .next/server.
Task 2: fix round 1/5 implemented (commit 25c8a4c, 17/17 tests, lint/tsc/build/check:leak clean, key name only in admin.ts + tests); scoped re-review dispatched.
Task 2: fix round 1/5 (2 addressed, 0 open; commits 190381b..25c8a4c)
Task 2: complete (commits 278023e..25c8a4c, review clean after 1 fix round; 3 minors deferred)
Ruling (T3+): integration tests that need a live DB are named `*.int.test.ts`, excluded from default `pnpm test`/`vitest run`, run by `pnpm test:int` via `vitest.int.config.ts` after `supabase start`; shared DB helpers live OUTSIDE src/ in `tests/support/` so the T2 name-confinement scan (src/ only, excludes *.test.*) stays green — plan named rls.core.test.ts; renamed rls.core.int.test.ts — if wrong, a rename.
Ruling (T3): profiles is a privilege boundary — RLS: authenticated may SELECT only own row; NO insert/update/delete policy for anon or authenticated (role changes only via service role / scripts/create-admin.ts); is_admin() is SECURITY DEFINER with `set search_path = ''` — else a user could grant themselves admin — none.
Ruling (T3): tests must also prove an authenticated NON-admin cannot write and an admin can; test users created via service-role auth admin API with runtime-random passwords, never committed — plan's tests only covered anon.
Ruling (T3): business_divisions shape pinned so T6 can rely on it: id uuid pk, slug text unique not null, name, tagline, summary, description, hero_media_id uuid null FK media_assets on delete set null, cta_label, cta_href, published, sort_order, verification_note, timestamps. media_assets.division_id <-> business_divisions.hero_media_id is circular: create both tables first, add the second FK with ALTER TABLE.
Ruling: T3/T4 reviewers on opus (RLS/security-sensitive); implementers sonnet.
Task 3: dispatched implementer (sonnet), BASE 25c8a4c6fa4067041b50081df2510b63db69a7f4, brief task-3-brief.md, report task-3-report.md. Reviewer plan: opus (security-sensitive).
Task 3: implementer DONE_WITH_CONCERNS (commit a611360; 33/33 int, 17/17 unit, lint/tsc clean; policy-mutation check = 6 tests fail when policies broken). Concerns: revoked default grants + minimal re-grants (verify authenticated admin write path works), media bucket has no size/MIME limits, local stack started with -x (skips studio etc.).
Task 3: carry-forward to Task 9: add `file_size_limit` (10MB) and `allowed_mime_types` (jpeg/png/webp/avif) to the `media` bucket via a migration (defense in depth beside route validation).
Task 3: review 1 (opus a4ee68cecc81abae7) = spec ✅, SQL/RLS verified against live DB (admin write path real, profiles unwritable, is_admin hardened, storage scoped to bucket 'media'). Important #1: tests/support/db.ts createTestUser leaks an auth user if profile insert/sign-in fails after auth.admin.createUser (happened in the RED run); remove() swallows deleteUser errors.
Task 3: minor (deferred): `verification_note` publicly readable on published divisions via table-level anon SELECT (consider column grants) — FINAL REVIEW TO TRIAGE.
Task 3: minor (deferred): media_assets rows tied to unpublished divisions visible to anon (storage_path/alt/caption) — brief mandates unrestricted select; revisit if drafts must stay private.
Task 3: minor (deferred): profile UPDATE/DELETE and "anon profiles sees nothing" tests don't assert error code 42501; admin-role update sets role to its existing value so re-read can't detect it.
Task 3: minor (deferred): storage overwrite test lacks the non-admin `member` upsert case; afterAll ignores cleanup errors; media_assets.sort_order nullable (brief-literal).
Task 3: fix round 1/5 implemented (commit 6e15c49, int 35/35, new test RED->GREEN, 0 leftover users); scoped re-review dispatched (sonnet).
Task 3: fix round 1/5 (1 addressed, 0 open; commits a611360..6e15c49)
Task 3: complete (commits 25c8a4c..6e15c49, review clean after 1 fix round; 7 minors + 2 re-review minors deferred)
Task 3: minor (deferred, re-review): tests/support/db.int.test.ts doesn't self-clean if the helper regresses (needs try/finally or an @example.test sweep); listUsers perPage 1000 only reads first page; "cleanup itself fails" branch untested.
Ruling (T4, security): plan's "anon may INSERT into enquiries" is NOT implemented. The anon key is public, so a direct PostgREST insert would bypass the zod validation and the rate limiting that T13 puts in `/api/enquiry`. `enquiries` therefore gets NO anon policy and NO anon grant; the route inserts through the service-role client after validation + rate limiting. Global Constraint "INSERT only on enquiries" is an upper bound, not a mandate. Test becomes: anon INSERT and SELECT on enquiries are both rejected (42501). T13 must insert via createAdminClient(). Costs nothing functionally; admin reads/updates enquiries as authenticated admin.
Ruling (T4): authenticated admin gets table grants select/insert/update/delete on every content table (revoke-then-grant, same model as T3); anon gets SELECT only on tables with a published column (+ project_images/gallery_album_media/page_content/seo_metadata gated through published parents or published flag), never on enquiries. enquiries gets length CHECK constraints on free-text columns (abuse guard). `enquiry-attachments` bucket is PRIVATE (public=false) with storage policies: admin-only SELECT/DELETE; NO anon or authenticated-non-admin access; uploads happen via service role in T13. Bucket policies scoped by bucket_id so they cannot widen `media`.
Ruling (T4): the implementer documents every table's final columns in the report so T6 (query layer) treats migration 0002 as source of truth.
Task 4: dispatched implementer (sonnet), BASE 6e15c4932832d63ef4a1781596969b29345fc52d, brief task-4-brief.md, report task-4-report.md. Reviewer plan: opus.
Task 4: implementer DONE (commit bb74346; int 191/191, unit 17/17, lint/tsc clean; mutation checks on 7 policy/grant breaks all caught).
Carry-forward T5: seeds must set published=true on page_content and seo_metadata rows (the implementer added `published` to both and gates anon on it) and approved=true on any testimonial meant to be visible (testimonials stay unpublished — none approved).
Carry-forward T6: project_images.media_id and gallery_album_media.media_id are nullable (set null) -> query layer must filter `media_id is not null`; fleet_category is a new enum; signed-in non-admins read published rows same as anon.
Carry-forward T13: insert enquiries via createAdminClient(); bucket enquiry-attachments is private, 10MB, jpeg/png/webp/avif/pdf.
Task 4: reviewer ad065260e9246b453 died mid-review (machine slept, API error) — resuming it via SendMessage; no verdict yet.
