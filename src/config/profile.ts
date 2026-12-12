import type {
  EducationRecord,
  ExperienceItem,
  Project,
  SkillCategory,
  SkillRecord,
} from '../types/portfolio';

export interface AvailabilityConfig {
  enabled: boolean;
  /** Keep truthful and configurable; e.g. 'Building AI & Full-Stack Projects' or 'Open to Internships' */
  badgeText: string;
  /** 'active' shows a subtle blue/green indicator dot; 'neutral' shows a calm static indicator */
  tone: 'active' | 'neutral';
}

export interface ProfileConfig {
  name: string;
  brandName: string;
  tagline: string;
  rotatingTitles: string[];
  heroIntro: string;
  primaryInterests: string[];
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  xUrl: string;
  /**
   * Place your actual photograph in `public/images/anubhav-profile.jpg` (or upload to Supabase Storage
   * `profile-images` bucket and set `profileImageStoragePath`). Never use a stock or generated face.
   */
  profileImageLocalPath: string;
  profileImageStoragePath: string;
  /**
   * Upload your PDF resume to Supabase Storage `resumes` bucket (e.g. 'Anubhav_Kanthariya_Resume.pdf')
   * or place it at `public/resume.pdf` and set `resumeLocalPath`.
   */
  resumeStoragePath: string;
  resumeLocalPath: string;
  availability: AvailabilityConfig;
  /** Set verified years only if applicable; leave null to omit rather than inventing a number */
  verifiedYearsLearning: number | null;
  floatingTechLabels: string[];
  about: {
    summary: string;
    paragraphs: string[];
    highlights: {
      title: string;
      description: string;
    }[];
  };
  skills: SkillCategory[];
  experience: ExperienceItem[];
  education: EducationRecord[];
}

export const PROFILE_CONFIG: ProfileConfig = {
  name: 'Anubhav Kanthariya',
  brandName: 'Anubhav.',
  tagline: 'Software Engineer | Aspiring AI & Machine Learning Developer | Full-Stack Developer',
  rotatingTitles: [
    'Software Engineer',
    'AI & Machine Learning Enthusiast',
    'Full-Stack Developer',
    'Android Developer',
  ],
  heroIntro:
    'Building practical, user-focused software across full-stack web applications, Android, and applied machine learning.',
  primaryInterests: [
    'Artificial Intelligence',
    'Machine Learning',
    'Python',
    'Full-Stack Development',
    'Android Development',
  ],
  email: 'anubhavkanthariya@gmail.com',
  githubUrl: 'https://github.com/Anubhav-0308',
  linkedinUrl:
    'https://www.linkedin.com/in/anubhav-kanthariya?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  instagramUrl:
    'https://www.instagram.com/i_am_anubhavvv?lqvp=MXB1ZTN3Y2N1OHF5Mg==',
  xUrl: 'https://x.com/anubhavk0308',
  profileImageLocalPath: '/images/anubhav-profile.jpg',
  profileImageStoragePath: 'anubhav-profile.jpg',
  resumeStoragePath: 'Anubhav_Kanthariya_Resume.pdf',
  resumeLocalPath: '',
  availability: {
    enabled: true,
    badgeText: 'Currently building projects & learning AI/ML',
    tone: 'neutral',
  },
  verifiedYearsLearning: null,
  floatingTechLabels: ['Python', 'React', 'AI / ML'],
  about: {
    summary:
      "I'm a technology enthusiast and aspiring software engineer passionate about building practical software solutions. I enjoy exploring Artificial Intelligence, Machine Learning and Full-Stack Development while continuously improving my problem-solving and development skills.",
    paragraphs: [
      'My primary interests span Artificial Intelligence, Machine Learning, Python, Full-Stack Web Development, and Android Development. I focus on understanding core engineering fundamentals and applying them to real, deployable applications.',
      'Whether designing responsive frontend interfaces, structuring relational databases, or experimenting with Python for AI/ML workflows, I value clean architecture, maintainable code, and continuous learning.',
    ],
    highlights: [
      {
        title: 'Technical Interests',
        description:
          'Artificial Intelligence, Machine Learning fundamentals, Python ecosystems, modern full-stack web engineering, and native Android apps with Kotlin.',
      },
      {
        title: 'Career Goals',
        description:
          'Grow into a strong Software Engineer capable of building scalable full-stack systems and intelligent, data-driven applications.',
      },
      {
        title: 'Learning Approach',
        description:
          'Hands-on project building, iterative problem-solving, clean documentation, and exploring real-world deployment pipelines.',
      },
    ],
  },
  skills: [
    {
      id: 'languages',
      title: 'Programming Languages',
      description: 'Core languages used for problem-solving and application development.',
      items: [
        { name: 'Python', iconKey: 'python', label: 'Primary for AI/ML' },
        { name: 'Java', iconKey: 'java' },
        { name: 'JavaScript', iconKey: 'javascript' },
        { name: 'HTML', iconKey: 'html' },
        { name: 'CSS', iconKey: 'css' },
      ],
    },
    {
      id: 'frontend',
      title: 'Frontend',
      description: 'Building clean, responsive, and accessible user interfaces.',
      items: [
        { name: 'React', iconKey: 'react' },
        { name: 'HTML5', iconKey: 'html' },
        { name: 'CSS3', iconKey: 'css' },
        { name: 'JavaScript', iconKey: 'javascript' },
      ],
    },
    {
      id: 'backend',
      title: 'Backend',
      description: 'Server-side logic, API design, and application integration.',
      items: [
        { name: 'Node.js', iconKey: 'nodejs' },
        { name: 'REST APIs', iconKey: 'api' },
      ],
    },
    {
      id: 'databases',
      title: 'Databases',
      description: 'Relational and document data modeling and managed backend services.',
      items: [
        { name: 'Supabase', iconKey: 'supabase' },
        { name: 'MySQL', iconKey: 'mysql' },
        { name: 'MongoDB', iconKey: 'mongodb' },
      ],
    },
    {
      id: 'ai-ml',
      title: 'AI / Machine Learning',
      description: 'Foundational machine learning concepts and Python-based workflows.',
      items: [
        { name: 'Machine Learning Basics', iconKey: 'brain', label: 'Exploring' },
        { name: 'Python for AI/ML', iconKey: 'python', label: 'Exploring' },
      ],
    },
    {
      id: 'mobile',
      title: 'Mobile Development',
      description: 'Native Android application development and modern mobile tooling.',
      items: [
        { name: 'Android Development', iconKey: 'android' },
        { name: 'Kotlin', iconKey: 'kotlin' },
      ],
    },
    {
      id: 'tools',
      title: 'Tools',
      description: 'Version control, IDEs, and everyday engineering workflow tools.',
      items: [
        { name: 'Git', iconKey: 'git' },
        { name: 'GitHub', iconKey: 'github' },
        { name: 'VS Code', iconKey: 'vscode' },
        { name: 'Android Studio', iconKey: 'android-studio' },
      ],
    },
  ],
  // Add verified internships or work experience here when available.
  experience: [],
  // Editable verified education fallback; primary source is the Supabase `education` table.
  education: [
    {
      id: 'edu-placeholder',
      degree_name: 'Software Engineering / Computer Science Degree (Update via /admin or profile.ts)',
      university: 'Your University Name',
      college_name: 'Your College / Institute Name',
      academic_duration: 'Academic Duration (Update with verified dates)',
      current_semester: null,
      expected_graduation: null,
      coursework: [
        'Data Structures & Algorithms',
        'Database Management Systems',
        'Object-Oriented Programming',
        'Web & Mobile Application Development',
      ],
      achievements: [],
      cgpa: null,
      show_cgpa: false,
      published: true,
      display_order: 1,
      isPlaceholder: true,
    },
  ],
};

export const FALLBACK_SKILLS: SkillRecord[] = PROFILE_CONFIG.skills.flatMap((category, catIdx) =>
  category.items.map((item, itemIdx) => ({
    id: `fallback-${category.id}-${itemIdx}`,
    name: item.name,
    category: category.title,
    icon_key: item.iconKey,
    proficiency_label: item.label ?? null,
    display_order: catIdx * 10 + itemIdx + 1,
    published: true,
    created_at: '2026-01-01T00:00:00.000Z',
  }))
);

/**
 * Graceful offline/unconfigured fallback containing ONLY the verified existing project
 * supplied by the portfolio owner. Used only when Supabase env vars are not configured.
 */
export const FALLBACK_PROJECTS: Project[] = [
  {
    id: 'fallback-electrical-shop',
    title: 'Electrical Shop Management System',
    slug: 'electrical-shop-management-system',
    description:
      'A deployed full-stack management system built for electrical shop operations, accessible online.',
    long_description:
      'Electrical Shop Management System is an existing live web application. Connect Supabase and update the projects table to populate full architectural notes, problem statement, solution details, and screenshots.',
    problem_statement: null,
    solution: null,
    key_features: [],
    category: null,
    technologies: ['Web Application'],
    tags: [],
    thumbnail_url: null,
    screenshots: [],
    github_url: 'https://github.com/Anubhav-0308',
    live_url: 'https://electrical-shop-management-system-4.onrender.com',
    featured: true,
    published: true,
    display_order: 1,
    created_at: '2026-01-01T00:00:00.000Z',
  },
];
