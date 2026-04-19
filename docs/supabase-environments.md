# Supabase: Cloud vs local Docker, and production setup

This document explains how **Supabase Cloud** and **local Supabase (Docker)** relate to each other, when to use which, and how to wire **production** for SmartFound. Day-to-day commands remain in the main **[readme.md](../readme.md)**.

---

## 1. Two ways to run “Supabase”

| | **Local (Docker via CLI)** | **Supabase Cloud** |
|---|-----------------------------|---------------------|
| **What it is** | The Supabase CLI starts a **set of containers** on your machine: Postgres, PostgREST (REST API), GoTrue (Auth), Realtime, Storage, Studio, Mailpit, etc. | A **managed project** on Supabase’s infrastructure: hosted Postgres, global API URL, Auth, backups, dashboard. |
| **API base URL** | `http://127.0.0.1:54321` (shown as **Project URL** in `supabase status`) | `https://<project-ref>.supabase.co` |
| **Keys** | **Publishable** + **Secret** in CLI output (`sb_publishable_…` / `sb_secret_…` locally) | **anon** + **service_role** in **Project Settings → API** (same *roles* as local; different strings) |
| **Data location** | Data lives in **Docker volumes** on your PC; `supabase db reset` can wipe it | Data lives in **Supabase’s region**; retention/backups depend on plan and settings |
| **Email (Auth)** | **Mailpit** (or similar) at `http://127.0.0.1:54324` — emails are not sent to the real internet | Real SMTP / Supabase email settings; users get real magic links |
| **Best for** | Schema work, migrations, seed data, frontend/scraper integration **without** a cloud bill or network | **Production**, staging shared with a team, or any environment that must stay online |

**Important:** The **Next.js app and the Python scraper do not connect to raw Postgres** with a JDBC string for normal operation. They use the **Supabase HTTP API** (PostgREST) and **Auth**. That API exists both locally (CLI stack) and in the cloud—same client libraries, different URL and keys.

**Plain Postgres in Docker** (only the `postgres` image, no Supabase stack) is **not** a drop-in replacement: it does not provide `auth.users`, JWT helpers used in RLS (`auth.uid()`, `auth.role()`), or the REST layer. Use **`supabase start`**, not “Postgres only,” unless you are doing ad-hoc SQL.

---

## 2. Same application code, different configuration

- **Frontend** always needs `NEXT_PUBLIC_SUPABASE_URL` + **public** key (anon / Publishable).
- **Scraper** needs `SUPABASE_URL` + **service role** key (Secret / service_role) to insert/update with RLS bypass where intended.

You switch environments by **changing env vars**, not by changing TypeScript/Python business logic.

| Environment | `NEXT_PUBLIC_SUPABASE_URL` | Public key | Service key (scraper / server only) |
|-------------|----------------------------|------------|-------------------------------------|
| Local CLI | `http://127.0.0.1:54321` | Publishable from `supabase status` | Secret from `supabase status` |
| Cloud | `https://xxx.supabase.co` | **anon** key | **service_role** key |

Never expose the **service role / Secret** to the browser or `NEXT_PUBLIC_*` variables.

---

## 3. Schema and migrations

- SQL migrations live under **`supabase/migrations/`** in this repo.
- **Local:** `npx supabase db reset` applies migrations (and seed if configured). Requires `npx supabase start` first.
- **Cloud:** Apply the same SQL (SQL Editor, or `supabase link` + `db push` / migration workflow your team chooses).

Production should track **one source of truth** for schema (migrations in git); avoid hand-editing production only without a matching migration file.

---

## 4. Production-level setup (checklist)

Use this when moving from local dev to a **live** SmartFound deployment.

### 4.1 Supabase (cloud project)

1. Create a project at [supabase.com/dashboard](https://supabase.com/dashboard); choose **region** close to users.
2. Run migrations from `supabase/migrations/` in order (SQL Editor or CLI-linked workflow).
3. **Settings → API:** copy **Project URL**, **anon** key, **service_role** key (store service role only in secure stores).
4. **Authentication → URL configuration:** set **Site URL** to your production site (e.g. `https://app.example.com`). Add **Redirect URLs** including `https://your-domain/auth/callback` (and preview URLs if you use them).
5. Review **RLS** policies (already defined in migrations); confirm **service role** is not used from client-side code.
6. Optional: enable **Point-in-Time Recovery**, **backups**, and review **Database** settings per your org’s requirements (plan-dependent).

### 4.2 Frontend (e.g. Vercel)

1. Connect the Git repository; set **Root Directory** to **`frontend`**.
2. **Environment variables (Production):**
   - `NEXT_PUBLIC_SUPABASE_URL` = cloud Project URL  
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = **anon** key  
3. Deploy; verify `/jobs`, `/auth/login`, and API routes against **production** Supabase.
4. Add **custom domain** in Vercel and repeat Supabase Auth redirect URLs for that domain.

### 4.3 Scraper (GitHub Actions)

1. In the repo: **Settings → Secrets and variables → Actions**, add:
   - `SUPABASE_URL` — cloud Project URL  
   - `SUPABASE_SERVICE_KEY` — **service_role** key  
   - `OPENAI_API_KEY` — if classification is enabled  
2. Ensure [`.github/workflows/scraper.yml`](../.github/workflows/scraper.yml) is enabled and the schedule (`cron`) is acceptable.
3. Run the workflow manually once to verify green logs before relying on the schedule.

### 4.4 Security and operations

- Rotate keys if leaked; update Vercel + GitHub Secrets + any local `.env` copies.
- Do not commit `.env`, `.env.local`, or keys to git (see repo `.gitignore`).
- Monitor workflow failures (optional Issue creation is in the workflow YAML).
- Keep **staging** (optional second Supabase project + Vercel preview) separate from production credentials.

---

## 5. Quick reference

| Question | Answer |
|----------|--------|
| Is local Docker the same as Supabase Cloud? | **Same product surface** (API + Auth + DB concepts); **not** the same deployment. Data and keys differ. |
| Can I use only a Postgres container? | **Not** for this app’s normal path; you need the **Supabase stack** (or cloud). |
| What do I put in Vercel? | Cloud **URL** + **anon** key only. |
| What do I put in GitHub Actions for the scraper? | Cloud **URL** + **service_role** + OpenAI secret. |

For command-level steps (start, reset, status), see **[readme.md](../readme.md)**.
