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
