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

NOTIFY pgrst, 'reload schema';
