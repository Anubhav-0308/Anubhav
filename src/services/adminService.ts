import { extractStoragePath, getStoragePublicUrl, supabase } from '../lib/supabase';
import type {
  Certification,
  ContactMessageRecord,
  EducationRecord,
  Project,
  SkillRecord,
} from '../types/portfolio';

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your .env file.');
  }
  return supabase;
}

export function generateSlug(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `project-${Date.now()}`;
}

// ============================================================================
// Storage Upload & Deletion
// ============================================================================

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const CERT_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

export async function uploadPortfolioFile(
  bucket: 'project-images' | 'certificates' | 'profile-images' | 'resumes',
  file: File,
  folder = 'uploads'
): Promise<{ path: string; publicUrl: string }> {
  const client = requireClient();

  const maxSizeBytes = 10 * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    throw new Error('File exceeds the 10 MB size limit.');
  }

  const allowedTypes =
    bucket === 'certificates'
      ? CERT_MIME_TYPES
      : bucket === 'resumes'
        ? new Set(['application/pdf'])
        : IMAGE_MIME_TYPES;

  if (file.type && !allowedTypes.has(file.type)) {
    throw new Error(`Unsupported file type (${file.type}) for ${bucket}.`);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const storagePath = `${folder}/${uniqueSuffix}-${safeName}`;

  const { error } = await client.storage.from(bucket).upload(storagePath, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const publicUrl = getStoragePublicUrl(bucket, storagePath);
  if (!publicUrl) {
    throw new Error('Uploaded file, but failed to resolve public URL.');
  }

  return { path: storagePath, publicUrl };
}

export async function deletePortfolioFile(
  bucket: 'project-images' | 'certificates' | 'profile-images' | 'resumes',
  urlOrPath: string | null | undefined
): Promise<void> {
  if (!urlOrPath || !supabase) return;
  const path = extractStoragePath(bucket, urlOrPath);
  if (!path) return;

  await supabase.storage.from(bucket).remove([path]);
}

export async function adminUploadProfilePhoto(file: File): Promise<string> {
  const client = requireClient();

  const maxSizeBytes = 5 * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    throw new Error('Profile photo must be 5 MB or smaller.');
  }
  if (file.type && !IMAGE_MIME_TYPES.has(file.type)) {
    throw new Error('Unsupported image format. Please upload JPG, PNG, WebP, or AVIF.');
  }

  // Remove previous files in profile-images root so the newly uploaded photo is always active
  const { data: existingFiles } = await client.storage.from('profile-images').list('', { limit: 20 });
  const toRemove = (existingFiles ?? [])
    .map((item) => item.name)
    .filter((name) => name && !name.startsWith('.'));

  if (toRemove.length > 0) {
    await client.storage.from('profile-images').remove(toRemove);
  }

  const ext = (file.name.split('.').pop() || 'jpg').replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'jpg';
  const fileName = `anubhav-profile-${Date.now()}.${ext}`;

  const { error } = await client.storage.from('profile-images').upload(fileName, file, {
    cacheControl: '3600',
    upsert: true,
  });

  if (error) {
    throw new Error(`Failed to upload profile photo: ${error.message}`);
  }

  const publicUrl = getStoragePublicUrl('profile-images', fileName);
  if (!publicUrl) {
    throw new Error('Photo uploaded, but could not generate public URL.');
  }
  return `${publicUrl}?v=${Date.now()}`;
}

export async function adminDeleteProfilePhoto(): Promise<void> {
  const client = requireClient();
  const { data: existingFiles } = await client.storage.from('profile-images').list('', { limit: 20 });
  const toRemove = (existingFiles ?? [])
    .map((item) => item.name)
    .filter((name) => name && !name.startsWith('.'));

  if (toRemove.length > 0) {
    const { error } = await client.storage.from('profile-images').remove(toRemove);
    if (error) throw new Error(error.message);
  }
}

export async function adminUploadResumePdf(file: File, targetFileName: string): Promise<string> {
  const client = requireClient();
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Resume PDF must be 10 MB or smaller.');
  }
  if (file.type && file.type !== 'application/pdf') {
    throw new Error('Please upload a PDF file.');
  }

  const { error } = await client.storage.from('resumes').upload(targetFileName, file, {
    cacheControl: '3600',
    upsert: true,
  });

  if (error) {
    throw new Error(`Failed to upload resume: ${error.message}`);
  }

  const publicUrl = getStoragePublicUrl('resumes', targetFileName);
  if (!publicUrl) {
    throw new Error('Resume uploaded, but could not generate public URL.');
  }
  return publicUrl;
}

export async function adminDeleteResumePdf(targetFileName: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.storage.from('resumes').remove([targetFileName]);
  if (error) throw new Error(error.message);
}

// ============================================================================
// Projects CRUD
// ============================================================================

export type ProjectInput = Omit<Project, 'id' | 'created_at' | 'updated_at'>;

export async function adminFetchAllProjects(): Promise<Project[]> {
  const client = requireClient();
  const { data, error } = await client
    .from('projects')
    .select(
      'id, title, slug, description, long_description, problem_statement, solution, key_features, category, technologies, tags, thumbnail_url, screenshots, github_url, live_url, featured, published, display_order, created_at, updated_at'
    )
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    ...row,
    key_features: Array.isArray(row.key_features) ? row.key_features : [],
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    tags: Array.isArray(row.tags) ? row.tags : [],
    screenshots: Array.isArray(row.screenshots) ? row.screenshots : [],
  })) as Project[];
}

export async function adminCreateProject(input: ProjectInput): Promise<Project> {
  const client = requireClient();
  const { data, error } = await client
    .from('projects')
    .insert({
      title: input.title.trim(),
      slug: generateSlug(input.slug || input.title),
      description: input.description.trim(),
      long_description: input.long_description?.trim() || null,
      problem_statement: input.problem_statement?.trim() || null,
      solution: input.solution?.trim() || null,
      key_features: input.key_features,
      category: input.category?.trim() || null,
      technologies: input.technologies,
      tags: input.tags,
      thumbnail_url: input.thumbnail_url || null,
      screenshots: input.screenshots,
      github_url: input.github_url?.trim() || null,
      live_url: input.live_url?.trim() || null,
      featured: input.featured,
      published: input.published,
      display_order: input.display_order,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Project;
}

export async function adminUpdateProject(
  id: string,
  input: Partial<ProjectInput>
): Promise<Project> {
  const client = requireClient();
  const { data, error } = await client
    .from('projects')
    .update({
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.slug !== undefined ? { slug: generateSlug(input.slug) } : {}),
      ...(input.description !== undefined ? { description: input.description.trim() } : {}),
      ...(input.long_description !== undefined
        ? { long_description: input.long_description?.trim() || null }
        : {}),
      ...(input.problem_statement !== undefined
        ? { problem_statement: input.problem_statement?.trim() || null }
        : {}),
      ...(input.solution !== undefined ? { solution: input.solution?.trim() || null } : {}),
      ...(input.key_features !== undefined ? { key_features: input.key_features } : {}),
      ...(input.category !== undefined ? { category: input.category?.trim() || null } : {}),
      ...(input.technologies !== undefined ? { technologies: input.technologies } : {}),
      ...(input.tags !== undefined ? { tags: input.tags } : {}),
      ...(input.thumbnail_url !== undefined ? { thumbnail_url: input.thumbnail_url || null } : {}),
      ...(input.screenshots !== undefined ? { screenshots: input.screenshots } : {}),
      ...(input.github_url !== undefined ? { github_url: input.github_url?.trim() || null } : {}),
      ...(input.live_url !== undefined ? { live_url: input.live_url?.trim() || null } : {}),
      ...(input.featured !== undefined ? { featured: input.featured } : {}),
      ...(input.published !== undefined ? { published: input.published } : {}),
      ...(input.display_order !== undefined ? { display_order: input.display_order } : {}),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Project;
}

export async function adminDeleteProject(project: Project): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('projects').delete().eq('id', project.id);
  if (error) throw new Error(error.message);

  // Best-effort cleanup of stored images
  await deletePortfolioFile('project-images', project.thumbnail_url);
  for (const shot of project.screenshots) {
    await deletePortfolioFile('project-images', shot);
  }
}

// ============================================================================
// Certifications CRUD
// ============================================================================

export type CertificationInput = Omit<Certification, 'id' | 'created_at' | 'updated_at'>;

export async function adminFetchAllCertifications(): Promise<Certification[]> {
  const client = requireClient();
  const { data, error } = await client
    .from('certifications')
    .select(
      'id, title, issuer, issue_date, category, description, image_url, credential_url, skills, published, display_order, created_at, updated_at'
    )
    .order('display_order', { ascending: true })
    .order('issue_date', { ascending: false, nullsFirst: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    ...row,
    skills: Array.isArray(row.skills) ? row.skills : [],
  })) as Certification[];
}

export async function adminCreateCertification(
  input: CertificationInput
): Promise<Certification> {
  const client = requireClient();
  const { data, error } = await client
    .from('certifications')
    .insert({
      title: input.title.trim(),
      issuer: input.issuer.trim(),
      issue_date: input.issue_date || null,
      category: input.category.trim() || 'General',
      description: input.description?.trim() || null,
      image_url: input.image_url || null,
      credential_url: input.credential_url?.trim() || null,
      skills: input.skills,
      published: input.published,
      display_order: input.display_order,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Certification;
}

export async function adminUpdateCertification(
  id: string,
  input: Partial<CertificationInput>
): Promise<Certification> {
  const client = requireClient();
  const { data, error } = await client
    .from('certifications')
    .update({
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.issuer !== undefined ? { issuer: input.issuer.trim() } : {}),
      ...(input.issue_date !== undefined ? { issue_date: input.issue_date || null } : {}),
      ...(input.category !== undefined ? { category: input.category.trim() || 'General' } : {}),
      ...(input.description !== undefined
        ? { description: input.description?.trim() || null }
        : {}),
      ...(input.image_url !== undefined ? { image_url: input.image_url || null } : {}),
      ...(input.credential_url !== undefined
        ? { credential_url: input.credential_url?.trim() || null }
        : {}),
      ...(input.skills !== undefined ? { skills: input.skills } : {}),
      ...(input.published !== undefined ? { published: input.published } : {}),
      ...(input.display_order !== undefined ? { display_order: input.display_order } : {}),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Certification;
}

export async function adminDeleteCertification(cert: Certification): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('certifications').delete().eq('id', cert.id);
  if (error) throw new Error(error.message);

  await deletePortfolioFile('certificates', cert.image_url);
}

// ============================================================================
// Skills CRUD
// ============================================================================

export type SkillInput = Omit<SkillRecord, 'id' | 'created_at' | 'updated_at'>;

export async function adminFetchAllSkills(): Promise<SkillRecord[]> {
  const client = requireClient();
  const { data, error } = await client
    .from('skills')
    .select(
      'id, name, category, icon_key, proficiency_label, display_order, published, created_at, updated_at'
    )
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as SkillRecord[];
}

export async function adminCreateSkill(input: SkillInput): Promise<SkillRecord> {
  const client = requireClient();
  const { data, error } = await client
    .from('skills')
    .insert({
      name: input.name.trim(),
      category: input.category.trim(),
      icon_key: input.icon_key.trim() || 'code',
      proficiency_label: input.proficiency_label?.trim() || null,
      display_order: input.display_order,
      published: input.published,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as SkillRecord;
}

export async function adminUpdateSkill(
  id: string,
  input: Partial<SkillInput>
): Promise<SkillRecord> {
  const client = requireClient();
  const { data, error } = await client
    .from('skills')
    .update({
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.category !== undefined ? { category: input.category.trim() } : {}),
      ...(input.icon_key !== undefined ? { icon_key: input.icon_key.trim() || 'code' } : {}),
      ...(input.proficiency_label !== undefined
        ? { proficiency_label: input.proficiency_label?.trim() || null }
        : {}),
      ...(input.display_order !== undefined ? { display_order: input.display_order } : {}),
      ...(input.published !== undefined ? { published: input.published } : {}),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as SkillRecord;
}

export async function adminDeleteSkill(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('skills').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// Education CRUD
// ============================================================================

export type EducationInput = Omit<
  EducationRecord,
  'id' | 'created_at' | 'updated_at' | 'isPlaceholder'
>;

export async function adminFetchAllEducation(): Promise<EducationRecord[]> {
  const client = requireClient();
  const { data, error } = await client
    .from('education')
    .select(
      'id, degree_name, university, college_name, academic_duration, current_semester, expected_graduation, coursework, achievements, cgpa, show_cgpa, published, display_order, created_at, updated_at'
    )
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    ...row,
    coursework: Array.isArray(row.coursework) ? row.coursework : [],
    achievements: Array.isArray(row.achievements) ? row.achievements : [],
  })) as EducationRecord[];
}

export async function adminCreateEducation(input: EducationInput): Promise<EducationRecord> {
  const client = requireClient();
  const { data, error } = await client
    .from('education')
    .insert({
      degree_name: input.degree_name.trim(),
      university: input.university.trim(),
      college_name: input.college_name.trim(),
      academic_duration: input.academic_duration.trim(),
      current_semester: input.current_semester?.trim() || null,
      expected_graduation: input.expected_graduation?.trim() || null,
      coursework: input.coursework,
      achievements: input.achievements,
      cgpa: input.cgpa?.trim() || null,
      show_cgpa: input.show_cgpa,
      published: input.published,
      display_order: input.display_order,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as EducationRecord;
}

export async function adminUpdateEducation(
  id: string,
  input: Partial<EducationInput>
): Promise<EducationRecord> {
  const client = requireClient();
  const { data, error } = await client
    .from('education')
    .update({
      ...(input.degree_name !== undefined ? { degree_name: input.degree_name.trim() } : {}),
      ...(input.university !== undefined ? { university: input.university.trim() } : {}),
      ...(input.college_name !== undefined ? { college_name: input.college_name.trim() } : {}),
      ...(input.academic_duration !== undefined
        ? { academic_duration: input.academic_duration.trim() }
        : {}),
      ...(input.current_semester !== undefined
        ? { current_semester: input.current_semester?.trim() || null }
        : {}),
      ...(input.expected_graduation !== undefined
        ? { expected_graduation: input.expected_graduation?.trim() || null }
        : {}),
      ...(input.coursework !== undefined ? { coursework: input.coursework } : {}),
      ...(input.achievements !== undefined ? { achievements: input.achievements } : {}),
      ...(input.cgpa !== undefined ? { cgpa: input.cgpa?.trim() || null } : {}),
      ...(input.show_cgpa !== undefined ? { show_cgpa: input.show_cgpa } : {}),
      ...(input.published !== undefined ? { published: input.published } : {}),
      ...(input.display_order !== undefined ? { display_order: input.display_order } : {}),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as EducationRecord;
}

export async function adminDeleteEducation(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('education').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// Contact Messages (Admin Read & Delete)
// ============================================================================

export async function adminFetchAllMessages(): Promise<ContactMessageRecord[]> {
  const client = requireClient();
  const { data, error } = await client
    .from('contact_messages')
    .select('id, full_name, email, subject, message, email_sent, created_at')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as ContactMessageRecord[];
}

export async function adminDeleteMessage(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('contact_messages').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
