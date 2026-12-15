-- ============================================================================
-- v12.1.44 · TRACK 8 · people_public_enrichment — DRY RUN (ends in ROLLBACK)
-- Lazy, opt-in public-web profile enrichment cache (90-day TTL). Public web search +
-- Gemini extraction only — never raw LinkedIn scraping. Engine:
-- portal/server/samyak_v12144_public_enrichment_engine.js (kill switch default OFF;
-- in-memory cache until this migration is COMMITTED).
-- ============================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';

CREATE TABLE IF NOT EXISTS people_public_enrichment (
  enrichment_id     TEXT PRIMARY KEY,
  person_type       TEXT NOT NULL CHECK (person_type IN ('FRANCHISE','CANDIDATE','STAFF','STUDENT','ALUMNI')),
  person_ref        TEXT NOT NULL,                   -- enrollment ID / lead ID / staff email / partner code
  display_name      TEXT NOT NULL DEFAULT '',
  query_hint        TEXT NOT NULL DEFAULT '',        -- name + city / course used for the public search
  status            TEXT NOT NULL DEFAULT 'QUEUED' CHECK (status IN ('QUEUED','RUNNING','DONE','NO_MATCH','FAILED','DISABLED')),
  headline          TEXT NOT NULL DEFAULT '',
  current_org       TEXT NOT NULL DEFAULT '',
  current_role      TEXT NOT NULL DEFAULT '',
  location          TEXT NOT NULL DEFAULT '',
  skills            JSONB NOT NULL DEFAULT '[]'::jsonb,
  public_links      JSONB NOT NULL DEFAULT '[]'::jsonb,  -- [{url,title,source}] public pages only
  summary           TEXT NOT NULL DEFAULT '',
  confidence        NUMERIC(4,3) NOT NULL DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 1),
  model             TEXT NOT NULL DEFAULT '',
  error             TEXT NOT NULL DEFAULT '',
  requested_by      TEXT NOT NULL DEFAULT '',
  requested_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at      TIMESTAMPTZ,
  expires_at        TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '90 days'),
  UNIQUE (person_type, person_ref)
);
CREATE INDEX IF NOT EXISTS idx_ppe_status ON people_public_enrichment (status, requested_at);
CREATE INDEX IF NOT EXISTS idx_ppe_expires ON people_public_enrichment (expires_at);

INSERT INTO people_public_enrichment (enrichment_id, person_type, person_ref, display_name, requested_by)
VALUES ('PPE-DRYRUN-1', 'STUDENT', '2612-00000', 'Dry Run', 'dryrun@test.local');
SELECT enrichment_id, status, (expires_at - requested_at) AS ttl FROM people_public_enrichment WHERE enrichment_id = 'PPE-DRYRUN-1';

ROLLBACK;
