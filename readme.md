# SmartFound

Industry 4.0 job board connecting IT/OT engineering roles with hard-tech employers.

> **Evolved from [AI Job Board](https://github.com/vgandhi1/AI-job-board)** (archived 2026-06-28). Critical legacy source—semantic search, fit analysis, Ollama provider switch, LinkedIn/Indeed/Wellfound scrapers—is preserved under [`legacy/ai-job-board/`](./legacy/ai-job-board/) with a porting runbook in [`docs/semantic-search-from-legacy.md`](./docs/semantic-search-from-legacy.md).

![SmartFound demo](./demo.gif)

## Docs

- **[docs/plan.md](./docs/plan.md)** — product vision and what is shipped today.
- **[docs/supabase-environments.md](./docs/supabase-environments.md)** — Supabase Cloud vs local Docker, and the production checklist.
- **[docs/future_plan.md](./docs/future_plan.md)** — runbooks for upcoming work (Physical AI category, visa sponsorship, semantic search port).
- **[docs/semantic-search-from-legacy.md](./docs/semantic-search-from-legacy.md)** — port pgvector search, fit analysis, and Ollama from archived AI Job Board.
- **[legacy/ai-job-board/](./legacy/ai-job-board/)** — preserved reference source from the archived prototype.

---

## Dev vs production (at a glance)

| | **Development (local)** | **Production** |
|---|---|---|
| **Code runs on** | Your machine | **Vercel** (frontend), **GitHub Actions** (scraper), **Supabase Cloud** (DB + Auth + API) |
| **Database & API** | `npm run db:start` → `http://127.0.0.1:54321` | `https://<project-ref>.supabase.co` |
| **Frontend env** | `frontend/.env.local` (gitignored) | Vercel **Environment Variables** |
| **Scraper env** | `scraper/.env` (gitignored) | GitHub **Secrets** + scheduled workflow |
| **Auth emails** | [Mailpit](http://127.0.0.1:54324) at port 54324 | Real SMTP via Supabase Auth |

---

## Local development

### Prerequisites

- Node.js 18+, npm
- Docker Desktop (or Docker Engine) running
- Python 3.11+ (only if you want to run the scraper)

### 1. Install and start Supabase

```bash
cd frontend
npm install               # installs the Next.js app and pins the Supabase CLI
npm run db:start          # starts the full Supabase stack via Docker
```

The first run pulls images and applies `supabase/migrations/*.sql` + `supabase/seed.sql`. API ends up at `http://127.0.0.1:54321`.

### 2. Get local keys and write `frontend/.env.local`

```bash
npm run db:status
```

Copy the **Publishable** key (`sb_publishable_…`) from the output, then:

```bash
cp .env.example .env.local       # in frontend/
# edit .env.local and paste the Publishable key after NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

`NEXT_PUBLIC_SUPABASE_URL` is already `http://127.0.0.1:54321` in the template.

### 3. Run the web app

```bash
npm run dev                # from frontend/
```

Open `http://localhost:3000`. For magic-link login, read emails at `http://127.0.0.1:54324` (Mailpit).

### 4. (Optional) Run the scraper

```bash
cp scraper/.env.example scraper/.env
# edit scraper/.env: paste the Secret key (sb_secret_…) and your OPENAI_API_KEY

cd scraper
uv venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
uv pip install -r requirements.txt
playwright install chromium --with-deps
uv run main.py --test-run
```

`--test-run` uses the first two companies and skips DB writes.

### 5. Reset or stop the stack

```bash
npm run db:reset    # wipe + reapply migrations and seed
npm run db:stop     # stop containers (data persists in Docker volume)
```

---

## Production deployment

The short version lives here; the full checklist (Supabase project setup, Vercel env vars, GitHub Actions secrets, custom domains) is in **[docs/supabase-environments.md](./docs/supabase-environments.md)**.

1. **Supabase Cloud** — create a project, apply `supabase/migrations/001_initial_schema.sql`, copy the Project URL + anon key + service_role key.
2. **Vercel** — import the repo, set Root Directory to `frontend`, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (anon **only** — never the service_role key here). Add `https://<your-domain>/auth/callback` to Supabase **Auth → Redirect URLs**.
3. **GitHub Actions** — add `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, and `OPENAI_API_KEY` as repository secrets. The workflow in [`.github/workflows/scraper.yml`](.github/workflows/scraper.yml) runs daily at 06:00 UTC.

The **service_role** key (`sb_secret_…` locally, `service_role` in the Cloud dashboard) bypasses RLS. Keep it in `scraper/.env` and GitHub Secrets only — never in any `NEXT_PUBLIC_*` variable or frontend code.

---

## Environment files

| File | When | What goes in |
|---|---|---|
| `frontend/.env.local` | Local Next.js dev | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Publishable key) |
| `scraper/.env` | Local scraper run | `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` (Secret key), `OPENAI_API_KEY` |

Both files are gitignored. Templates without secrets: [`frontend/.env.example`](./frontend/.env.example), [`scraper/.env.example`](./scraper/.env.example).

Production uses Vercel env vars and GitHub Secrets instead of committed files.

---

## Quick reference

```bash
# Frontend
cd frontend && npm install && npm run dev

# Supabase local (pinned CLI, run from frontend/)
npm run db:start | db:stop | db:status | db:reset

# Scraper (local, full run)
cd scraper && source .venv/bin/activate && uv run main.py
```

---

## Contributing

See **[docs/plan.md](./docs/plan.md)** for product context and **[docs/future_plan.md](./docs/future_plan.md)** for upcoming work. Do not commit secrets.

## License

Add a `LICENSE` file if you intend to open-source the project; until then, all rights reserved unless stated otherwise by the repository owner.
