# SmartFound — Future plan

Forward-looking work that is **not** in the live codebase today. Each section is a runbook: it tells you the exact files to touch and the order in which to ship the change.

For shipped-today behavior, see **[../readme.md](../readme.md)**. For product vision and target categories, see **[plan.md](./plan.md)**.

---

## 1. Add a "Physical AI" category

**Goal:** surface roles at companies building **embodied / robot-learning** AI (foundation models for manipulation, humanoid policies, vision-language-action models, sim-to-real). Today these jobs end up tagged under generic **Robotics** / **Computer Vision** / **AI/ML**, which dilutes signal.

This change does **not** require a database migration — `jobs.category_tags` is a `text[]`, so you only need to expand the *allowed list* in the classifier and the TypeScript union in the frontend, then redeploy.

### 1.1 Pick the canonical tag name

Use **`Physical AI`** in this doc. Pick one tag string and use it everywhere; the classifier validator strips anything not in the list, so a typo silently drops the tag from jobs. Alternatives to consider before you ship:

| Candidate | When to prefer |
|---|---|
| `Physical AI` | Recommended — short, current industry term, fits existing chip pattern |
| `Embodied AI` | If you want academic/research framing |
| `Robot Learning` | If you want to be narrower (excludes purely vision/manipulation foundation models) |

Once chosen, **never rename** without writing a one-off backfill that rewrites historical `category_tags` entries.

### 1.2 Scraper — extend the classifier

**File:** `scraper/processors/ai_classifier.py`

1. Add the tag to `VALID_CATEGORIES`:

   ```python
   VALID_CATEGORIES = [
       "IIoT",
       "Digital Twin",
       # …existing entries…
       "EV / Battery Tech",
       "Physical AI",  # NEW
   ]
   ```

2. Extend `SYSTEM_PROMPT` so the LLM knows when to assign it. Add a bullet under rule 1 ("is_relevant") and a definition under "category_tags":

   ```text
   - Physical AI / embodied AI (foundation models for robots, manipulation
     policies, vision-language-action models, sim-to-real RL, world models
     for physical interaction)
   ```

   And in the category guidance:

   ```text
   Physical AI — roles building or training generalist models that map
   perception to physical action (humanoid policies, VLA models, dexterous
   manipulation, sim-to-real RL). NOT for traditional ROS/motion-planning
   work — that stays under Robotics.
   ```

3. No code change needed to `validate_categories` — it already gates by `VALID_CATEGORIES`. But add a unit-style sanity check by running:

   ```bash
   cd scraper
   uv run main.py --test-run --company "Physical Intelligence"
   ```

   and confirm the JSON output for at least one role contains `"Physical AI"` in `category_tags`.

### 1.3 Frontend — extend the TypeScript types

**File:** `frontend/types/index.ts`

```ts
export type CategoryTag =
  | "IIoT"
  // …existing…
  | "EV / Battery Tech"
  | "Physical AI"; // NEW
```

**File:** `frontend/lib/utils.ts`

Add a color and include the tag in `ALL_CATEGORIES`:

```ts
export const CATEGORY_COLORS: Record<CategoryTag, string> = {
  // …existing…
  "EV / Battery Tech": "bg-emerald-100 text-emerald-800 border-emerald-200",
  "Physical AI": "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200",
};

export const ALL_CATEGORIES: CategoryTag[] = [
  // …existing…
  "EV / Battery Tech",
  "Physical AI",
];
```

`CategoryPill`, `FilterPanel`, and the newsletter category picker all read from these constants, so no further component changes are needed — the new chip will appear automatically.

### 1.4 Database — nothing to migrate

`jobs.category_tags` is already `text[]`. New tags flow through on the next scrape.

Optional: regenerate `frontend/lib/database.types.ts` if you're using the Supabase CLI's typegen (`supabase gen types typescript --local`). The current hand-written file already types `category_tags` as `string[]`, so this isn't required.

### 1.5 Seed target companies (optional but recommended)

**File:** `scraper/config/target_companies.json`

Add Greenhouse / Lever boards for companies whose core work is Physical AI. Verify each `ats_id` matches the slug in their actual jobs URL (e.g. `boards.greenhouse.io/<ats_id>`) before adding — wrong slugs silently return zero jobs. Candidates to evaluate (verify the ATS and slug at the time you add them, since boards move):

- **Physical Intelligence** (`physicalintelligence.company`)
- **Skild AI** (`skild.ai`)
- **1X Technologies** (`1x.tech`)
- **Figure AI** (`figure.ai`)
- **Sanctuary AI** (`sanctuary.ai`)
- **Covariant** (`covariant.ai`)
- **Dexterity** (`dexterity.ai`)
- **Field AI** (`fieldai.com`)
- **Apptronik** — already in `target_companies.json`; classifier will start tagging some roles as Physical AI automatically.

For each, the JSON entry follows the existing pattern:

```json
{
  "name": "Physical Intelligence",
  "website": "https://physicalintelligence.company",
  "ats": "greenhouse",
  "ats_id": "physicalintelligence",
  "ats_url": "https://boards.greenhouse.io/physicalintelligence",
  "industry_type": ["Physical AI", "Robotics", "AI/ML"],
  "funding_stage": "Series A",
  "headquarters": "San Francisco, CA"
}
```

`industry_type` is free-form text on `companies` (no enum check), so you can use `"Physical AI"` directly.

### 1.6 Backfill existing jobs (optional)

If you want the new tag applied to **already-stored** jobs (not just new scrapes), write a one-off script under `scraper/scripts/backfill_physical_ai.py` that:

1. Loads jobs missing the tag from Supabase (use the service-role client).
2. Re-runs the classifier on each `description`.
3. Updates `category_tags` on rows where the classifier now returns `Physical AI`.
4. Batches writes to avoid OpenAI rate-limit spikes; log a non-PII summary line per job (`job_id`, old tags, new tags) — never log the full description or any company contact info, per the workspace logging rules.

Run it locally first against the local Supabase, then against production with the `SUPABASE_SERVICE_KEY` set as a one-time GitHub Actions `workflow_dispatch` job.

### 1.7 Rollout order

1. PR: extend `VALID_CATEGORIES` + `SYSTEM_PROMPT` (scraper) and `CategoryTag` + `ALL_CATEGORIES` + `CATEGORY_COLORS` (frontend).
2. Run scraper with `--test-run --company "<one Physical AI company>"` and confirm at least one job classifies as `Physical AI`.
3. Merge to `main`; Vercel deploys frontend, GitHub Actions picks up the new classifier on the next scheduled run.
4. (Optional) Add new target companies in a follow-up PR.
5. (Optional) Run the backfill script once.

### 1.8 What can go wrong

| Symptom | Likely cause |
|---|---|
| New chip never appears in UI | `CategoryTag` union or `ALL_CATEGORIES` not updated — TypeScript hides typos at compile time only if you go through the union |
| Scraper logs say tag was dropped | Classifier returned a near-match (`"PhysicalAI"`, `"Physical-AI"`) — the validator strips it. Tighten the system prompt with the exact string. |
| All Physical AI roles also tagged `Robotics` | Expected and fine — `category_tags` is a multi-select. If you want to *replace* Robotics in those cases, tighten rule 1 in `SYSTEM_PROMPT`. |
| Frontend filter doesn't include the new chip | Verify `frontend/components/FilterPanel.tsx` reads `ALL_CATEGORIES` (it does today) — if a future refactor inlines the list, update there too. |

---

## 2. Visa sponsorship field

**Today:** the database and UI **do not** store or show visa sponsorship. This is the intended end-to-end work when you implement it.

### 2.1 Database

- Add a column on **`jobs`**, e.g. `visa_sponsorship` with a constrained type: `'yes' | 'no' | 'depends' | 'unknown'` (or `TEXT` + `CHECK` constraint).
- Default **`unknown`** for existing and new rows until classified.
- Ship as a new file under **`supabase/migrations/`** (e.g. `002_add_visa_sponsorship.sql`).
- Apply to hosted Supabase (SQL Editor or `db push`) and regenerate or update **`frontend/lib/database.types.ts`**.

### 2.2 Scraper / LLM

- Extend **`scraper/processors/ai_classifier.py`**:
  - Add field to the JSON schema (e.g. `visa_sponsorship`).
  - Prompt: derive from posting text (e.g. "will sponsor", "US work authorization required", "OPT ok", etc.).
- Map LLM output → DB column in **`scraper/database/supabase_client.py`** (`upsert_job` payload).

### 2.3 Frontend

- Extend **`frontend/types/index.ts`** and **`Job`/`JobCard`** to show a small label (e.g. "Visa: Yes / No / Depends / Unknown").
- Add filter chips or sidebar options on **`frontend/app/jobs/page.tsx`** + **`FilterPanel`** (query param + Supabase `.eq` / `.in`).
- Ensure list/detail pages read the new column from Supabase selects.

### 2.4 Backfill (optional)

- One-off script or GitHub Action job: load existing jobs, re-run classifier for visa only, update rows in batches (respect OpenAI rate limits and cost).

### 2.5 Privacy / compliance

- Store **enum-like labels**, not free-text immigration details. Keep prompts and logs free of unnecessary PII (see workspace logging rules).

---

## 4. Semantic search & fit analysis (from archived AI Job Board)

**Goal:** bring pgvector semantic search, on-demand job fit analysis, and Ollama/OpenAI provider switching into SmartFound—capabilities that lived in the archived `vgandhi1/AI-job-board` prototype.

**Reference source (preserved in-repo):** [`legacy/ai-job-board/`](../legacy/ai-job-board/)  
**Full runbook:** [`semantic-search-from-legacy.md`](./semantic-search-from-legacy.md)

### 4.1 What to port (priority order)

1. **pgvector + embeddings** — migration `002`, `vector_service.py`, backfill script (from `legacy/.../backend/app/services/vector_service.py`)
2. **LLM provider switch** — `llm_client.py` into `scraper/processors/`; extend `scraper/.env.example`
3. **Semantic search API** — Next.js route calling Supabase `match_jobs` RPC (from `legacy/.../routers/search.py`)
4. **Fit analysis UX** — API route + job detail panel (from `fit_analysis_service.py`, `JobInsightCard.tsx`)
5. **Optional:** LinkedIn/Indeed/Wellfound scrapers (from `scraper_service.py`) — admin-only, ToS-sensitive

### 4.2 Rollout order

1. Ship `supabase/migrations/002_add_pgvector_embeddings.sql` + backfill script locally.
2. Port `llm_client.py`; refactor `ai_classifier.py` to use it.
3. Add semantic search API + UI mode on jobs page.
4. Add fit analysis to job detail page.
5. Document in `readme.md` when shipped; remove this section from `future_plan.md`.

### 4.3 What can go wrong

| Symptom | Likely cause |
|---|---|
| Vector search returns nothing | Embeddings not backfilled; dimension mismatch (1536 vs 768 for Ollama) |
| Fit analysis 500 | Missing `OPENAI_API_KEY` or rate limit; check server-side logs only |
| Ollama unreachable from scraper | WSL/Docker networking — see `legacy/ai-job-board/ORIGINAL-README.md` |

---

## 3. Other backlog items

These are tracked at a higher level in [plan.md](./plan.md). Promote to a dedicated section here when you're ready to ship one:

- **New ATS modules** — Ashby, custom career pages (greenhouse/lever/workday are the only supported `ats` values today).
- **Saved jobs UX** — table exists in the schema (`saved_jobs`) but no UI surface yet.
- **Newsletter delivery** — subscribers are captured (`newsletter_subscribers`), but no scheduled email job exists.

---

## Conventions for this doc

- Each future feature is its own top-level section.
- Open with **Goal** (what / why), then **Files to change**, then **Rollout order**, then **What can go wrong**.
- Reference real file paths and function names so a contributor can ship without reading every existing file first.
- When a feature ships, **move its section out of this file** and into a short note in `readme.md` or `plan.md` instead — keep this doc focused on what's still ahead.
