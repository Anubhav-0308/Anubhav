import { AlertTriangle, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import {
  adminFetchAllCertifications,
  adminFetchAllEducation,
  adminFetchAllMessages,
  adminFetchAllProjects,
  adminFetchAllSkills,
} from '../../services/adminService';
import { fetchPublicStats } from '../../services/portfolioService';
import type {
  Certification,
  ContactMessageRecord,
  EducationRecord,
  Project,
  SkillRecord,
} from '../../types/portfolio';
import { AdminCertificatesManager } from './AdminCertificatesManager';
import { AdminDashboard } from './AdminDashboard';
import { AdminEducationManager } from './AdminEducationManager';
import { AdminLayout, type AdminSection } from './AdminLayout';
import { AdminLogin } from './AdminLogin';
import { AdminMessagesManager } from './AdminMessagesManager';
import { AdminProfileManager } from './AdminProfileManager';
import { AdminProjectsManager } from './AdminProjectsManager';
import { AdminSkillsManager } from './AdminSkillsManager';

const ADMIN_SECTION_STORAGE_KEY = 'portfolio_admin_active_section';
const VALID_ADMIN_SECTIONS = new Set<AdminSection>([
  'dashboard',
  'profile',
  'projects',
  'certificates',
  'skills',
  'education',
  'messages',
]);

function getInitialSection(): AdminSection {
  try {
    const saved = sessionStorage.getItem(ADMIN_SECTION_STORAGE_KEY) as AdminSection | null;
    if (saved && VALID_ADMIN_SECTIONS.has(saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'dashboard';
}

export function AdminPage() {
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const [activeSection, setActiveSectionState] = useState<AdminSection>(getInitialSection);

  const [projects, setProjects] = useState<Project[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [education, setEducation] = useState<EducationRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [totalPageViews, setTotalPageViews] = useState<number | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  const loadedUserIdRef = useRef<string | null>(null);
  const userId = user?.id ?? null;

  const setActiveSection = useCallback((section: AdminSection) => {
    setActiveSectionState(section);
    try {
      sessionStorage.setItem(ADMIN_SECTION_STORAGE_KEY, section);
    } catch {
      // ignore storage errors
    }
  }, []);

  const loadAllAdminData = useCallback(async () => {
    setDataError(null);
    setMessagesError(null);
    try {
      const [projData, certData, skillData, eduData, msgResult, statsData] = await Promise.all([
        adminFetchAllProjects(),
        adminFetchAllCertifications(),
        adminFetchAllSkills(),
        adminFetchAllEducation(),
        adminFetchAllMessages()
          .then((rows) => ({ rows, error: null as string | null }))
          .catch((err: unknown) => ({
            rows: [] as ContactMessageRecord[],
            error:
              err instanceof Error
                ? err.message
                : 'Unable to load contact messages. Apply migration 004_admin_contact_messages_rls.sql.',
          })),
        fetchPublicStats(),
      ]);
      setProjects(projData);
      setCertifications(certData);
      setSkills(skillData);
      setEducation(eduData);
      setMessages(msgResult.rows);
      setMessagesError(msgResult.error);
      setTotalPageViews(statsData ? statsData.total_page_views : null);
    } catch (err) {
      setDataError(
        err instanceof Error
          ? err.message
          : 'Failed to load admin records. Ensure SQL migration 003 has been applied.'
      );
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin || !userId) {
      loadedUserIdRef.current = null;
      return;
    }

    // Load full dataset once per admin login session; subsequent updates use
    // background refreshes so open forms and unsaved input never unmount.
    if (loadedUserIdRef.current === userId) {
      return;
    }

    loadedUserIdRef.current = userId;
    setDataLoading(true);
    void loadAllAdminData();
  }, [isAdmin, userId, loadAllAdminData]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-primary text-text-primary">
        <div className="flex items-center gap-3 text-sm text-text-secondary">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
          <span>Checking administrator session...</span>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <AdminLogin />;
  }

  return (
    <AdminLayout
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      userEmail={user.email ?? 'Administrator'}
      onLogout={signOut}
      messagesCount={messages.length}
    >
      {dataError && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-900 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{dataError}</span>
        </div>
      )}

      {dataLoading ? (
        <div className="flex items-center justify-center py-20 text-sm text-text-secondary">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-accent" />
          <span>Loading Supabase admin data...</span>
        </div>
      ) : (
        <>
          <div className={activeSection === 'dashboard' ? 'block' : 'hidden'}>
            <AdminDashboard
              projects={projects}
              certifications={certifications}
              skills={skills}
              education={education}
              messages={messages}
              totalPageViews={totalPageViews}
              messagesError={messagesError}
              onNavigate={setActiveSection}
              onRefresh={loadAllAdminData}
            />
          </div>

          <div className={activeSection === 'profile' ? 'block' : 'hidden'}>
            <AdminProfileManager />
          </div>

          <div className={activeSection === 'projects' ? 'block' : 'hidden'}>
            <AdminProjectsManager projects={projects} onRefresh={loadAllAdminData} />
          </div>

          <div className={activeSection === 'certificates' ? 'block' : 'hidden'}>
            <AdminCertificatesManager
              certifications={certifications}
              onRefresh={loadAllAdminData}
            />
          </div>

          <div className={activeSection === 'skills' ? 'block' : 'hidden'}>
            <AdminSkillsManager skills={skills} onRefresh={loadAllAdminData} />
          </div>

          <div className={activeSection === 'education' ? 'block' : 'hidden'}>
            <AdminEducationManager education={education} onRefresh={loadAllAdminData} />
          </div>

          <div className={activeSection === 'messages' ? 'block' : 'hidden'}>
            <AdminMessagesManager
              messages={messages}
              loadError={messagesError}
              onRefresh={loadAllAdminData}
            />
          </div>
        </>
      )}
    </AdminLayout>
  );
}
