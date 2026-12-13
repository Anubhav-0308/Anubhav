'use strict';

/* Portfolio configuration & content (single source of truth) */
const PROFILE_CONFIG = {
  name: 'Anubhav Kanthariya',
  brandName: 'Anubhav.',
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
  /* Web3Forms public access key for direct contact form email delivery */
  web3FormsAccessKey: '404fdd27-5925-4f25-bc77-552b61dc6120',
  githubUrl: 'https://github.com/Anubhav-0308',
  linkedinUrl:
    'https://www.linkedin.com/in/anubhav-kanthariya?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  instagramUrl:
    'https://www.instagram.com/i_am_anubhavvv?lqvp=MXB1ZTN3Y2N1OHF5Mg==',
  xUrl: 'https://x.com/anubhavk0308',
  profileImagePath: 'anubhav-profile.jpg',
  resumeLocalPath: 'Anubhav_Kanthariya_Resume.pdf',
  availability: {
    enabled: true,
    badgeText: 'Currently building projects & learning AI/ML',
  },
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
        icon: 'cpu',
        description:
          'Artificial Intelligence, Machine Learning fundamentals, Python ecosystems, modern full-stack web engineering, and native Android apps with Kotlin.',
      },
      {
        title: 'Career Goals',
        icon: 'target',
        description:
          'Grow into a strong Software Engineer capable of building scalable full-stack systems and intelligent, data-driven applications.',
      },
      {
        title: 'Learning Approach',
        icon: 'compass',
        description:
          'Hands-on project building, iterative problem-solving, clean documentation, and exploring real-world deployment pipelines.',
      },
    ],
  },
  skills: [
    {
      id: 'languages',
      title: 'Programming Languages',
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
      items: [
        { name: 'Node.js', iconKey: 'nodejs' },
        { name: 'REST APIs', iconKey: 'api' },
      ],
    },
    {
      id: 'databases',
      title: 'Databases',
      items: [
        { name: 'Supabase', iconKey: 'supabase' },
        { name: 'MySQL', iconKey: 'mysql' },
        { name: 'MongoDB', iconKey: 'mongodb' },
      ],
    },
    {
      id: 'ai-ml',
      title: 'AI / Machine Learning',
      items: [
        { name: 'Machine Learning Basics', iconKey: 'brain', label: 'Exploring' },
        { name: 'Python for AI/ML', iconKey: 'python', label: 'Exploring' },
      ],
    },
    {
      id: 'mobile',
      title: 'Mobile Development',
      items: [
        { name: 'Android Development', iconKey: 'android' },
        { name: 'Kotlin', iconKey: 'kotlin' },
      ],
    },
    {
      id: 'tools',
      title: 'Tools',
      items: [
        { name: 'Git', iconKey: 'git' },
        { name: 'GitHub', iconKey: 'github' },
        { name: 'VS Code', iconKey: 'vscode' },
        { name: 'Android Studio', iconKey: 'android-studio' },
      ],
    },
  ],
  experience: [],
  education: [
    {
      id: 'edu-btech-it',
      degree_name: 'BACHELOR OF TECHNOLOGY IN INFORMATION TECHNOLOGY',
      university: 'Ganpat university',
      college_name: 'UVPCE',
      academic_duration: '2024-2028',
      current_semester: '6th',
      expected_graduation: 'May 2028',
      coursework: [],
      achievements: [],
      cgpa: '8.6',
      show_cgpa: true,
    },
  ],
};

const PORTFOLIO_PROJECTS = [
  {
    id: 'project-shri-krishna-lighthouse',
    title: 'Shri Krishna Lighthouse \u2013 Shop Management & Billing System',
    description:
      'A full-stack electrical shop management and e-commerce platform featuring product management, automatic billing, PDF invoices, customer accounts, order tracking, and an AI-powered shop assistant.',
    long_description:
      'Shri Krishna Lighthouse is a full-stack web application developed for an electrical and electronics shop. It provides a complete digital solution for managing products, brands, customer orders, billing, and shop operations.\n\nThe platform includes a customer-facing website where users can browse products, search by category, generate bills, download PDF invoices, and manage their order history.\n\nThe owner dashboard allows the shop owner to add, edit, and delete products, manage brands and prices, track customer orders, update payment status, view contact messages, and monitor business statistics.\n\nIt also features an AI-powered shop assistant that answers questions related to electrical and electronic products. The application uses Node.js, Express.js, MongoDB, HTML, CSS, and JavaScript.',
    problem_statement:
      'Traditional electrical shops often manage products, prices, customer orders, and billing manually. This makes business operations time-consuming and creates difficulties in maintaining accurate records, tracking orders, and managing customer information.',
    solution:
      'Developed a centralized shop management platform that automates product management, billing, PDF invoice generation, order tracking, and customer management. The owner dashboard provides real-time business statistics, while customers can browse products and manage their bills online.',
    key_features: [],
    technologies: ['Web Application'],
    tags: [],
    thumbnail_url: 'shri-krishna-lighthouse.jpg',
    screenshots: [],
    github_url: 'https://github.com/Anubhav-0308/Electrical-shop-management-system',
    live_url: 'https://electrical-shop-management-system-4.onrender.com',
    featured: true,
  },
  {
    id: 'project-cropwise',
    title: 'CropWise \u2013 AI-Powered Crop Advisory System',
    description:
      'An AI-powered AgriTech platform that helps farmers with crop recommendations, mandi price forecasting, satellite-based field monitoring, and government scheme assistance.',
    long_description:
      'CropWise (BeejRakshak) is an AI-powered web and mobile platform designed to support Indian farmers with intelligent agricultural solutions. It combines machine learning-based mandi price forecasting, satellite-powered field health monitoring, AI crop advisory, government scheme matching, and an AI chatbot named Kisan Mitra.\n\nThe platform uses Sentinel-1 SAR satellite data to monitor soil moisture and detect possible flood conditions. It also provides 7-day mandi price predictions and ranks nearby markets based on estimated net profit after transportation, storage, and perishability costs.\n\nCropWise aims to make farming information accessible, reliable, and easier to understand through a user-friendly multilingual interface supporting English, Hindi, and Gujarati.',
    problem_statement:
      'Farmers face difficulties in identifying profitable mandis, monitoring soil moisture and flood risks, and accessing government welfare schemes. Agricultural information is scattered across different platforms, making it difficult for farmers to make informed decisions.',
    solution:
      'CropWise provides a unified AI-powered platform that offers crop recommendations, mandi price predictions, satellite-based field monitoring, government scheme matching, PMFBY claim PDF generation, and multilingual farming assistance through Kisan Mitra.',
    key_features: [],
    technologies: [],
    tags: [],
    thumbnail_url: 'cropwise.jpg',
    screenshots: [],
    github_url: null,
    live_url: null,
    featured: false,
  },
];

const PORTFOLIO_CERTIFICATIONS = [
  {
    id: 'cert-android-udemy',
    title: 'Android Application Development',
    issuer: 'Udemy',
    issue_date: '2026-01-26',
    category: 'General',
    description: null,
    image_url: null,
    credential_url: 'https://www.udemy.com/certificate/UC-3c7b8d88-8650-4cb9-a4e0-e47aa3581197/',
    skills: [],
  },
  {
    id: 'cert-ai-foundations-openai',
    title: 'AI Foundations',
    issuer: 'OPEN AI',
    issue_date: '2026-07-31',
    category: 'General',
    description: null,
    image_url: null,
    credential_url: 'https://academy.openai.com/public/certificate/oa0bnc6ojr',
    skills: [],
  },
  {
    id: 'cert-ai-fluency-anthropic',
    title: 'AI Fluency : AI Capabilities & Limitations',
    issuer: 'ANTHROP\\C',
    issue_date: '2026-08-07',
    category: 'General',
    description: null,
    image_url: null,
    credential_url: 'https://verify.skilljar.com/c/9tqawix5fzd6',
    skills: [],
  },
  {
    id: 'cert-webathon-ganpat',
    title: 'Webathon',
    issuer: 'Ganpat University',
    issue_date: '2026-09-15',
    category: 'General',
    description: null,
    image_url: null,
    credential_url:
      'https://drive.google.com/file/d/18TNSx62xFbr1WLxd0C0GtjNQQmEIC_RO/view?usp=drivesdk',
    skills: [],
  },
];

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'certifications', label: 'Certifications' },
];

/* SVG icon helpers */
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function lucideSvg(inner, cls = 'w-4', extra = '') {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"${extra}>${inner}</svg>`;
}

const ICONS = {
  sun: () =>
    lucideSvg(
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'
    ),
  moon: () => lucideSvg('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
  menu: () => lucideSvg('<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>', 'w-5'),
  close: (cls = 'w-4') => lucideSvg('<path d="M18 6 6 18M6 6l12 12"/>', cls),
  arrowRight: () => lucideSvg('<path d="M5 12h14m-7-7 7 7-7 7"/>', 'w-35'),
  arrowUpRight: () => lucideSvg('<path d="M7 7h10v10M7 17 17 7"/>', 'w-35'),
  chevronDown: () => lucideSvg('<path d="m6 9 6 6 6-6"/>'),
  download: (colorCls = '') =>
    lucideSvg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5 5 5-5m-5 5V3"/>', `w-4 ${colorCls}`),
  mail: (cls = 'w-4') =>
    lucideSvg('<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>', cls),
  githubBrand: (cls = 'w-4') =>
    `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="${cls}"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>`,
  linkedinBrand: (cls = 'w-4') =>
    `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="${cls}"><path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z"/></svg>`,
  instagramBrand: (cls = 'w-4') =>
    lucideSvg('<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>', cls),
  xBrand: (cls = 'w-4') =>
    `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="${cls}"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  cpu: () =>
    lucideSvg(
      '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2m0 16v2M2 15h2M2 9h2m16 6h2m-2-6h2M9 2v2m0 16v2"/>',
      'w-5'
    ),
  target: () =>
    lucideSvg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>', 'w-5'),
  compass: () =>
    lucideSvg('<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>', 'w-5'),
  externalLink: (cls = 'w-4') =>
    lucideSvg('<path d="M15 3h6v6M10 14 21 3m-3 10v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>', cls),
  folderGit: () =>
    lucideSvg('<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><circle cx="15" cy="13" r="2"/><circle cx="9" cy="13" r="2"/><path d="M11 13h2"/>', 'w-6'),
  code: () => lucideSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', 'w-4'),
  sparkles: (cls = 'w-6') =>
    lucideSvg('<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>', cls),
  graduationCap: (cls = 'w-6') =>
    lucideSvg('<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>', cls),
  landmark: () =>
    lucideSvg('<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>', 'w-4 text-accent'),
  building: () =>
    lucideSvg('<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4m-4 4h4m-4 4h4m-4 4h4"/>', 'w-4'),
  calendar: () =>
    lucideSvg('<path d="M8 2v4m8-4v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>', 'w-35'),
  copy: () =>
    lucideSvg('<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>', 'w-4'),
  check: (color = '#34D399') =>
    lucideSvg('<path d="M20 6 9 17l-5-5"/>', 'w-4', ` style="color:${color}"`),
  checkCircle: () =>
    lucideSvg('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>', 'w-4', ' style="color:#34D399;flex-shrink:0;margin-top:0.125rem"'),
  alertTriangle: () =>
    lucideSvg('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4m0 4h.01"/>', 'w-4', ' style="color:#FB7185;flex-shrink:0;margin-top:0.125rem"'),
  layers: () =>
    lucideSvg('<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>', 'w-4 text-accent'),
  tag: () =>
    lucideSvg('<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>', 'w-35'),
  fileText: (cls = 'w-5') =>
    lucideSvg('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8m8 4H8m8 4H8"/>', cls),
  briefcase: () =>
    lucideSvg('<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>', 'w-4'),
  award: () =>
    lucideSvg('<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>', 'w-6'),
};

function renderTechIcon(iconKey) {
  switch (iconKey) {
    case 'python':
      return '<svg viewBox="0 0 24 24" class="w-5" fill="none" aria-hidden="true"><path d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8v1.9h4v.6H6.3S3 6 3 10.2s2.9 4 2.9 4h1.7v-2s-.1-2.9 2.8-2.9h4.8s2.7 0 2.7-2.6V4.5S18.3 2 11.9 2Zm-2.1 1.5a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5Z" fill="#3776AB"/><path d="M12.1 22c4.1 0 3.8-1.8 3.8-1.8v-1.9h-4v-.6h5.8s3.3.3 3.3-3.9-2.9-4-2.9-4h-1.7v2s.1 2.9-2.8 2.9H8.8s-2.7 0-2.7 2.6v2.2S5.7 22 12.1 22Zm2.1-1.5a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" fill="#FFD43B"/></svg>';
    case 'react':
      return '<svg viewBox="0 0 24 24" class="w-5" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="2.1" fill="#61DAFB"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" stroke-width="1.4"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" stroke="#61DAFB" stroke-width="1.4"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" stroke="#61DAFB" stroke-width="1.4"/></svg>';
    case 'javascript':
      return '<svg viewBox="0 0 24 24" class="w-5" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4" fill="#F7DF1E"/><path d="M10.5 16.7c0 1.3-.8 2.1-2.2 2.1-1 0-1.7-.4-2.1-1.1l1.2-.8c.2.4.5.6.9.6.5 0 .7-.2.7-.9V11h1.5v5.7Zm7.1-.2c0 1.4-1 2.3-2.6 2.3-1.3 0-2.2-.6-2.7-1.5l1.2-.7c.3.5.7.9 1.4.9.6 0 1.1-.3 1.1-.8 0-.6-.4-.8-1.3-1.2l-.4-.2c-1.2-.5-1.9-1.1-1.9-2.4 0-1.2.9-2.1 2.4-2.1 1.1 0 1.9.4 2.4 1.3l-1.2.8c-.3-.5-.6-.7-1.1-.7-.5 0-.8.3-.8.7 0 .5.3.7 1.1 1.1l.4.2c1.4.6 2 1.2 2 2.3Z" fill="#111827"/></svg>';
    case 'html':
      return '<svg viewBox="0 0 24 24" class="w-5" aria-hidden="true"><path d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z" fill="#E34F26"/><path d="M12 4.5v15l5.2-1.4L18.4 4.5H12Z" fill="#EF652A"/><path d="M7.5 7.5h9l-.2 2h-6.6l.2 2h6.2l-.5 5.2L12 17.7l-3.6-1-.2-2.4h2l.1 1.1 1.7.5 1.7-.5.2-2.1H7.9l-.4-5.8Z" fill="#FFFFFF"/></svg>';
    case 'css':
      return '<svg viewBox="0 0 24 24" class="w-5" aria-hidden="true"><path d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z" fill="#1572B6"/><path d="M12 4.5v15l5.2-1.4L18.4 4.5H12Z" fill="#33A9DC"/><path d="M7.6 7.5h8.8l-.2 2H12l-.1.9h4.1l-.4 4.7L12 16.2l-3.6-1-.2-2.3h2l.1 1 1.7.5 1.7-.5.2-1.8H8l-.4-4.6Z" fill="#FFFFFF"/></svg>';
    case 'java':
      return '<svg viewBox="0 0 24 24" class="w-5" fill="none" aria-hidden="true"><path d="M9.5 16.8c-2.6.7 1.6 2.1 5 1.1m-4.2-3.1c-2.9.8 1.8 2.2 5.4 1.2M13.5 5.5c1.1 1.4-.9 2.7-1.1 4-.1.9.7 1.7.7 1.7s-1.9-.6-1.9-2.2c0-1.5 1.6-2.4 2.3-3.5Zm2.5 2c1 1.2-.8 2.2-1 3.3-.1.7.6 1.4.6 1.4s-1.5-.5-1.5-1.8c0-1.2 1.3-2 1.9-2.9Z" stroke="#EA580C" stroke-width="1.5" stroke-linecap="round"/><path d="M17.2 12.6c1.4-.3 2.3.5 1.8 1.5-.4.8-1.4 1.1-2.3 1.1" stroke="#3B82F6" stroke-width="1.5" stroke-linecap="round"/><path d="M6.5 19.6c3.5.7 7.6.6 11-.2" stroke="#3B82F6" stroke-width="1.6" stroke-linecap="round"/></svg>';
    case 'nodejs':
      return '<svg viewBox="0 0 24 24" class="w-5" aria-hidden="true"><path d="M12 2.2 20.5 7v10L12 21.8 3.5 17V7L12 2.2Z" fill="none" stroke="#5FA04E" stroke-width="1.8"/><path d="M9.2 14.8c0 .8.6 1.2 1.7 1.2 1 0 1.6-.4 1.6-1.1 0-.6-.4-.9-1.4-1.1l-.9-.2c-1.5-.3-2.2-.9-2.2-2.1 0-1.3 1.1-2.2 2.8-2.2 1.6 0 2.7.7 2.8 2h-1.6c-.1-.5-.5-.8-1.2-.8-.8 0-1.2.3-1.2.8 0 .5.3.7 1.2.9l.9.2c1.6.3 2.4 1 2.4 2.2 0 1.4-1.1 2.3-3 2.3-1.9 0-3-.8-3.1-2.1h1.2Z" fill="#5FA04E"/></svg>';
    case 'supabase':
      return '<svg viewBox="0 0 24 24" class="w-5" aria-hidden="true"><path d="M13.5 21.2c-.5.7-1.6.3-1.6-.5v-7.5h7.4c1.3 0 2 1.5 1.2 2.5l-7 5.5Z" fill="#3ECF8E"/><path d="M10.5 2.8c.5-.7 1.6-.3 1.6.5v7.5H4.7c-1.3 0-2-1.5-1.2-2.5l7-5.5Z" fill="#24B47E"/></svg>';
    case 'mysql':
      return lucideSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>', 'w-5', ' style="color:#38BDF8"');
    case 'mongodb':
      return '<svg viewBox="0 0 24 24" class="w-5" aria-hidden="true"><path d="M12 2.5c2.8 3.2 4.5 6.4 4.5 9.8 0 3.3-1.6 6-4.1 7.7L12 21.5l-.4-1.5C9.1 18.3 7.5 15.6 7.5 12.3c0-3.4 1.7-6.6 4.5-9.8Z" fill="#47A248"/><path d="M12 10.5v11" stroke="#C8E6C9" stroke-width="1.2" stroke-linecap="round"/></svg>';
    case 'kotlin':
      return '<svg viewBox="0 0 24 24" class="w-5" aria-hidden="true"><polygon points="3,3 21,3 12,12 21,21 3,21" fill="#7F52FF"/><polygon points="3,3 12,3 3,12" fill="#E44857"/></svg>';
    case 'android':
      return lucideSvg('<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>', 'w-5', ' style="color:#34D399"');
    case 'android-studio':
      return lucideSvg('<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>', 'w-5', ' style="color:#34D399"');
    case 'git':
      return lucideSvg('<line x1="6" x2="6" y1="3" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>', 'w-5', ' style="color:#FB923C"');
    case 'github':
      return ICONS.githubBrand('w-5');
    case 'vscode':
      return lucideSvg('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4m-10 4-2 2 2 2m4-4 2 2-2 2"/>', 'w-5', ' style="color:#60A5FA"');
    case 'brain':
      return lucideSvg('<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/>', 'w-5 text-accent');
    case 'api':
      return lucideSvg('<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>', 'w-5 text-accent');
    default:
      return lucideSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', 'w-5 text-accent');
  }
}

/* URL & contact helpers */
function formatSocialDisplayUrl(url) {
  return url.replace(/^https?:\/\/(www\.)?/i, '').split(/[?#]/)[0].replace(/\/$/, '');
}

function getSocialEntries() {
  const entries = [];
  if (PROFILE_CONFIG.githubUrl) {
    entries.push({
      label: 'GitHub',
      ariaLabel: `${PROFILE_CONFIG.name} GitHub profile`,
      url: PROFILE_CONFIG.githubUrl,
      iconHtml: ICONS.githubBrand('w-4'),
      external: true,
    });
  }
  entries.push({
    label: 'Email',
    ariaLabel: `Email ${PROFILE_CONFIG.name}`,
    url: `mailto:${PROFILE_CONFIG.email}`,
    iconHtml: ICONS.mail('w-4'),
    external: false,
  });
  if (PROFILE_CONFIG.linkedinUrl) {
    entries.push({
      label: 'LinkedIn',
      ariaLabel: `${PROFILE_CONFIG.name} LinkedIn profile`,
      url: PROFILE_CONFIG.linkedinUrl,
      iconHtml: ICONS.linkedinBrand('w-4'),
      external: true,
    });
  }
  if (PROFILE_CONFIG.instagramUrl) {
    entries.push({
      label: 'Instagram',
      ariaLabel: `${PROFILE_CONFIG.name} Instagram profile`,
      url: PROFILE_CONFIG.instagramUrl,
      iconHtml: ICONS.instagramBrand('w-4'),
      external: true,
    });
  }
  if (PROFILE_CONFIG.xUrl) {
    entries.push({
      label: 'X',
      ariaLabel: `${PROFILE_CONFIG.name} X profile`,
      url: PROFILE_CONFIG.xUrl,
      iconHtml: ICONS.xBrand('w-4'),
      external: true,
    });
  }
  return entries;
}

function sanitizeInput(value) {
  let cleaned = '';
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      cleaned += value[i];
    }
  }
  return cleaned.trim();
}

function validateContactForm(values) {
  const errors = {};
  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  const fullName = sanitizeInput(values.fullName);
  const email = sanitizeInput(values.email).toLowerCase();
  const subject = sanitizeInput(values.subject);
  const message = values.message.trim();

  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < 2 || fullName.length > 120) {
    errors.fullName = 'Full name must be between 2 and 120 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!emailRegex.test(email) || email.length > 254) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject) {
    errors.subject = 'Subject is required.';
  } else if (subject.length < 2 || subject.length > 200) {
    errors.subject = 'Subject must be between 2 and 200 characters.';
  }

  if (!message) {
    errors.message = 'Message is required.';
  } else if (message.length < 10) {
    errors.message = 'Please write at least 10 characters so I have enough context.';
  } else if (message.length > 3000) {
    errors.message = 'Message cannot exceed 3000 characters.';
  }

  return errors;
}

function buildContactMailtoUrl(recipientEmail, values) {
  const cleanName = sanitizeInput(values.fullName);
  const cleanEmail = sanitizeInput(values.email).toLowerCase();
  const cleanSubject = sanitizeInput(values.subject);
  const cleanMessage = sanitizeInput(values.message);
  const body = [`Name: ${cleanName}`, `Reply-To: ${cleanEmail}`, '', cleanMessage].join('\n');
  return `mailto:${recipientEmail}?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(body)}`;
}

/* Section renderers */
function renderSocialBadges(entries) {
  return entries
    .map((item) => {
      const targetAttr = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${escapeHtml(item.url)}"${targetAttr} aria-label="${escapeHtml(item.ariaLabel)}" title="${escapeHtml(item.label)}" class="social-link"><span class="social-badge">${item.iconHtml}</span></a>`;
    })
    .join('');
}

function initHero() {
  const uniqueSkills = new Set(
    PROFILE_CONFIG.skills.flatMap((cat) => cat.items.map((item) => item.name.toLowerCase()))
  );

  document.getElementById('stat-projects').textContent = String(PORTFOLIO_PROJECTS.length);
  document.getElementById('stat-skills').textContent = String(uniqueSkills.size);
  document.getElementById('stat-certs').textContent = String(PORTFOLIO_CERTIFICATIONS.length);

  document.getElementById('hero-interests').innerHTML = PROFILE_CONFIG.primaryInterests
    .map((interest) => `<span class="pill">${escapeHtml(interest)}</span>`)
    .join('');

  document.getElementById('hero-socials').innerHTML = renderSocialBadges(getSocialEntries());

  const photo = document.getElementById('hero-photo');
  const fallback = document.getElementById('hero-photo-fallback');
  photo.src = PROFILE_CONFIG.profileImagePath;
  photo.addEventListener('error', () => {
    photo.classList.add('is-hidden');
    fallback.classList.remove('is-hidden');
  });

  // Role rotation matching Framer Motion cadence (disabled under reduced motion)
  const roleEl = document.getElementById('hero-role');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced && PROFILE_CONFIG.rotatingTitles.length > 1) {
    let idx = 0;
    window.setInterval(() => {
      idx = (idx + 1) % PROFILE_CONFIG.rotatingTitles.length;
      roleEl.classList.add('is-switching');
      window.setTimeout(() => {
        roleEl.textContent = PROFILE_CONFIG.rotatingTitles[idx];
        roleEl.classList.remove('is-switching');
      }, 220);
    }, 3000);
  }
}

function initAbout() {
  document.getElementById('about-summary').textContent = PROFILE_CONFIG.about.summary;
  document.getElementById('about-paragraphs').innerHTML = PROFILE_CONFIG.about.paragraphs
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('');
  document.getElementById('about-interests').innerHTML = PROFILE_CONFIG.primaryInterests
    .map((interest) => `<span class="accent-pill">${escapeHtml(interest)}</span>`)
    .join('');
  document.getElementById('about-highlights').innerHTML = PROFILE_CONFIG.about.highlights
    .map(
      (item) => `
      <div class="surface-card surface-card-hover highlight-card" data-reveal>
        <div class="highlight-row">
          <div class="icon-box">${ICONS[item.icon]()}</div>
          <div>
            <h3 class="highlight-title">${escapeHtml(item.title)}</h3>
            <p class="highlight-desc">${escapeHtml(item.description)}</p>
          </div>
        </div>
      </div>`
    )
    .join('');
}

function initSkills() {
  document.getElementById('skills-grid').innerHTML = PROFILE_CONFIG.skills
    .map(
      (category) => `
      <div class="surface-card surface-card-hover skill-card" data-reveal>
        <div class="skill-card-head">
          <h3 class="card-heading">${escapeHtml(category.title)}</h3>
          <span class="skill-count font-mono">${category.items.length}</span>
        </div>
        <div class="skill-items-grid">
          ${category.items
          .map(
            (skill) => `
              <div class="skill-item">
                <div class="skill-icon-box">${renderTechIcon(skill.iconKey)}</div>
                <div class="skill-item-text">
                  <p class="skill-name">${escapeHtml(skill.name)}</p>
                  ${skill.label ? `<p class="skill-label">${escapeHtml(skill.label)}</p>` : ''}
                </div>
              </div>`
          )
          .join('')}
        </div>
      </div>`
    )
    .join('');
}

function initProjects() {
  const tagsMap = new Map();
  PORTFOLIO_PROJECTS.forEach((proj) => {
    proj.tags.forEach((raw) => {
      const clean = raw.trim();
      if (clean && !tagsMap.has(clean.toLowerCase())) {
        tagsMap.set(clean.toLowerCase(), clean);
      }
    });
  });

  const filters = ['All Projects', ...tagsMap.values()];
  let activeFilter = 'All Projects';
  let searchQuery = '';

  const tabsEl = document.getElementById('project-filter-tabs');
  const gridEl = document.getElementById('projects-grid');
  const emptyEl = document.getElementById('projects-empty');
  const emptyDescEl = document.getElementById('projects-empty-desc');
  const resetBtn = document.getElementById('projects-reset-btn');
  const searchInput = document.getElementById('project-search');
  const clearBtn = document.getElementById('project-search-clear');

  function renderTabs() {
    tabsEl.innerHTML = filters
      .map((label) => {
        const isActive = label.toLowerCase() === activeFilter.toLowerCase();
        return `<button type="button" role="tab" aria-selected="${isActive}" data-filter="${escapeHtml(label)}" class="filter-tab${isActive ? ' is-active' : ''}">${escapeHtml(label)}</button>`;
      })
      .join('');
  }

  function renderGrid() {
    const query = searchQuery.trim().toLowerCase();
    const visible = PORTFOLIO_PROJECTS.filter((project) => {
      const matchesTag =
        activeFilter === 'All Projects' ||
        project.tags.some((t) => t.trim().toLowerCase() === activeFilter.toLowerCase());
      if (!matchesTag) return false;
      if (!query) return true;
      const haystack = [project.title, project.description, ...project.tags, ...project.technologies]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });

    clearBtn.classList.toggle('is-hidden', searchQuery.length === 0);

    if (visible.length === 0) {
      gridEl.classList.add('is-hidden');
      emptyEl.classList.remove('is-hidden');
      const queryNote = searchQuery ? ` and search "${searchQuery}"` : '';
      emptyDescEl.textContent = `No projects match the current filter (${activeFilter})${queryNote}.`;
      resetBtn.classList.toggle('is-hidden', activeFilter === 'All Projects' && !searchQuery);
      return;
    }

    emptyEl.classList.add('is-hidden');
    gridEl.classList.remove('is-hidden');
    gridEl.innerHTML = visible
      .map((project) => {
        const primaryTag = project.tags[0] || 'Project';
        const hasCardBadges = project.tags.length > 0 || project.featured;
        return `
        <article class="surface-card surface-card-hover project-card" data-reveal>
          <div class="project-banner">
            ${project.thumbnail_url
            ? `<img src="${escapeHtml(project.thumbnail_url)}" alt="${escapeHtml(project.title)} thumbnail" loading="lazy" class="project-banner-img" />`
            : `<div class="project-banner-fallback">
                    <div class="banner-badges">
                      <span class="tag-badge font-mono">${escapeHtml(primaryTag)}</span>
                      ${project.featured ? '<span class="featured-badge">Featured</span>' : ''}
                    </div>
                    <div>
                      <p class="banner-preview-label font-mono">Project Preview</p>
                      <p class="banner-preview-title">${escapeHtml(project.title)}</p>
                    </div>
                  </div>`
          }
          </div>
          <div class="card-body">
            ${hasCardBadges
            ? `<div class="card-badges-row">
                    ${project.tags.slice(0, 3).map((tag) => `<span class="tag-badge tag-badge-xs font-mono">${escapeHtml(tag)}</span>`).join('')}
                    ${project.featured ? '<span class="featured-badge featured-badge-alt">Featured</span>' : ''}
                  </div>`
            : ''
          }
            <h3 class="card-title">${escapeHtml(project.title)}</h3>
            <p class="card-desc">${escapeHtml(project.description)}</p>
            ${project.technologies.length > 0
            ? `<div class="tech-chips">${project.technologies.slice(0, 5).map((tech) => `<span class="tech-chip font-mono">${escapeHtml(tech)}</span>`).join('')}</div>`
            : ''
          }
            <div class="card-footer-actions">
              <div class="card-icon-links">
                ${project.github_url
            ? `<a href="${escapeHtml(project.github_url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(project.title)} GitHub repository" class="square-icon-link">${ICONS.githubBrand('w-4')}</a>`
            : ''
          }
                ${project.live_url
            ? `<a href="${escapeHtml(project.live_url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(project.title)} live demo" class="square-icon-link">${ICONS.externalLink('w-4')}</a>`
            : ''
          }
              </div>
              <button type="button" data-project-id="${escapeHtml(project.id)}" class="details-btn">
                <span>View Details</span>${ICONS.arrowUpRight()}
              </button>
            </div>
          </div>
        </article>`;
      })
      .join('');

    observeReveals(gridEl);
  }

  tabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-filter]');
    if (!btn) return;
    activeFilter = btn.getAttribute('data-filter');
    renderTabs();
    renderGrid();
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderGrid();
  });

  clearBtn.addEventListener('click', () => {
    searchQuery = '';
    searchInput.value = '';
    renderGrid();
    searchInput.focus();
  });

  resetBtn.addEventListener('click', () => {
    activeFilter = 'All Projects';
    searchQuery = '';
    searchInput.value = '';
    renderTabs();
    renderGrid();
  });

  gridEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-project-id]');
    if (!btn) return;
    const project = PORTFOLIO_PROJECTS.find((p) => p.id === btn.getAttribute('data-project-id'));
    if (project) openProjectModal(project);
  });

  renderTabs();
  renderGrid();
}

function initExperience() {
  const container = document.getElementById('experience-content');
  if (PROFILE_CONFIG.experience.length === 0) {
    container.innerHTML = `
      <div class="surface-card experience-empty" data-reveal>
        <div class="experience-empty-row">
          <div class="experience-empty-left">
            <div class="icon-box icon-box-lg">${ICONS.sparkles()}</div>
            <div>
              <h3 class="card-heading">Currently building skills and projects.</h3>
              <p class="experience-empty-desc">
                I am actively strengthening my foundations in Full-Stack Web Development, Python for AI/ML, and Android Development by designing, building, and deploying real-world software projects.
              </p>
            </div>
          </div>
          <a href="#projects" class="btn btn-accent">${ICONS.code()}<span>Explore Projects</span></a>
        </div>
      </div>`;
    return;
  }

  container.innerHTML = `<div class="timeline">${PROFILE_CONFIG.experience
    .map(
      (item) => `
      <div class="timeline-item" data-reveal>
        <span aria-hidden="true" class="timeline-dot"></span>
        <div class="surface-card edu-card">
          <div class="edu-head">
            <div>
              <div class="banner-badges" style="justify-content:flex-start">
                <span class="tech-chip text-accent" style="border:0;background:transparent;padding:0;display:inline-flex;align-items:center;gap:0.375rem;font-size:0.875rem;font-weight:600">${ICONS.briefcase()}${escapeHtml(item.organization)}</span>
                <span class="featured-badge featured-badge-alt">${escapeHtml(item.type)}</span>
              </div>
              <h3 class="edu-degree" style="margin-top:0.375rem">${escapeHtml(item.role)}</h3>
            </div>
            <span class="duration-badge font-mono">${escapeHtml(item.duration)}</span>
          </div>
          <p class="highlight-desc" style="margin-top:0.75rem">${escapeHtml(item.description)}</p>
        </div>
      </div>`
    )
    .join('')}</div>`;
}

function initEducation() {
  document.getElementById('education-list').innerHTML = PROFILE_CONFIG.education
    .map(
      (edu) => `
      <article class="timeline-item" data-reveal>
        <span aria-hidden="true" class="timeline-dot"></span>
        <div class="surface-card surface-card-hover edu-card">
          <div class="edu-head">
            <div class="edu-head-left">
              <div class="icon-box icon-box-lg">${ICONS.graduationCap()}</div>
              <div>
                <h3 class="edu-degree">${escapeHtml(edu.degree_name)}</h3>
                <div class="edu-meta-lines">
                  <p class="edu-meta-line edu-meta-line-strong">${ICONS.landmark()}<span>${escapeHtml(edu.university)}</span></p>
                  <p class="edu-meta-line">${ICONS.building()}<span>${escapeHtml(edu.college_name)}</span></p>
                </div>
              </div>
            </div>
            <div class="edu-badges">
              <span class="duration-badge font-mono"><span class="text-accent">${ICONS.calendar()}</span>${escapeHtml(edu.academic_duration)}</span>
              ${edu.show_cgpa && edu.cgpa
          ? `<span class="cgpa-badge font-mono">${ICONS.sparkles('w-35')}CGPA: ${escapeHtml(edu.cgpa)}</span>`
          : ''
        }
            </div>
          </div>
          ${edu.current_semester || edu.expected_graduation
          ? `<div class="edu-subgrid">
                  ${edu.current_semester
            ? `<div class="edu-stat-box"><p class="edu-stat-label">Current Semester</p><p class="edu-stat-value">${escapeHtml(edu.current_semester)}</p></div>`
            : ''
          }
                  ${edu.expected_graduation
            ? `<div class="edu-stat-box"><p class="edu-stat-label">Expected Graduation</p><p class="edu-stat-value">${escapeHtml(edu.expected_graduation)}</p></div>`
            : ''
          }
                </div>`
          : ''
        }
        </div>
      </article>`
    )
    .join('');
}

function initCertifications() {
  document.getElementById('certs-grid').innerHTML = PORTFOLIO_CERTIFICATIONS.map((cert) => {
    const parsed = cert.issue_date ? new Date(cert.issue_date) : null;
    const formattedDate =
      parsed && !Number.isNaN(parsed.getTime())
        ? parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        : cert.issue_date;

    return `
      <article class="surface-card surface-card-hover project-card" data-reveal>
        <div class="card-body">
          <div class="cert-head">
            <span class="tag-badge tag-badge-xs font-mono">${escapeHtml(cert.issuer)}</span>
            ${formattedDate
        ? `<span class="cert-date">${ICONS.calendar()}${escapeHtml(formattedDate)}</span>`
        : ''
      }
          </div>
          <h3 class="cert-title">${escapeHtml(cert.title)}</h3>
          ${cert.description
        ? `<p class="card-desc" style="-webkit-line-clamp:unset;margin-top:0.5rem">${escapeHtml(cert.description)}</p>`
        : ''
      }
          <div class="cert-footer">
            ${cert.credential_url
        ? `<a href="${escapeHtml(cert.credential_url)}" target="_blank" rel="noopener noreferrer" class="verify-link"><span>Verify Credential</span>${ICONS.externalLink('w-35')}</a>`
        : ''
      }
          </div>
        </div>
      </article>`;
  }).join('');
}

function initContact() {
  const emailLink = document.getElementById('contact-email-link');
  const emailText = document.getElementById('contact-email-text');
  emailLink.href = `mailto:${PROFILE_CONFIG.email}`;
  emailText.textContent = PROFILE_CONFIG.email;

  const channelEntries = getSocialEntries().filter((e) => e.label !== 'Email');
  document.getElementById('contact-channels').innerHTML = channelEntries
    .map(
      (item) => `
      <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="channel-card">
        <span class="social-badge">${item.iconHtml}</span>
        <div class="channel-meta">
          <p class="channel-name">${escapeHtml(item.label)}</p>
          <p class="channel-url">${escapeHtml(formatSocialDisplayUrl(item.url))}</p>
        </div>
      </a>`
    )
    .join('');

  const copyBtn = document.getElementById('copy-email-btn');
  copyBtn.innerHTML = ICONS.copy();
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PROFILE_CONFIG.email);
      copyBtn.innerHTML = ICONS.check();
      window.setTimeout(() => {
        copyBtn.innerHTML = ICONS.copy();
      }, 2000);
    } catch {
      // Fallback: mailto link remains available
    }
  });

  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit-btn');
  const submitLabel = document.getElementById('contact-submit-label');
  const msgInput = document.getElementById('contact-message');
  const countEl = document.getElementById('contact-msg-count');
  const statusEl = document.getElementById('contact-status');
  const fields = ['fullName', 'email', 'subject', 'message'];
  let isSubmitting = false;

  msgInput.addEventListener('input', () => {
    countEl.textContent = `${msgInput.value.length} / 3000`;
  });

  fields.forEach((field) => {
    const input = document.getElementById(`contact-${field}`);
    const errEl = document.getElementById(`error-${field}`);
    input.addEventListener('input', () => {
      input.setAttribute('aria-invalid', 'false');
      errEl.textContent = '';
      errEl.classList.add('is-hidden');
      if (statusEl.dataset.kind === 'error') {
        statusEl.className = 'status-box is-hidden';
        statusEl.innerHTML = '';
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const values = {
      fullName: document.getElementById('contact-fullName').value,
      email: document.getElementById('contact-email').value,
      subject: document.getElementById('contact-subject').value,
      message: msgInput.value,
      honeypot: document.getElementById('website-field').value,
    };

    statusEl.className = 'status-box is-hidden';
    statusEl.innerHTML = '';

    const errors = validateContactForm(values);
    if (Object.keys(errors).length > 0) {
      fields.forEach((field) => {
        const input = document.getElementById(`contact-${field}`);
        const errEl = document.getElementById(`error-${field}`);
        if (errors[field]) {
          input.setAttribute('aria-invalid', 'true');
          errEl.textContent = errors[field];
          errEl.classList.remove('is-hidden');
        }
      });
      return;
    }

    if (values.honeypot && values.honeypot.trim().length > 0) {
      statusEl.dataset.kind = 'success';
      statusEl.className = 'status-box status-success';
      statusEl.innerHTML = `${ICONS.checkCircle()}<div><p>Thank you for your message.</p></div>`;
      form.reset();
      countEl.textContent = '0 / 3000';
      return;
    }

    const mailtoUrl = buildContactMailtoUrl(PROFILE_CONFIG.email, values);

    if (window.location.protocol === 'file:' || !PROFILE_CONFIG.web3FormsAccessKey) {
      window.location.href = mailtoUrl;
      statusEl.dataset.kind = 'success';
      statusEl.className = 'status-box status-success';
      statusEl.innerHTML = `
        ${ICONS.checkCircle()}
        <div>
          <p>Your email app has been opened to send this message (direct inbox delivery works when opened over http:// or https://).</p>
          <a href="${escapeHtml(mailtoUrl)}" class="mailto-again">${ICONS.mail('w-35')}<span>Open Email Draft Again</span></a>
        </div>`;
      form.reset();
      countEl.textContent = '0 / 3000';
      return;
    }

    isSubmitting = true;
    submitBtn.disabled = true;
    submitLabel.textContent = 'Sending...';

    try {
      const cleanName = sanitizeInput(values.fullName);
      const cleanEmail = sanitizeInput(values.email).toLowerCase();
      const cleanSubject = sanitizeInput(values.subject);
      const cleanMessage = sanitizeInput(values.message);

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: PROFILE_CONFIG.web3FormsAccessKey,
          from_name: cleanName,
          name: cleanName,
          email: cleanEmail,
          replyto: cleanEmail,
          subject: `Portfolio Inquiry: ${cleanSubject}`,
          message: cleanMessage,
          botcheck: false,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success !== true) {
        throw new Error(data.message || 'Unable to send message right now.');
      }

      statusEl.dataset.kind = 'success';
      statusEl.className = 'status-box status-success';
      statusEl.innerHTML = `${ICONS.checkCircle()}<div><p>Thank you! Your message has been sent directly to Anubhav&apos;s email.</p></div>`;
      form.reset();
      countEl.textContent = '0 / 3000';
    } catch (err) {
      statusEl.dataset.kind = 'error';
      statusEl.className = 'status-box status-error';
      const detail = err instanceof Error ? err.message : 'Unable to send message right now.';
      statusEl.innerHTML = `
        ${ICONS.alertTriangle()}
        <div>
          <p>${escapeHtml(detail)}</p>
          <a href="${escapeHtml(mailtoUrl)}" class="mailto-again">${ICONS.mail('w-35')}<span>Send via Email App Instead</span></a>
        </div>`;
    } finally {
      isSubmitting = false;
      submitBtn.disabled = false;
      submitLabel.textContent = 'Send Message';
    }
  });
}

function initFooter() {
  document.getElementById('footer-copy').innerHTML = `&copy; ${new Date().getFullYear()} ${escapeHtml(PROFILE_CONFIG.name)}. Built with \u2764\uFE0F`;
  const order = ['Instagram', 'LinkedIn', 'X', 'GitHub', 'Email'];
  const entries = getSocialEntries().sort(
    (a, b) => order.indexOf(a.label) - order.indexOf(b.label)
  );
  document.getElementById('footer-socials').innerHTML = renderSocialBadges(entries);
}

/* Modals (Project Details & Resume Notice) */
const modalState = { closeActive: null };

function openProjectModal(project) {
  const modal = document.getElementById('project-modal');
  const body = document.getElementById('project-modal-body');

  body.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;padding-right:3rem">
      ${project.tags.map((tag) => `<span class="tag-badge tag-badge-xs font-mono">${ICONS.tag()}${escapeHtml(tag)}</span>`).join('')}
      ${project.featured ? '<span class="featured-badge featured-badge-alt">Featured Project</span>' : ''}
    </div>
    <h3 id="project-modal-title" class="modal-title-lg">${escapeHtml(project.title)}</h3>
    ${project.thumbnail_url
      ? `<div class="modal-preview-wrap"><img src="${escapeHtml(project.thumbnail_url)}" alt="${escapeHtml(project.title)} preview" class="modal-preview-img" /></div>`
      : ''
    }
    <div class="modal-actions">
      ${project.live_url
      ? `<a href="${escapeHtml(project.live_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-accent">${ICONS.externalLink('w-4')}<span>Live Demo</span></a>`
      : ''
    }
      ${project.github_url
      ? `<a href="${escapeHtml(project.github_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">${ICONS.githubBrand('w-4')}<span>Source Repository</span></a>`
      : ''
    }
    </div>
    <div class="modal-sections">
      <div>
        <h4 class="modal-subheading">${ICONS.layers()}<span>Project Overview</span></h4>
        <p class="modal-copy">${escapeHtml(project.long_description || project.description)}</p>
      </div>
      ${project.problem_statement
      ? `<div class="modal-box"><h4 class="modal-box-title">Problem Statement</h4><p class="modal-box-copy">${escapeHtml(project.problem_statement)}</p></div>`
      : ''
    }
      ${project.solution
      ? `<div class="modal-box"><h4 class="modal-box-title">Solution</h4><p class="modal-box-copy">${escapeHtml(project.solution)}</p></div>`
      : ''
    }
      ${project.technologies.length > 0
      ? `<div>
              <h4 class="modal-subheading">${ICONS.code()}<span>Technologies Used</span></h4>
              <div class="tech-chips" style="margin-top:0.75rem">
                ${project.technologies.map((tech) => `<span class="tech-chip font-mono" style="padding:0.25rem 0.75rem;color:var(--text-primary)">${escapeHtml(tech)}</span>`).join('')}
              </div>
            </div>`
      : ''
    }
    </div>`;

  const close = () => {
    modal.classList.add('is-hidden');
    document.body.style.overflow = '';
    modalState.closeActive = null;
  };
  modalState.closeActive = close;
  document.body.style.overflow = 'hidden';
  modal.classList.remove('is-hidden');
}

function openResumeModal() {
  const modal = document.getElementById('resume-modal');
  const close = () => {
    modal.classList.add('is-hidden');
    document.body.style.overflow = '';
    modalState.closeActive = null;
  };
  modalState.closeActive = close;
  document.body.style.overflow = 'hidden';
  modal.classList.remove('is-hidden');
}

function initModalsAndResume() {
  document.getElementById('project-modal').addEventListener('click', (e) => {
    if (e.target.id === 'project-modal' && modalState.closeActive) modalState.closeActive();
  });
  document.getElementById('project-modal-close').addEventListener('click', () => {
    if (modalState.closeActive) modalState.closeActive();
  });

  const resumeModal = document.getElementById('resume-modal');
  resumeModal.addEventListener('click', (e) => {
    if (e.target.id === 'resume-modal' && modalState.closeActive) modalState.closeActive();
  });
  resumeModal.querySelectorAll('[data-close-resume]').forEach((el) => {
    el.addEventListener('click', () => {
      if (modalState.closeActive) modalState.closeActive();
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalState.closeActive) {
      modalState.closeActive();
    }
  });

  const resumeBtns = [document.getElementById('hero-resume-btn')];

  function handleDownloadResume() {
    const localPath = PROFILE_CONFIG.resumeLocalPath.trim();
    if (!localPath) {
      openResumeModal();
      return;
    }

    // Open synchronously in the click gesture so popups aren't blocked on HTTP or file://
    const opened = window.open(localPath, '_blank', 'noopener,noreferrer');
    if (!opened) {
      const link = document.createElement('a');
      link.href = localPath;
      link.download = localPath.split('/').pop() || 'resume.pdf';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  }

  resumeBtns.forEach((btn) => btn.addEventListener('click', handleDownloadResume));
}

/* Theme toggle & navigation */
function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  const syncIcon = () => {
    const isDark = document.documentElement.classList.contains('dark');
    btn.innerHTML = isDark ? ICONS.sun() : ICONS.moon();
    const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  };
  btn.addEventListener('click', () => {
    const isDark = document.documentElement.classList.contains('dark');
    const next = isDark ? 'light' : 'dark';
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(next);
    try {
      localStorage.setItem('portfolio-theme', next);
    } catch {
      // ignore storage errors
    }
    syncIcon();
  });
  syncIcon();
}

function initNavigation() {
  const desktopNav = document.getElementById('nav-links');
  const mobileNav = document.getElementById('mobile-nav-links');
  const mobileMenu = document.getElementById('mobile-navigation-menu');
  const menuBtn = document.getElementById('mobile-menu-btn');
  let menuOpen = false;

  desktopNav.innerHTML = NAV_ITEMS.map(
    (item) => `<a href="#${item.id}" data-nav="${item.id}" class="nav-link">${item.label}</a>`
  ).join('');

  mobileNav.innerHTML = NAV_ITEMS.map(
    (item) => `<a href="#${item.id}" data-nav="${item.id}" class="mobile-nav-link">${item.label}</a>`
  ).join('');

  const syncMenu = () => {
    mobileMenu.classList.toggle('is-hidden', !menuOpen);
    menuBtn.setAttribute('aria-expanded', String(menuOpen));
    menuBtn.setAttribute('aria-label', menuOpen ? 'Close navigation menu' : 'Open navigation menu');
    menuBtn.innerHTML = menuOpen ? ICONS.close('w-5') : ICONS.menu();
  };
  menuBtn.addEventListener('click', () => {
    menuOpen = !menuOpen;
    syncMenu();
  });
  syncMenu();

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      menuOpen = false;
      syncMenu();
      target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Track active section while scrolling
  const trackedIds = [...NAV_ITEMS.map((item) => item.id), 'contact'];
  const sectionElements = trackedIds.map((id) => document.getElementById(id)).filter(Boolean);
  const updateActive = () => {
    let activeId = 'home';
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60) {
      activeId = 'contact';
    } else {
      const scrollPos = window.scrollY + 140;
      for (let i = sectionElements.length - 1; i >= 0; i--) {
        if (sectionElements[i].offsetTop <= scrollPos) {
          activeId = sectionElements[i].id;
          break;
        }
      }
    }
    document.querySelectorAll('[data-nav]').forEach((link) => {
      const isActive = link.getAttribute('data-nav') === activeId;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };
  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
}

let revealObserver = null;
function observeReveals(root = document) {
  const targets = root.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
  }
  targets.forEach((el) => revealObserver.observe(el));
}

function hydrateStaticIcons() {
  document.getElementById('nav-hire-icon').innerHTML = ICONS.arrowRight();
  document.getElementById('mobile-hire-icon').innerHTML = ICONS.arrowRight();
  document.getElementById('hero-projects-icon').innerHTML = ICONS.chevronDown();
  document.getElementById('hero-resume-icon').innerHTML = ICONS.download('text-accent');
  document.getElementById('projects-empty-icon').innerHTML = ICONS.folderGit();
  document.getElementById('projects-search-clear-icon').innerHTML = ICONS.close('w-35');
  document.getElementById('contact-submit-icon').innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="w-4"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>';
  document.getElementById('project-modal-close').innerHTML = ICONS.close('w-4');
  document.getElementById('resume-modal-close').innerHTML = ICONS.close('w-5');
  document.getElementById('resume-modal-icon').innerHTML = ICONS.fileText('w-5');
}

document.addEventListener('DOMContentLoaded', () => {
  hydrateStaticIcons();
  initHero();
  initAbout();
  initSkills();
  initProjects();
  initExperience();
  initEducation();
  initCertifications();
  initContact();
  initFooter();
  initThemeToggle();
  initNavigation();
  initModalsAndResume();
  observeReveals();
});
