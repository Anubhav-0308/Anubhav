import { MotionConfig } from 'framer-motion';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { About } from './components/About/About';
import { Certifications } from './components/Certifications/Certifications';
import { ResumeModal } from './components/common/ResumeModal';
import { Contact } from './components/Contact/Contact';
import { Education } from './components/Education/Education';
import { Experience } from './components/Experience/Experience';
import { Footer } from './components/Footer/Footer';
import { Hero } from './components/Hero/Hero';
import { Navbar } from './components/Navbar/Navbar';
import { Projects } from './components/Projects/Projects';
import { Skills } from './components/Skills/Skills';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAnalytics } from './hooks/useAnalytics';
import {
  checkResumeAvailability,
  fetchCertifications,
  fetchEducation,
  fetchProjects,
  fetchSkills,
  type DataSourceStatus,
} from './services/portfolioService';
import type {
  Certification,
  EducationRecord,
  Project,
  SkillRecord,
} from './types/portfolio';

const AdminPage = lazy(() =>
  import('./components/Admin/AdminPage').then((m) => ({ default: m.AdminPage }))
);

function PortfolioContent() {
  const { trackEvent } = useAnalytics();

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsSource, setProjectsSource] = useState<DataSourceStatus>('supabase');
  const [projectsError, setProjectsError] = useState<string | null>(null);

  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [certsLoading, setCertsLoading] = useState(true);
  const [certsSource, setCertsSource] = useState<DataSourceStatus>('supabase');

  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [skillsLoading, setSkillsLoading] = useState(true);

  const [education, setEducation] = useState<EducationRecord[]>([]);
  const [eduLoading, setEduLoading] = useState(true);
  const [eduSource, setEduSource] = useState<DataSourceStatus>('supabase');

  const [isCheckingResume, setIsCheckingResume] = useState(false);
  const [resumeFallbackOpen, setResumeFallbackOpen] = useState(false);

  const loadPortfolioData = useCallback(async () => {
    const [projRes, certRes, skillRes, eduRes] = await Promise.all([
      fetchProjects(),
      fetchCertifications(),
      fetchSkills(),
      fetchEducation(),
    ]);

    setProjects(projRes.projects);
    setProjectsSource(projRes.source);
    setProjectsError(projRes.error);
    setProjectsLoading(false);

    setCertifications(certRes.certifications);
    setCertsSource(certRes.source);
    setCertsLoading(false);

    setSkills(skillRes.skills);
    setSkillsLoading(false);

    setEducation(eduRes.education);
    setEduSource(eduRes.source);
    setEduLoading(false);
  }, []);

  useEffect(() => {
    void loadPortfolioData();

    // Automatically re-sync when returning to the tab after Admin edits
    const handleFocus = () => {
      void loadPortfolioData();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loadPortfolioData]);

  const uniqueSkillsCount = useMemo(() => {
    const unique = new Set<string>();
    skills.forEach((s) => unique.add(s.name.toLowerCase()));
    return unique.size;
  }, [skills]);

  const handleDownloadResume = async () => {
    if (isCheckingResume) return;
    setIsCheckingResume(true);
    try {
      const { available, url } = await checkResumeAvailability();
      if (available && url) {
        trackEvent('resume_download', '#resume');
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        setResumeFallbackOpen(true);
      }
    } finally {
      setIsCheckingResume(false);
    }
  };

  const handleViewProjectDetails = (project: Project) => {
    trackEvent('project_view', `/projects/${project.slug}`);
  };

  const handleContactSuccess = () => {
    trackEvent('contact_submit', '#contact');
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <Navbar
        onDownloadResume={handleDownloadResume}
        isCheckingResume={isCheckingResume}
      />

      <main>
        <Hero
          projectsCount={projects.length}
          skillsCount={uniqueSkillsCount}
          certificationsCount={certifications.length}
          onDownloadResume={handleDownloadResume}
          isCheckingResume={isCheckingResume}
        />
        <About />
        <Skills skills={skills} loading={skillsLoading} />
        <Projects
          projects={projects}
          loading={projectsLoading}
          source={projectsSource}
          error={projectsError}
          onViewProjectDetails={handleViewProjectDetails}
        />
        <Experience />
        <Education education={education} loading={eduLoading} source={eduSource} />
        <Certifications
          certifications={certifications}
          loading={certsLoading}
          source={certsSource}
        />
        <Contact onContactSuccess={handleContactSuccess} />
      </main>

      <Footer />

      <ResumeModal
        isOpen={resumeFallbackOpen}
        onClose={() => setResumeFallbackOpen(false)}
      />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<PortfolioContent />} />
              <Route
                path="/admin"
                element={
                  <Suspense
                    fallback={
                      <div className="flex min-h-screen items-center justify-center bg-bg-primary text-sm text-text-secondary">
                        Loading admin panel...
                      </div>
                    }
                  >
                    <AdminPage />
                  </Suspense>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </MotionConfig>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
