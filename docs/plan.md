# SmartFound — Product plan (Industry 4.0 job board)

## 1. Product vision

A curated job search product for the overlap between **software engineering** and **physical manufacturing / OT** (robotics, IIoT, MES, smart factories). The goal is high-signal listings—not generic B2B SaaS noise—with filters aligned to how these roles are actually hired.

## 2. Value proposition

* **Job seekers:** Category and filter model tuned to IT/OT (see §3), not only keyword search.
* **Employers:** Reach engineers who ship software for plants, robots, and industrial systems.

**Roadmap (not yet fully implemented):** extract **visa / work-authorization signals** from postings and surface them in the UI. Today the live stack focuses on categories, search, auth, and the scraper pipeline—see `readme.md` for what is shipped.

## 3. Target categories (tags)

Aligned with the app’s category tags and the classifier’s allowed list (`scraper/processors/ai_classifier.py`, `frontend/types/index.ts`):

* **IIoT**, **Digital Twin**, **MES**, **SCADA to Cloud**, **Predictive Maintenance AI**, **IT/OT Integration**, **Smart Factory**
* **Robotics**, **Edge Computing**, **Computer Vision**, **Firmware**, **PLCs & Embedded**, **Supply Chain Tech**, **EV / Battery Tech**

*Product copy may also mention adjacent role families (e.g. manufacturing systems, factory software PMs); those roll up into the tags above for search and classification.*

## 4. Data pipeline (scraper + LLM)

* **Source list:** `scraper/config/target_companies.json` — curated companies with supported ATS types (`greenhouse`, `lever`, `workday` today). The scraper does not crawl arbitrary career sites; it hits known ATS APIs / flows.
* **Per company:** `ats`, **`ats_id`** (board slug / Lever company id), and `ats_url` for humans and Workday pages.
* **Classification:** OpenAI (`gpt-4o-mini` or similar) marks jobs relevant to Industry 4.0, assigns **category tags**, **tech stack**, **experience level**, and salary hints. Jobs marked irrelevant are not stored.

**Future:** dedicated **visa_sponsorship** field (`yes` / `no` / `depends`) in DB + UI once the schema and prompts are extended—**not** in the current Supabase migration.

## 5. Database (actual Supabase schema)

Authoritative definitions: `supabase/migrations/001_initial_schema.sql` and `frontend/lib/database.types.ts`.

**`companies`:** `id`, `name`, `website`, `logo_url`, `description`, `industry_type` (text[]), `funding_stage` (enum-style: Pre-Seed, Seed, Series A, Series B, Series C+, Public, Bootstrapped), `employee_count`, `headquarters`, `created_at`.  
ATS configuration lives **only** in `target_companies.json` for the scraper—not as separate `ats_url` / `domain` columns on `companies`.

**`jobs`:** includes `category_tags`, `tech_stack`, `location`, `is_remote`, salary fields, `employment_type`, `experience_level`, `apply_url`, `posted_at`, `is_active`, `source`, full-text `search_vector`, etc.  
There is **no** `visa_sponsorship` column until a migration adds it.

## 6. Implementation status (stay on track)

| Area | Status |
|------|--------|
| Scraper (Greenhouse / Lever / Workday), AI classifier, Supabase writes | **Shipped** — extend with new ATS types deliberately |
| Supabase schema, RLS, `search_jobs` RPC | **Shipped** |
| GitHub Actions daily scraper | **Shipped** — prod secrets |
| Next.js app (jobs, companies, auth, newsletter, post-job API) | **Shipped** |
| Visa sponsorship field + UI | **Not shipped** — plan item |
| Local dev via Supabase CLI (`readme.md`) | **Documented** |

## 7. Near-term priorities

1. Keep **`target_companies.json`** accurate: **`ats_id` required** for Greenhouse/Lever, supported `ats` values only, `funding_stage` values that match the DB check.
2. When ready for visa: add migration + types + classifier output + UI filter.
3. Optional: Ashby / custom career pages as **new scraper modules**, then extend `ATS_MAP` in `scraper/main.py`.

---

For setup (local vs production), see **[readme.md](../readme.md)**. For upcoming work (Physical AI category, visa sponsorship, new ATS modules), see **[future_plan.md](./future_plan.md)**.
