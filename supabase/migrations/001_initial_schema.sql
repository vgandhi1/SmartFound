-- ============================================================
-- SmartFound: Industry 4.0 Job Board
-- Initial Schema Migration
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- COMPANIES
-- ============================================================
CREATE TABLE IF NOT EXISTS companies (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL UNIQUE,
  website         TEXT NOT NULL,
  logo_url        TEXT,
  description     TEXT,
  industry_type   TEXT[] NOT NULL DEFAULT '{}',
  funding_stage   TEXT CHECK (
    funding_stage IN (
      'Pre-Seed', 'Seed', 'Series A', 'Series B',
      'Series C+', 'Public', 'Bootstrapped'
    )
  ),
  employee_count  TEXT,  -- e.g. "50-200", "200-500"
  headquarters    TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_companies_name ON companies (name);
CREATE INDEX IF NOT EXISTS idx_companies_funding ON companies (funding_stage);
CREATE INDEX IF NOT EXISTS idx_companies_industry ON companies USING gin (industry_type);

-- ============================================================
-- JOBS
-- ============================================================
CREATE TABLE IF NOT EXISTS jobs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id       UUID NOT NULL REFERENCES companies (id) ON DELETE CASCADE,
  title            TEXT NOT NULL,
  description      TEXT NOT NULL,
  category_tags    TEXT[] NOT NULL DEFAULT '{}',
  location         TEXT NOT NULL DEFAULT '',
  is_remote        BOOLEAN NOT NULL DEFAULT FALSE,
  apply_url        TEXT NOT NULL,
  salary_min       INTEGER,
  salary_max       INTEGER,
  salary_currency  TEXT NOT NULL DEFAULT 'USD',
  employment_type  TEXT NOT NULL DEFAULT 'Full-time' CHECK (
    employment_type IN ('Full-time', 'Part-time', 'Contract', 'Internship')
  ),
  experience_level TEXT CHECK (
    experience_level IN (
      'Entry Level', 'Mid Level', 'Senior',
      'Staff / Principal', 'Lead / Manager', 'Director+'
    )
  ),
  tech_stack       TEXT[] NOT NULL DEFAULT '{}',
  posted_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at       TIMESTAMPTZ,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  source           TEXT,                  -- 'greenhouse', 'lever', 'direct_post', etc.
  search_vector    TSVECTOR
);

-- Standard indexes
CREATE INDEX IF NOT EXISTS idx_jobs_company    ON jobs (company_id);
CREATE INDEX IF NOT EXISTS idx_jobs_posted     ON jobs (posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_active     ON jobs (is_active);
CREATE INDEX IF NOT EXISTS idx_jobs_remote     ON jobs (is_remote);
CREATE INDEX IF NOT EXISTS idx_jobs_type       ON jobs (employment_type);
CREATE INDEX IF NOT EXISTS idx_jobs_level      ON jobs (experience_level);
CREATE INDEX IF NOT EXISTS idx_jobs_categories ON jobs USING gin (category_tags);
CREATE INDEX IF NOT EXISTS idx_jobs_fts        ON jobs USING gin (search_vector);

-- Full-text search vector trigger
CREATE OR REPLACE FUNCTION jobs_search_vector_update()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A')        ||
    setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'B')  ||
    setweight(to_tsvector('english', array_to_string(NEW.category_tags, ' ')), 'A') ||
    setweight(to_tsvector('english', array_to_string(NEW.tech_stack, ' ')), 'B')    ||
    setweight(to_tsvector('english', COALESCE(NEW.location, '')), 'C');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS jobs_search_vector_trigger ON jobs;
CREATE TRIGGER jobs_search_vector_trigger
  BEFORE INSERT OR UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION jobs_search_vector_update();

-- ============================================================
-- SAVED JOBS (requires Supabase Auth)
-- ============================================================
CREATE TABLE IF NOT EXISTS saved_jobs (
  user_id  UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  job_id   UUID NOT NULL REFERENCES jobs (id) ON DELETE CASCADE,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, job_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_jobs_user ON saved_jobs (user_id);

-- ============================================================
-- NEWSLETTER SUBSCRIBERS
-- ============================================================
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email                TEXT NOT NULL UNIQUE,
  category_preferences TEXT[] NOT NULL DEFAULT '{}',
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_newsletter_email ON newsletter_subscribers (email);

-- ============================================================
-- JOB APPLICATIONS (optional — for tracking outreach)
-- ============================================================
CREATE TABLE IF NOT EXISTS job_applications (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES auth.users (id) ON DELETE SET NULL,
  job_id     UUID NOT NULL REFERENCES jobs (id) ON DELETE CASCADE,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status     TEXT NOT NULL DEFAULT 'applied' CHECK (
    status IN ('applied', 'interviewing', 'offered', 'rejected', 'withdrawn')
  ),
  notes      TEXT,
  UNIQUE (user_id, job_id)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Companies: public read, service-role write
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "companies_public_read" ON companies FOR SELECT USING (TRUE);
CREATE POLICY "companies_service_write" ON companies FOR ALL
  USING (auth.role() = 'service_role');

-- Jobs: public read of active, service-role all
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "jobs_public_read" ON jobs FOR SELECT USING (is_active = TRUE);
CREATE POLICY "jobs_service_all" ON jobs FOR ALL
  USING (auth.role() = 'service_role');

-- Saved jobs: user owns their rows
ALTER TABLE saved_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "saved_jobs_user_crud" ON saved_jobs FOR ALL
  USING (auth.uid() = user_id);

-- Newsletter: insert-only for anon, full for service role
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "newsletter_anon_insert" ON newsletter_subscribers FOR INSERT
  WITH CHECK (TRUE);
CREATE POLICY "newsletter_service_all" ON newsletter_subscribers FOR ALL
  USING (auth.role() = 'service_role');

-- Applications: user owns their rows
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "applications_user_crud" ON job_applications FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- HELPER FUNCTION: search_jobs RPC
-- ============================================================
CREATE OR REPLACE FUNCTION search_jobs(query TEXT)
RETURNS SETOF jobs LANGUAGE sql STABLE AS $$
  SELECT *
  FROM jobs
  WHERE
    is_active = TRUE AND
    search_vector @@ websearch_to_tsquery('english', query)
  ORDER BY
    ts_rank(search_vector, websearch_to_tsquery('english', query)) DESC,
    posted_at DESC;
$$;
