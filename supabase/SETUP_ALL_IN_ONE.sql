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


-- ============================================================================
-- Migration 002: Supabase Storage Buckets & Public Read-Only Policies
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'profile-images',
    'profile-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'project-images',
    'project-images',
    true,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'certificates',
    'certificates',
    true,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'resumes',
    'resumes',
    true,
    10485760,
    ARRAY['application/pdf']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read-only access for portfolio assets.
-- Uploads, updates, and deletions are restricted to authenticated project owners / service_role via Supabase Dashboard.

DROP POLICY IF EXISTS "Public read profile-images" ON storage.objects;
CREATE POLICY "Public read profile-images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'profile-images');

DROP POLICY IF EXISTS "Public read project-images" ON storage.objects;
CREATE POLICY "Public read project-images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'project-images');

DROP POLICY IF EXISTS "Public read certificates" ON storage.objects;
CREATE POLICY "Public read certificates"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'certificates');

DROP POLICY IF EXISTS "Public read resumes" ON storage.objects;
CREATE POLICY "Public read resumes"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'resumes');


-- ============================================================================
-- Migration 003: Admin Authorization (Email JWT Claim), Dynamic Project Tags,
-- Skills, Education, Schema Grants, Updated RLS Policies & Storage Policies
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Administrator Authorization Helper (No separate admin_users table needed)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS public.admin_users CASCADE;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    auth.uid() IS NOT NULL
    AND lower(coalesce(auth.jwt() ->> 'email', '')) = 'anubhavkanthariya@gmail.com';
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- Generic updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 2. Update Projects Table (Dynamic Tags, Flexible Category, Updated Timestamp, Admin RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.projects
  DROP CONSTRAINT IF EXISTS projects_category_check;

ALTER TABLE public.projects
  ALTER COLUMN category DROP NOT NULL,
  ALTER COLUMN category SET DEFAULT NULL;

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_projects_tags_gin
  ON public.projects USING GIN (tags);

CREATE INDEX IF NOT EXISTS idx_projects_technologies_gin
  ON public.projects USING GIN (technologies);

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP POLICY IF EXISTS "Admin can read all projects" ON public.projects;
CREATE POLICY "Admin can read all projects"
  ON public.projects
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin can insert projects" ON public.projects;
CREATE POLICY "Admin can insert projects"
  ON public.projects
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update projects" ON public.projects;
CREATE POLICY "Admin can update projects"
  ON public.projects
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete projects" ON public.projects;
CREATE POLICY "Admin can delete projects"
  ON public.projects
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. Update Certifications Table (Timestamp & Admin RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.certifications
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

DROP TRIGGER IF EXISTS trg_certifications_updated_at ON public.certifications;
CREATE TRIGGER trg_certifications_updated_at
  BEFORE UPDATE ON public.certifications
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP POLICY IF EXISTS "Admin can read all certifications" ON public.certifications;
CREATE POLICY "Admin can read all certifications"
  ON public.certifications
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin can insert certifications" ON public.certifications;
CREATE POLICY "Admin can insert certifications"
  ON public.certifications
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update certifications" ON public.certifications;
CREATE POLICY "Admin can update certifications"
  ON public.certifications
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete certifications" ON public.certifications;
CREATE POLICY "Admin can delete certifications"
  ON public.certifications
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. Skills Table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 80),
  category TEXT NOT NULL CHECK (char_length(trim(category)) BETWEEN 2 AND 80),
  icon_key TEXT NOT NULL DEFAULT 'code',
  proficiency_label TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_skills_published_order
  ON public.skills (published, display_order ASC, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_skills_category
  ON public.skills (category)
  WHERE published = true;

DROP TRIGGER IF EXISTS trg_skills_updated_at ON public.skills;
CREATE TRIGGER trg_skills_updated_at
  BEFORE UPDATE ON public.skills
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published skills" ON public.skills;
CREATE POLICY "Public can read published skills"
  ON public.skills
  FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Admin can read all skills" ON public.skills;
CREATE POLICY "Admin can read all skills"
  ON public.skills
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin can insert skills" ON public.skills;
CREATE POLICY "Admin can insert skills"
  ON public.skills
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update skills" ON public.skills;
CREATE POLICY "Admin can update skills"
  ON public.skills
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete skills" ON public.skills;
CREATE POLICY "Admin can delete skills"
  ON public.skills
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. Education Table (Academic Foundation)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  degree_name TEXT NOT NULL CHECK (char_length(trim(degree_name)) BETWEEN 2 AND 180),
  university TEXT NOT NULL CHECK (char_length(trim(university)) BETWEEN 2 AND 180),
  college_name TEXT NOT NULL CHECK (char_length(trim(college_name)) BETWEEN 2 AND 180),
  academic_duration TEXT NOT NULL CHECK (char_length(trim(academic_duration)) BETWEEN 2 AND 100),
  current_semester TEXT,
  expected_graduation TEXT,
  coursework TEXT[] NOT NULL DEFAULT '{}',
  achievements TEXT[] NOT NULL DEFAULT '{}',
  cgpa TEXT,
  show_cgpa BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_education_published_order
  ON public.education (published, display_order ASC, created_at DESC);

DROP TRIGGER IF EXISTS trg_education_updated_at ON public.education;
CREATE TRIGGER trg_education_updated_at
  BEFORE UPDATE ON public.education
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published education" ON public.education;
CREATE POLICY "Public can read published education"
  ON public.education
  FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Admin can read all education" ON public.education;
CREATE POLICY "Admin can read all education"
  ON public.education
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin can insert education" ON public.education;
CREATE POLICY "Admin can insert education"
  ON public.education
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update education" ON public.education;
CREATE POLICY "Admin can update education"
  ON public.education
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete education" ON public.education;
CREATE POLICY "Admin can delete education"
  ON public.education
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. Update Public Portfolio Stats RPC
-- ----------------------------------------------------------------------------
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
    'skills_count', (SELECT count(DISTINCT lower(name)) FROM public.skills WHERE published = true),
    'total_page_views', (SELECT count(*) FROM public.visitor_analytics WHERE event_type = 'page_view')
  );
$$;

REVOKE ALL ON FUNCTION public.get_public_portfolio_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_portfolio_stats() TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 7. Admin-Only Storage Upload, Update & Delete Policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin upload portfolio assets" ON storage.objects;
CREATE POLICY "Admin upload portfolio assets"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admin update portfolio assets" ON storage.objects;
CREATE POLICY "Admin update portfolio assets"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admin delete portfolio assets" ON storage.objects;
CREATE POLICY "Admin delete portfolio assets"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
    AND public.is_admin()
  );

-- ----------------------------------------------------------------------------
-- 8. Explicit Schema & Table Grants (RLS still enforces row/operation rules)
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON public.projects, public.certifications, public.skills, public.education
  TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON public.projects, public.certifications, public.skills, public.education
  TO authenticated;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- ============================================================================
-- Migration 004: Admin-Only Read & Delete Access for Contact Messages
-- Public (anon) visitors remain strictly blocked from reading contact_messages.
-- ============================================================================

DROP POLICY IF EXISTS "Admin can read contact messages" ON public.contact_messages;
CREATE POLICY "Admin can read contact messages"
  ON public.contact_messages
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete contact messages" ON public.contact_messages;
CREATE POLICY "Admin can delete contact messages"
  ON public.contact_messages
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

GRANT SELECT, DELETE ON public.contact_messages TO authenticated;

NOTIFY pgrst, 'reload schema';


-- ============================================================================
-- Seed Data for Anubhav Kanthariya's Portfolio
-- Note: Only verified information is seeded. Detailed project features,
-- certifications, and verified education records can be added via /admin
-- or directly in Supabase once ready.
-- ============================================================================

-- 1. Seed Verified Existing Project
INSERT INTO public.projects (
  title,
  slug,
  description,
  long_description,
  problem_statement,
  solution,
  key_features,
  category,
  technologies,
  tags,
  thumbnail_url,
  screenshots,
  github_url,
  live_url,
  featured,
  published,
  display_order
)
VALUES (
  'Electrical Shop Management System',
  'electrical-shop-management-system',
  'A deployed full-stack management system built for electrical shop operations, accessible online.',
  'Electrical Shop Management System is an existing live web application developed by Anubhav Kanthariya. Detailed feature breakdowns, architecture notes, and screenshots can be updated directly from the Admin panel.',
  NULL,
  NULL,
  ARRAY[]::TEXT[],
  NULL,
  ARRAY['Web Application'],
  ARRAY[]::TEXT[],
  NULL,
  ARRAY[]::TEXT[],
  'https://github.com/Anubhav-0308',
  'https://electrical-shop-management-system-4.onrender.com',
  true,
  true,
  1
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  long_description = EXCLUDED.long_description,
  github_url = EXCLUDED.github_url,
  live_url = EXCLUDED.live_url,
  featured = EXCLUDED.featured,
  published = EXCLUDED.published,
  display_order = EXCLUDED.display_order;

-- 2. Seed Initial Skills (matches verified skill set; editable from /admin)
INSERT INTO public.skills (name, category, icon_key, proficiency_label, display_order, published)
SELECT v.name, v.category, v.icon_key, v.proficiency_label, v.display_order, true
FROM (
  VALUES
    ('Python', 'Programming Languages', 'python', 'Primary for AI/ML', 1),
    ('Java', 'Programming Languages', 'java', NULL, 2),
    ('JavaScript', 'Programming Languages', 'javascript', NULL, 3),
    ('HTML', 'Programming Languages', 'html', NULL, 4),
    ('CSS', 'Programming Languages', 'css', NULL, 5),
    ('React', 'Frontend', 'react', NULL, 6),
    ('HTML5', 'Frontend', 'html', NULL, 7),
    ('CSS3', 'Frontend', 'css', NULL, 8),
    ('JavaScript', 'Frontend', 'javascript', NULL, 9),
    ('Node.js', 'Backend', 'nodejs', NULL, 10),
    ('REST APIs', 'Backend', 'api', NULL, 11),
    ('Supabase', 'Databases', 'supabase', NULL, 12),
    ('MySQL', 'Databases', 'mysql', NULL, 13),
    ('MongoDB', 'Databases', 'mongodb', NULL, 14),
    ('Machine Learning Basics', 'AI / Machine Learning', 'brain', 'Exploring', 15),
    ('Python for AI/ML', 'AI / Machine Learning', 'python', 'Exploring', 16),
    ('Android Development', 'Mobile Development', 'android', NULL, 17),
    ('Kotlin', 'Mobile Development', 'kotlin', NULL, 18),
    ('Git', 'Tools', 'git', NULL, 19),
    ('GitHub', 'Tools', 'github', NULL, 20),
    ('VS Code', 'Tools', 'vscode', NULL, 21),
    ('Android Studio', 'Tools', 'android-studio', NULL, 22)
) AS v(name, category, icon_key, proficiency_label, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.skills);

-- ----------------------------------------------------------------------------
-- 3. Admin Access Note
-- Admin authorization checks auth.jwt() email ('anubhavkanthariya@gmail.com')
-- via public.is_admin() without requiring a separate admin_users table.
-- Ensure public signups are disabled in Authentication -> Providers -> Email.
-- ----------------------------------------------------------------------------

