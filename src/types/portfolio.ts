export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  long_description: string | null;
  problem_statement: string | null;
  solution: string | null;
  key_features: string[];
  category: string | null;
  technologies: string[];
  tags: string[];
  thumbnail_url: string | null;
  screenshots: string[];
  github_url: string | null;
  live_url: string | null;
  featured: boolean;
  published: boolean;
  display_order: number;
  created_at: string;
  updated_at?: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issue_date: string | null;
  category: string;
  description: string | null;
  image_url: string | null;
  credential_url: string | null;
  skills: string[];
  published: boolean;
  display_order: number;
  created_at: string;
  updated_at?: string;
}

export interface SkillRecord {
  id: string;
  name: string;
  category: string;
  icon_key: string;
  proficiency_label: string | null;
  display_order: number;
  published: boolean;
  created_at: string;
  updated_at?: string;
}

export interface EducationRecord {
  id: string;
  degree_name: string;
  university: string;
  college_name: string;
  academic_duration: string;
  current_semester: string | null;
  expected_graduation: string | null;
  coursework: string[];
  achievements: string[];
  cgpa: string | null;
  show_cgpa: boolean;
  published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
  isPlaceholder?: boolean;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  type: string;
  duration: string;
  description: string;
  responsibilities: string[];
  technologies: string[];
}

export interface SkillItem {
  name: string;
  iconKey: string;
  label?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  items: SkillItem[];
}

export type AnalyticsEventType =
  | 'page_view'
  | 'section_view'
  | 'project_view'
  | 'resume_download'
  | 'contact_submit';

export interface PublicPortfolioStats {
  projects_count: number;
  certifications_count: number;
  skills_count?: number;
  total_page_views: number;
}

export interface ContactFormValues {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
}

export interface ContactSubmitResult {
  saved: boolean;
  emailSent: boolean;
  confirmationSent?: boolean;
  message: string;
}

export interface ContactMessageRecord {
  id: string;
  full_name: string;
  email: string;
  subject: string;
  message: string;
  email_sent: boolean;
  created_at: string;
}
