# Semantic search & fit analysis — port from AI Job Board

**Source:** `legacy/ai-job-board/` (archived `vgandhi1/AI-job-board`, 2026-06-28)  
**Target:** SmartFound Supabase + Next.js + Python scraper

This runbook ports the three capabilities that existed in AI Job Board but not yet in SmartFound: **pgvector semantic search**, **on-demand fit analysis**, and **Ollama/OpenAI provider switching**.

---

## Phase 1 — Database (pgvector)

**Reference migration:** `legacy/ai-job-board/backend/alembic/versions/001_add_pgvector_and_embeddings.py`

1. Create `supabase/migrations/002_add_pgvector_embeddings.sql`:
   - `CREATE EXTENSION IF NOT EXISTS vector;`
   - `ALTER TABLE jobs ADD COLUMN embedding vector(1536);` (dimension must match model — see env)
   - HNSW index on `jobs.embedding`
   - RPC `match_jobs(query_embedding vector, match_count int)` returning job rows ordered by cosine distance

2. Regenerate or hand-update `frontend/lib/database.types.ts`.

3. Port embedding logic from `legacy/ai-job-board/backend/app/services/vector_service.py` → `scraper/processors/vector_service.py`:
   - `embed_text(text: str) -> list[float]`
   - Use shared LLM client (Phase 2)

4. Port backfill from `legacy/ai-job-board/backend/scripts/backfill_embeddings.py` → `scraper/scripts/backfill_embeddings.py`.

5. On scraper upsert (`scraper/database/supabase_client.py`), optionally embed `title + description` after classification (see `legacy/.../ingestion_service.py` lines 71–82).

---

## Phase 2 — LLM provider switch

**Reference:** `legacy/ai-job-board/backend/app/services/llm_client.py`, `.env.example`

1. Add `scraper/processors/llm_client.py` with:
   - `LLM_PROVIDER=openai|ollama` (from env)
   - OpenAI: `AsyncOpenAI` with `OPENAI_API_KEY`
   - Ollama: same SDK pointed at `OLLAMA_BASE_URL` with dummy key `ollama`

2. Extend `scraper/.env.example` (LLM block already stubbed at repo root template).

3. Refactor `scraper/processors/ai_classifier.py` to use `llm_client.get_chat_client()` instead of hardcoded OpenAI.

4. When switching models, run `scraper/scripts/reset_embedding_dimension.py` (port from legacy) — embedding column dimension must match model.

**Ollama on WSL/Docker:** see `legacy/ai-job-board/ORIGINAL-README.md` § "AI provider".

---

## Phase 3 — Semantic search API + UI

**Reference:** `legacy/ai-job-board/backend/app/routers/search.py`, `frontend/lib/api.ts`

1. Next.js route `frontend/app/api/search/semantic/route.ts`:
   - Accept `{ query: string, limit?: number }`
   - Embed query via vector_service (server-side, service role)
   - Call Supabase RPC `match_jobs`
   - Fall back to existing FTS if no embeddings yet

2. Add "AI search" mode to jobs page or extend `SearchBar` — hybrid FTS + vector.

---

## Phase 4 — Fit analysis

**Reference:** `legacy/ai-job-board/backend/app/services/fit_analysis_service.py`, `doc/prompts/Fit-analysis.md`, `frontend/components/JobInsightCard.tsx`

1. Next.js route `frontend/app/api/jobs/[id]/analyze-fit/route.ts`:
   - Load job by UUID from Supabase
   - Call LLM with prompt from `legacy/ai-job-board/doc/prompts/Fit-analysis.md`
   - Return `{ summary, pros, cons, match_score }` — do not log full job descriptions at info level

2. Port UX from `JobInsightCard.tsx` to job detail page (`frontend/app/jobs/[id]/page.tsx`):
   - Lazy-load analysis on expand
   - Show match score badge

---

## Phase 5 — Optional supplemental scrapers

**Reference:** `legacy/ai-job-board/backend/app/services/scraper_service.py`

LinkedIn, Indeed, and Wellfound Playwright scrapers are preserved for reference. SmartFound's primary pipeline remains ATS boards (Greenhouse/Lever/Workday).

If added:
- New modules under `scraper/scrapers/`
- Map listings to `companies` + `jobs` schema (legacy used flat company string)
- Run only via authenticated admin trigger — public job boards have ToS/bot-detection risk

---

## Verification checklist

- [ ] Local Supabase: `002` migration applies cleanly
- [ ] Backfill embeds ≥1 seed job; semantic search returns it for a related query
- [ ] Fit analysis returns structured JSON on job detail page
- [ ] `LLM_PROVIDER=ollama` works with local Ollama (768-dim → update migration dimension)
- [ ] No service_role key exposed to frontend env vars
