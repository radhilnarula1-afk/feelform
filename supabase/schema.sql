-- Feelform PostgreSQL / Supabase Schema
-- Run this in your Supabase SQL Editor if you want to inspect/manage tables directly,
-- or point backend DATABASE_URL at your Supabase Postgres URI and SQLAlchemy will create them on startup.

CREATE TABLE IF NOT EXISTS public.forms (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(80) UNIQUE,
  status VARCHAR(12) NOT NULL DEFAULT 'draft',
  theme JSONB NOT NULL DEFAULT '{}'::jsonb,
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS ix_forms_slug ON public.forms (slug);

CREATE TABLE IF NOT EXISTS public.questions (
  id VARCHAR(36) PRIMARY KEY,
  form_id VARCHAR(36) NOT NULL REFERENCES public.forms(id) ON DELETE CASCADE,
  type VARCHAR(24) NOT NULL,
  title VARCHAR(500) NOT NULL DEFAULT '',
  description TEXT,
  required BOOLEAN NOT NULL DEFAULT FALSE,
  position INTEGER NOT NULL DEFAULT 0,
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS ix_questions_form_position ON public.questions (form_id, position);

CREATE TABLE IF NOT EXISTS public.responses (
  id VARCHAR(36) PRIMARY KEY,
  form_id VARCHAR(36) NOT NULL REFERENCES public.forms(id) ON DELETE CASCADE,
  status VARCHAR(12) NOT NULL DEFAULT 'completed',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS ix_responses_form_submitted ON public.responses (form_id, submitted_at);

CREATE TABLE IF NOT EXISTS public.answers (
  id VARCHAR(36) PRIMARY KEY,
  response_id VARCHAR(36) NOT NULL REFERENCES public.responses(id) ON DELETE CASCADE,
  question_id VARCHAR(36) NOT NULL REFERENCES public.questions(id) ON DELETE RESTRICT,
  value JSONB NOT NULL,
  CONSTRAINT uq_answer_per_question UNIQUE (response_id, question_id)
);

-- Enable Row Level Security (FastAPI connects via Postgres role / service connection)
ALTER TABLE public.forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
