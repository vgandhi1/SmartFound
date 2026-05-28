# SmartFound

Industry 4.0 job board connecting IT/OT engineering roles with hard-tech employers. Product vision lives in **[docs/plan.md](./docs/plan.md)**.

![SmartFound demo](./demo.gif)

**Supabase Cloud vs local Docker**, and a **production checklist**, are documented in **[docs/supabase-environments.md](./docs/supabase-environments.md)**.

---

## Development vs production (at a glance)

| | **Development (local)** | **Production** |
|---|---------------------------|----------------|
| **Where code runs** | Your machine | **Vercel** (frontend), **GitHub Actions** (scraper), **Supabase Cloud** (DB + Auth + API) |
| **Database & API** | `npx supabase start` → API at `http://127.0.0.1:54321` | `https://<project-ref>.supabase.co` |
| **Frontend env** | `frontend/.env.local` (not committed) | Vercel **Environment Variables** |
| **Scraper env** | `scraper/.env` (not committed) | GitHub **Secrets** + scheduled workflow |
| **Auth emails (magic link)** | [Mailpit](http://127.0.0.1:54324) (local; some CLI versions label this Inbucket) | Real email / Supabase SMTP settings |

---

## Part 1 — Development: step-by-step execution

Use this when you work on your laptop and **do not** need a live Supabase project.

### Prerequisites

- Node.js 18+, npm  
- Docker Desktop (or Docker Engine) running  
- Python 3.11+ and optionally [uv](https://docs.astral.sh/uv/)

### 1. Clone and start Supabase locally

From the **repository root**:

```bash
npx supabase start
```

Or, after `cd frontend && npm install` (which pins the Supabase CLI as a devDependency), you can use the pinned version via the npm scripts:

```bash
cd frontend
npm install
npm run db:start
```

Wait until all containers are healthy. The **REST API** your app uses is at **`http://127.0.0.1:54321`** (shown as **Project URL** in `supabase status`).

If `supabase status` lists **Stopped services** (e.g. `imgproxy`, `pooler`), that is normal when those optional services are disabled; the stack can still be usable while it reports “local development setup is running.”

### 2. Apply schema and optional seed

```bash
npx supabase db reset
# or, from frontend/:  npm run db:reset
```

This applies `supabase/migrations/*.sql` and, if enabled in `supabase/config.toml`, `supabase/seed.sql`.

### 3. Get local keys

```bash
npx supabase status
# or, from frontend/:  npm run db:status
```

Use the **APIs** and **Authentication Keys** sections from the output:

| In `supabase status` | Set in env as |
|----------------------|----------------|
| **Project URL** | `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_URL` (same value, e.g. `http://127.0.0.1:54321`) |
| **Publishable** (`sb_publishable_…`) | `NEXT_PUBLIC_SUPABASE_ANON_KEY` — safe for browser / Next.js client |
| **Secret** (`sb_secret_…`) | `SUPABASE_SERVICE_KEY` in **`scraper/.env` only** — bypasses RLS; **never** put this in `NEXT_PUBLIC_*` or the frontend |

Older CLI versions labeled Publishable/Secret as **anon** / **service_role**; the mapping is the same.

Optional URLs from status: **Studio** (DB GUI), **Mailpit** (port **54324**) for magic-link emails, direct **Database** URL (`postgresql://…@127.0.0.1:54322/postgres`) for `psql` only.

### 4. Frontend — create `frontend/.env.local`

Create the file **`frontend/.env.local`** (Next.js loads it automatically; **do not commit**). You can copy from [`frontend/.env.example`](./frontend/.env.example):

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<paste Publishable key from supabase status>
```

### 5. Run the web app

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**. For magic-link login, open **Mailpit** at **http://127.0.0.1:54324** (URL shown under Development Tools in `supabase status`) to read confirmation links.

### 6. Scraper (optional on dev)

Create **`scraper/.env`** (see [`scraper/.env.example`](./scraper/.env.example)):

```bash
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_SERVICE_KEY=<paste Secret key from supabase status>
OPENAI_API_KEY=<your OpenAI key>
```

Then:

```bash
cd scraper
uv venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
uv pip install -r requirements.txt
playwright install chromium --with-deps
uv run main.py --test-run
```

### 7. Stop local Supabase

```bash
npx supabase stop
# or, from frontend/:  npm run db:stop
```

---

## Part 2 — Production: step-by-step execution

Production means: **hosted Supabase** + **Vercel** (or similar) for the Next.js app + **GitHub Actions** running the scraper on a schedule against **production** credentials.

### High-level flow

1. **Supabase** holds data; only the **anon** key ships to the browser.  
2. **Vercel** builds and serves the frontend with `NEXT_PUBLIC_*` pointing at Supabase.  
3. **GitHub** stores your code; **Actions** checks out the repo, installs the scraper, and runs `python main.py` using **secrets** (service role + OpenAI).

You do **not** run the scraper on Vercel; it runs in **GitHub Actions** (or manually from your machine with prod `.env`).

---

## Part 3 — Production setup: Supabase (detailed)

1. **Create a project** at [supabase.com/dashboard](https://supabase.com/dashboard). Choose region close to users.

2. **Apply schema**  
   - Open **SQL Editor**, paste `supabase/migrations/001_initial_schema.sql`, run; or  
   - Use CLI: `npx supabase link --project-ref <ref>` then `npx supabase db push` (when migrations are managed via CLI).

3. **Optional seed** — run `supabase/seed.sql` in SQL Editor (edit if needed).

4. **API keys** — **Settings → API**  
   - **Project URL** → used as `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_URL` for the scraper.  
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY` only.  
   - **service_role** → **only** in GitHub Secrets and local prod scraper runs — **never** in Vercel client env or frontend code.

5. **Authentication**  
   - **Authentication → URL configuration**: Site URL = your production site (e.g. `https://your-app.vercel.app`).  
   - **Redirect URLs**: include `https://your-domain/auth/callback` and any preview URLs you use.

6. **Row Level Security** — already defined in migrations; service role bypasses RLS for the scraper.

---

## Part 4 — Production setup: Vercel (detailed)

1. **Import the repo** in [Vercel](https://vercel.com): select the GitHub repository.

2. **Root directory**: set to **`frontend`** (this repo’s Next.js app lives there).

3. **Environment variables** (Production / Preview as needed):

   | Name | Value |
   |------|--------|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key from Supabase |

4. **Deploy** — push to `main` or trigger deploy. The app must **not** include `SUPABASE_SERVICE_KEY` in any `NEXT_PUBLIC_*` variable.

5. **Custom domain** (optional) — add in Vercel, then add the same domain to Supabase Auth redirect URLs.

---

## Part 5 — Production setup: GitHub Actions & “hosting” for scraping

**Code hosting** is your **GitHub repository**. The scraper does not need a separate server if you use Actions.

### 5.1 Repository secrets

In GitHub: **Settings → Secrets and variables → Actions → New repository secret**.

| Secret | Value |
|--------|--------|
| `SUPABASE_URL` | Same project URL as production (`https://xxx.supabase.co`) |
| `SUPABASE_SERVICE_KEY` | Service role key from Supabase **Settings → API** |
| `OPENAI_API_KEY` | OpenAI API key (required for classification in `main.py` today) |

These match what [`.github/workflows/scraper.yml`](.github/workflows/scraper.yml) injects as environment variables.

### 5.2 Enable the workflow

- Ensure `.github/workflows/scraper.yml` exists on the default branch.  
- **Actions** tab → confirm **SmartFound Job Scraper** workflow is enabled.  
- Schedule: **daily 06:00 UTC** (edit `cron` in the YAML if you want a different time).  
- **Manual run**: Actions → workflow → **Run workflow** (optional company filter, dry-run).

### 5.3 Failure notifications

The workflow can open a GitHub Issue on failure (see the `Notify on failure` step). Ensure **Issues** are enabled on the repo, or remove/adjust that step.

### 5.4 Alternative: run scraper without GitHub

You can run the same `scraper/` code on any machine or cron with **`scraper/.env`** pointing at production `SUPABASE_URL` + service role — still no need to “host” Python separately if Actions is enough.

---

## Part 6 — Environment files: do you need `.env`?

**Yes, for local development — but different files per app:**

| File | When | Purpose |
|------|------|---------|
| **`frontend/.env.local`** | Local Next.js dev | `NEXT_PUBLIC_SUPABASE_URL` (Project URL), `NEXT_PUBLIC_SUPABASE_ANON_KEY` (**Publishable** key from `supabase status`) |
| **`scraper/.env`** | Running the Python scraper locally | `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` (**Secret** key from `supabase status`), `OPENAI_API_KEY` |

**Rules:**

- **Never commit** these files. The repo’s **`.gitignore`** ignores `.env`, `.env.local`, and similar.  
- **Production** does **not** use committed `.env` files: use **Vercel env vars** and **GitHub Secrets** instead (hosted Supabase still uses **anon** + **service_role** in the dashboard — same roles as local Publishable / Secret).  
- Only variables prefixed with **`NEXT_PUBLIC_`** are exposed to the browser — never put the Secret / service role key there.

Templates without secrets: **[`frontend/.env.example`](./frontend/.env.example)**, **[`scraper/.env.example`](./scraper/.env.example)** — copy to `.env.local` / `.env` and fill in values.

---

## Part 7 — Visa sponsorship (future): planned implementation

**Today:** the database and UI **do not** store or show visa sponsorship. Below is the intended end-to-end work when you implement it.

### 7.1 Database

- Add a column on **`jobs`**, e.g. `visa_sponsorship` with a constrained type:  
  `'yes' | 'no' | 'depends' | 'unknown'` (or `TEXT` + `CHECK` constraint).  
- Default **`unknown`** for existing and new rows until classified.  
- Ship as a new file under **`supabase/migrations/`** (e.g. `002_add_visa_sponsorship.sql`).  
- Apply to hosted Supabase (SQL Editor or `db push`) and regenerate or update **`frontend/lib/database.types.ts`**.

### 7.2 Scraper / LLM

- Extend **`scraper/processors/ai_classifier.py`**:  
  - Add field to the JSON schema (e.g. `visa_sponsorship`).  
  - Prompt: derive from posting text (e.g. “will sponsor”, “US work authorization required”, “OPT ok”, etc.).  
- Map LLM output → DB column in **`scraper/database/supabase_client.py`** (`upsert_job` payload).

### 7.3 Frontend

- Extend **`frontend/types/index.ts`** and **`Job`/`JobCard`** to show a small label (e.g. “Visa: Yes / No / Depends / Unknown”).  
- Add filter chips or sidebar options on **`frontend/app/jobs/page.tsx`** + **`FilterPanel`** (query param + Supabase `.eq` / `.in`).  
- Ensure list/detail pages read the new column from Supabase selects.

### 7.4 Backfill (optional)

- One-off script or GitHub Action job: load existing jobs, re-run classifier for visa only, update rows in batches (respect OpenAI rate limits and cost).

### 7.5 Privacy / compliance

- Store **enum-like labels**, not free-text immigration details. Keep prompts and logs free of unnecessary PII (see project logging rules).

---

## Quick reference commands

**Frontend (local)**

```bash
cd frontend && npm install && npm run dev
```

**Scraper (local, full run)**

```bash
cd scraper && source .venv/bin/activate && uv run main.py
```

**Supabase local**

```bash
npx supabase start | stop | status | db reset
# pinned (after `cd frontend && npm install`):
npm run db:start | db:stop | db:status | db:reset
```

---

## Contributing

See **[docs/plan.md](./docs/plan.md)**. Do not commit secrets.

---

## License

Add a `LICENSE` file if you intend to open-source the project; until then, all rights reserved unless stated otherwise by the repository owner.
