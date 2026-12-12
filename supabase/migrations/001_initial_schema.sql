-- ============================================================================
-- Migration 001: Initial Portfolio Schema, Constraints, Indexes, RLS & RPCs
-- Portfolio: Anubhav Kanthariya
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Projects Table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 160),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description TEXT NOT NULL CHECK (char_length(trim(description)) BETWEEN 10 AND 500),
  long_description TEXT,
  problem_statement TEXT,
  solution TEXT,
  key_features TEXT[] NOT NULL DEFAULT '{}',
  category TEXT NOT NULL DEFAULT 'Full-Stack' CHECK (
    category IN ('AI / ML', 'Web Development', 'Full-Stack', 'Android', 'Python', 'Other')
  ),
  technologies TEXT[] NOT NULL DEFAULT '{}',
  thumbnail_url TEXT,
  screenshots TEXT[] NOT NULL DEFAULT '{}',
  github_url TEXT,
  live_url TEXT,
  featured BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_published_order
  ON public.projects (published, display_order ASC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_projects_category
  ON public.projects (category)
  WHERE published = true;

CREATE INDEX IF NOT EXISTS idx_projects_featured
  ON public.projects (featured, display_order ASC)
  WHERE published = true;

-- ----------------------------------------------------------------------------
-- 2. Certifications Table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 180),
  issuer TEXT NOT NULL CHECK (char_length(trim(issuer)) BETWEEN 2 AND 140),
  issue_date DATE,
  category TEXT NOT NULL DEFAULT 'General',
  description TEXT,
  image_url TEXT,
  credential_url TEXT,
  skills TEXT[] NOT NULL DEFAULT '{}',
  published BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_certifications_published_order
  ON public.certifications (published, display_order ASC, issue_date DESC NULLS LAST);

CREATE INDEX IF NOT EXISTS idx_certifications_category
  ON public.certifications (category)
  WHERE published = true;

-- ----------------------------------------------------------------------------
-- 3. Contact Messages Table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  email TEXT NOT NULL CHECK (
    char_length(trim(email)) BETWEEN 5 AND 254
    AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  ),
  subject TEXT NOT NULL CHECK (char_length(trim(subject)) BETWEEN 2 AND 200),
  message TEXT NOT NULL CHECK (char_length(trim(message)) BETWEEN 10 AND 3000),
  email_sent BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
  ON public.contact_messages (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_contact_messages_email_created
  ON public.contact_messages (lower(email), created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. Visitor Analytics Table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.visitor_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL CHECK (
    event_type IN ('page_view', 'section_view', 'project_view', 'resume_download', 'contact_submit')
  ),
  page_path TEXT NOT NULL CHECK (char_length(trim(page_path)) BETWEEN 1 AND 255),
  session_id TEXT NOT NULL CHECK (
    char_length(session_id) BETWEEN 8 AND 128
    AND session_id ~ '^[A-Za-z0-9_-]+$'
  ),
  referrer TEXT CHECK (referrer IS NULL OR char_length(referrer) <= 512),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_visitor_analytics_event_created
  ON public.visitor_analytics (event_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_visitor_analytics_session_dedup
  ON public.visitor_analytics (session_id, event_type, page_path, created_at DESC);

-- ----------------------------------------------------------------------------
-- 5. Enable Row Level Security (RLS) on Every Table
-- ----------------------------------------------------------------------------
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_analytics ENABLE ROW LEVEL SECURITY;

-- Public read-only access to published projects
DROP POLICY IF EXISTS "Public can read published projects" ON public.projects;
CREATE POLICY "Public can read published projects"
  ON public.projects
  FOR SELECT
  TO anon, authenticated
  USING (published = true);

-- Public read-only access to published certifications
DROP POLICY IF EXISTS "Public can read published certifications" ON public.certifications;
CREATE POLICY "Public can read published certifications"
  ON public.certifications
  FOR SELECT
  TO anon, authenticated
  USING (published = true);

-- Note: contact_messages and visitor_analytics intentionally have NO public
-- SELECT, INSERT, UPDATE, or DELETE policies. All public writes occur via
-- validated SECURITY DEFINER functions or Edge Functions (using service_role).

-- ----------------------------------------------------------------------------
-- 6. Secure RPC Functions (Rate-Limited & Validated)
-- ----------------------------------------------------------------------------

-- Submit contact message safely with duplicate & rate-limit protection
CREATE OR REPLACE FUNCTION public.submit_contact_message(
  p_full_name TEXT,
  p_email TEXT,
  p_subject TEXT,
  p_message TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
  v_email TEXT;
  v_subject TEXT;
  v_message TEXT;
  v_recent_count INTEGER;
  v_duplicate_count INTEGER;
  v_inserted_id UUID;
BEGIN
  v_name := regexp_replace(trim(coalesce(p_full_name, '')), '[[:cntrl:]]', '', 'g');
  v_email := lower(trim(coalesce(p_email, '')));
  v_subject := regexp_replace(trim(coalesce(p_subject, '')), '[[:cntrl:]]', '', 'g');
  v_message := trim(coalesce(p_message, ''));

  IF char_length(v_name) < 2 OR char_length(v_name) > 120 THEN
    RAISE EXCEPTION 'Full name must be between 2 and 120 characters.';
  END IF;

  IF v_email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' OR char_length(v_email) > 254 THEN
    RAISE EXCEPTION 'Please provide a valid email address.';
  END IF;

  IF char_length(v_subject) < 2 OR char_length(v_subject) > 200 THEN
    RAISE EXCEPTION 'Subject must be between 2 and 200 characters.';
  END IF;

  IF char_length(v_message) < 10 OR char_length(v_message) > 3000 THEN
    RAISE EXCEPTION 'Message must be between 10 and 3000 characters.';
  END IF;

  -- Prevent duplicate submissions from same sender within 10 minutes
  SELECT count(*) INTO v_duplicate_count
  FROM public.contact_messages
  WHERE lower(email) = v_email
    AND subject = v_subject
    AND message = v_message
    AND created_at > now() - interval '10 minutes';

  IF v_duplicate_count > 0 THEN
    RAISE EXCEPTION 'Duplicate message detected. Please wait before submitting again.';
  END IF;

  -- Rate limit: max 5 contact submissions per email per hour
  SELECT count(*) INTO v_recent_count
  FROM public.contact_messages
  WHERE lower(email) = v_email
    AND created_at > now() - interval '1 hour';

  IF v_recent_count >= 5 THEN
    RAISE EXCEPTION 'Rate limit exceeded. Please try again later.';
  END IF;

  INSERT INTO public.contact_messages (full_name, email, subject, message, email_sent)
  VALUES (v_name, v_email, v_subject, v_message, false)
  RETURNING id INTO v_inserted_id;

  RETURN jsonb_build_object(
    'success', true,
    'id', v_inserted_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.submit_contact_message(TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_contact_message(TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;

-- Record privacy-conscious visitor analytics event with throttling & deduplication
CREATE OR REPLACE FUNCTION public.record_visitor_event(
  p_event_type TEXT,
  p_page_path TEXT,
  p_session_id TEXT,
  p_referrer TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event_type TEXT;
  v_page_path TEXT;
  v_session_id TEXT;
  v_referrer TEXT;
  v_hourly_count INTEGER;
  v_recent_dup INTEGER;
BEGIN
  v_event_type := trim(coalesce(p_event_type, ''));
  v_page_path := left(trim(coalesce(p_page_path, '/')), 255);
  v_session_id := trim(coalesce(p_session_id, ''));
  v_referrer := NULLIF(left(trim(coalesce(p_referrer, '')), 512), '');

  IF v_event_type NOT IN ('page_view', 'section_view', 'project_view', 'resume_download', 'contact_submit') THEN
    RAISE EXCEPTION 'Invalid analytics event type.';
  END IF;

  IF v_session_id !~ '^[A-Za-z0-9_-]{8,128}$' THEN
    RAISE EXCEPTION 'Invalid anonymous session identifier.';
  END IF;

  IF char_length(v_page_path) < 1 THEN
    v_page_path := '/';
  END IF;

  -- Strip query parameters/tokens from referrer to preserve privacy (domain/path only)
  IF v_referrer IS NOT NULL THEN
    v_referrer := split_part(v_referrer, '?', 1);
  END IF;

  -- Deduplicate identical event for same session & path within 60 seconds
  SELECT count(*) INTO v_recent_dup
  FROM public.visitor_analytics
  WHERE session_id = v_session_id
    AND event_type = v_event_type
    AND page_path = v_page_path
    AND created_at > now() - interval '60 seconds';

  IF v_recent_dup > 0 THEN
    RETURN jsonb_build_object('recorded', false, 'reason', 'deduplicated');
  END IF;

  -- Rate limit: max 40 events per anonymous session per hour
  SELECT count(*) INTO v_hourly_count
  FROM public.visitor_analytics
  WHERE session_id = v_session_id
    AND created_at > now() - interval '1 hour';

  IF v_hourly_count >= 40 THEN
    RETURN jsonb_build_object('recorded', false, 'reason', 'rate_limited');
  END IF;

  INSERT INTO public.visitor_analytics (event_type, page_path, session_id, referrer)
  VALUES (v_event_type, v_page_path, v_session_id, v_referrer);

  RETURN jsonb_build_object('recorded', true);
END;
$$;

REVOKE ALL ON FUNCTION public.record_visitor_event(TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_visitor_event(TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;

-- Aggregate public stats without exposing any raw analytics rows
CREATE OR REPLACE FUNCTION public.get_public_portfolio_stats()
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'projects_count', (SELECT count(*) FROM public.projects WHERE published = true),
    'certifications_count', (SELECT count(*) FROM public.certifications WHERE published = true),
    'total_page_views', (SELECT count(*) FROM public.visitor_analytics WHERE event_type = 'page_view')
  );
$$;

REVOKE ALL ON FUNCTION public.get_public_portfolio_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_portfolio_stats() TO anon, authenticated;
