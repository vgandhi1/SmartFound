# AI Job Board — preserved legacy source

**Archived:** 2026-06-28  
**Successor:** [SmartFound](../../readme.md) (`vgandhi1/SmartFound`)  
**Original repo:** `vgandhi1/AI-job-board` (archived on GitHub)

This folder preserves the **critical capabilities** from the AI Job Board prototype before archive. SmartFound is the production-shaped successor (Supabase auth, ATS scrapers, Industry 4.0 classification, CI). These files are **reference implementations** for porting—not runnable inside SmartFound as-is.

---

## What SmartFound already covers

| Capability | SmartFound location |
|------------|---------------------|
| Job listings + search | FTS via `search_vector` + `frontend/app/jobs/` |
| ATS ingestion | `scraper/scrapers/{greenhouse,lever,workday}.py` |
| LLM job classification | `scraper/processors/ai_classifier.py` |
| Auth, companies, newsletter | Supabase schema + Next.js frontend |
| Scheduled scraper CI | `.github/workflows/scraper.yml` |

---

## Critical items preserved here (port to SmartFound)

| Priority | Capability | Legacy path | SmartFound target (planned) |
|----------|------------|-------------|-------------------------------|
| **P0** | pgvector semantic search | `backend/app/services/vector_service.py`, `backend/app/routers/search.py`, `backend/alembic/versions/001_add_pgvector_and_embeddings.py` | `supabase/migrations/002_add_pgvector_embeddings.sql` + RPC |
| **P0** | Job fit analysis (pros/cons/summary) | `backend/app/services/fit_analysis_service.py`, `doc/prompts/Fit-analysis.md`, `frontend/components/JobInsightCard.tsx` | `frontend/app/api/jobs/[id]/analyze-fit/` + job detail UI |
| **P0** | Ollama / OpenAI provider switch | `backend/app/services/llm_client.py`, `.env.example`, `ORIGINAL-README.md` (§ AI provider) | `scraper/processors/llm_client.py` (see `docs/semantic-search-from-legacy.md`) |
| **P1** | Embedding backfill / dimension reset | `backend/scripts/backfill_embeddings.py`, `reset_embedding_dimension.py` | `scraper/scripts/` after pgvector migration |
| **P1** | LinkedIn / Indeed / Wellfound scrapers | `backend/app/services/scraper_service.py` | `scraper/scrapers/{linkedin,indeed,wellfound}.py` (optional; ToS risk) |
| **P1** | On-demand scrape API | `backend/app/routers/scrape.py` | Protected admin API route |
| **P2** | Stats aggregation | `backend/app/routers/stats.py` | Extend `main.py --stats` or admin view |
| **P2** | RAG / integration docs | `doc/INTEGRATION_GUIDE.md`, `doc/prompts/RAG-workflow.md` | `docs/semantic-search-from-legacy.md` |

---

## Folder layout

```
legacy/ai-job-board/
├── README.md                 ← this file
├── ORIGINAL-README.md        ← full AI-job-board README (API, Ollama/WSL, Docker)
├── .env.example              ← LLM provider matrix (OpenAI vs Ollama dimensions)
├── backend/
│   ├── app/services/         ← llm, vector, fit analysis, scrapers, ingestion
│   ├── app/routers/          ← search, scrape, stats endpoints
│   ├── app/                  ← config, schemas, models
│   ├── scripts/              ← backfill, reset dimension, sample jobs
│   └── alembic/versions/     ← pgvector migration reference
├── doc/                      ← ENV, deployment, integration, prompts
└── frontend/
    ├── components/JobInsightCard.tsx
    └── lib/api.ts
```

---

## Porting guide

See **[../../docs/semantic-search-from-legacy.md](../../docs/semantic-search-from-legacy.md)** for step-by-step migration into SmartFound's Supabase + Next.js stack.

Roadmap section: **[../../docs/future_plan.md](../../docs/future_plan.md)** §4.

---

## Do not copy verbatim

| Artifact | Reason |
|----------|--------|
| Entire FastAPI app (`backend/app/main.py`) | SmartFound uses Supabase PostgREST + Next.js API routes |
| Flat `jobs` int-PK model | SmartFound uses UUID jobs + `company_id` FK |
| Monolith `docker-compose.yml` | Production = Vercel + Supabase Cloud |
