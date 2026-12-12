import { FALLBACK_PROJECTS, FALLBACK_SKILLS, PROFILE_CONFIG } from '../config/profile';
import { getStoragePublicUrl, isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  Certification,
  EducationRecord,
  Project,
  PublicPortfolioStats,
  SkillRecord,
} from '../types/portfolio';

export type DataSourceStatus = 'supabase' | 'unconfigured' | 'error';

export interface ProjectsResult {
  projects: Project[];
  source: DataSourceStatus;
  error: string | null;
}

export interface CertificationsResult {
  certifications: Certification[];
  source: DataSourceStatus;
  error: string | null;
}

export interface SkillsResult {
  skills: SkillRecord[];
  source: DataSourceStatus;
  error: string | null;
}

export interface EducationResult {
  education: EducationRecord[];
  source: DataSourceStatus;
  error: string | null;
}

export async function fetchProjects(): Promise<ProjectsResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      projects: FALLBACK_PROJECTS,
      source: 'unconfigured',
      error: null,
    };
  }

  try {
    const { data, error } = await supabase
      .from('projects')
      .select(
        'id, title, slug, description, long_description, problem_statement, solution, key_features, category, technologies, tags, thumbnail_url, screenshots, github_url, live_url, featured, published, display_order, created_at, updated_at'
      )
      .eq('published', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      return {
        projects: FALLBACK_PROJECTS,
        source: 'error',
        error: error.message,
      };
    }

    const normalized = (data ?? []).map((row) => ({
      ...row,
      key_features: Array.isArray(row.key_features) ? row.key_features : [],
      technologies: Array.isArray(row.technologies) ? row.technologies : [],
      tags: Array.isArray(row.tags) ? row.tags : [],
      screenshots: Array.isArray(row.screenshots)
        ? row.screenshots.map((item: string) => getStoragePublicUrl('project-images', item) || item)
        : [],
      thumbnail_url: row.thumbnail_url
        ? getStoragePublicUrl('project-images', row.thumbnail_url) || row.thumbnail_url
        : null,
    })) as Project[];

    return {
      projects: normalized,
      source: 'supabase',
      error: null,
    };
  } catch (err) {
    return {
      projects: FALLBACK_PROJECTS,
      source: 'error',
      error: err instanceof Error ? err.message : 'Failed to load projects from Supabase.',
    };
  }
}

export async function fetchCertifications(): Promise<CertificationsResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      certifications: [],
      source: 'unconfigured',
      error: null,
    };
  }

  try {
    const { data, error } = await supabase
      .from('certifications')
      .select(
        'id, title, issuer, issue_date, category, description, image_url, credential_url, skills, published, display_order, created_at, updated_at'
      )
      .eq('published', true)
      .order('display_order', { ascending: true })
      .order('issue_date', { ascending: false, nullsFirst: false });

    if (error) {
      return {
        certifications: [],
        source: 'error',
        error: error.message,
      };
    }

    const normalized = (data ?? []).map((row) => ({
      ...row,
      skills: Array.isArray(row.skills) ? row.skills : [],
      image_url: row.image_url
        ? getStoragePublicUrl('certificates', row.image_url) || row.image_url
        : null,
    })) as Certification[];

    return {
      certifications: normalized,
      source: 'supabase',
      error: null,
    };
  } catch (err) {
    return {
      certifications: [],
      source: 'error',
      error: err instanceof Error ? err.message : 'Failed to load certifications from Supabase.',
    };
  }
}

export async function fetchSkills(): Promise<SkillsResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      skills: FALLBACK_SKILLS,
      source: 'unconfigured',
      error: null,
    };
  }

  try {
    const { data, error } = await supabase
      .from('skills')
      .select(
        'id, name, category, icon_key, proficiency_label, display_order, published, created_at, updated_at'
      )
      .eq('published', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      return {
        skills: FALLBACK_SKILLS,
        source: 'error',
        error: error.message,
      };
    }

    return {
      skills: (data ?? []) as SkillRecord[],
      source: 'supabase',
      error: null,
    };
  } catch (err) {
    return {
      skills: FALLBACK_SKILLS,
      source: 'error',
      error: err instanceof Error ? err.message : 'Failed to load skills from Supabase.',
    };
  }
}

export async function fetchEducation(): Promise<EducationResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      education: PROFILE_CONFIG.education,
      source: 'unconfigured',
      error: null,
    };
  }

  try {
    const { data, error } = await supabase
      .from('education')
      .select(
        'id, degree_name, university, college_name, academic_duration, current_semester, expected_graduation, coursework, achievements, cgpa, show_cgpa, published, display_order, created_at, updated_at'
      )
      .eq('published', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      return {
        education: PROFILE_CONFIG.education,
        source: 'error',
        error: error.message,
      };
    }

    const records = (data ?? []).map((row) => ({
      ...row,
      coursework: Array.isArray(row.coursework) ? row.coursework : [],
      achievements: Array.isArray(row.achievements) ? row.achievements : [],
    })) as EducationRecord[];

    return {
      education: records,
      source: 'supabase',
      error: null,
    };
  } catch (err) {
    return {
      education: PROFILE_CONFIG.education,
      source: 'error',
      error: err instanceof Error ? err.message : 'Failed to load education from Supabase.',
    };
  }
}

export async function fetchPublicStats(): Promise<PublicPortfolioStats | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  try {
    const { data, error } = await supabase.rpc('get_public_portfolio_stats');
    if (error || !data) return null;

    const stats = data as Partial<PublicPortfolioStats>;
    return {
      projects_count: typeof stats.projects_count === 'number' ? stats.projects_count : 0,
      certifications_count:
        typeof stats.certifications_count === 'number' ? stats.certifications_count : 0,
      skills_count: typeof stats.skills_count === 'number' ? stats.skills_count : undefined,
      total_page_views: typeof stats.total_page_views === 'number' ? stats.total_page_views : 0,
    };
  } catch {
    return null;
  }
}

export async function fetchActiveProfilePhotoUrl(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  try {
    const { data, error } = await supabase.storage.from('profile-images').list('', {
      limit: 10,
      sortBy: { column: 'created_at', order: 'desc' },
    });

    if (error || !data || data.length === 0) return null;

    const latestFile = data.find(
      (item) => item.name && !item.name.startsWith('.') && /\.(jpg|jpeg|png|webp|avif)$/i.test(item.name)
    );
    if (!latestFile) return null;

    const baseUrl = getStoragePublicUrl('profile-images', latestFile.name);
    if (!baseUrl) return null;

    const version = latestFile.updated_at || latestFile.created_at;
    return version ? `${baseUrl}?v=${encodeURIComponent(version)}` : baseUrl;
  } catch {
    return null;
  }
}

export async function checkResumeAvailability(): Promise<{
  available: boolean;
  url: string | null;
}> {
  const candidates: string[] = [];

  if (PROFILE_CONFIG.resumeLocalPath) {
    candidates.push(PROFILE_CONFIG.resumeLocalPath);
  }

  const storageUrl = getStoragePublicUrl('resumes', PROFILE_CONFIG.resumeStoragePath);
  if (storageUrl) {
    candidates.push(storageUrl);
  }

  for (const candidateUrl of candidates) {
    try {
      const response = await fetch(candidateUrl, { method: 'HEAD' });
      const contentType = response.headers.get('content-type') || '';
      if (response.ok && (contentType.includes('pdf') || candidateUrl.endsWith('.pdf'))) {
        return { available: true, url: candidateUrl };
      }
    } catch {
      // Try next candidate
    }
  }

  return { available: false, url: null };
}
