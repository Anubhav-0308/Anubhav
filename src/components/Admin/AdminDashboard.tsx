import {
  ArrowRight,
  Award,
  BarChart3,
  Code2,
  Eye,
  EyeOff,
  FolderGit2,
  GraduationCap,
  Inbox,
  Mail,
  RefreshCw,
} from 'lucide-react';
import { useState } from 'react';
import type {
  Certification,
  ContactMessageRecord,
  EducationRecord,
  Project,
  SkillRecord,
} from '../../types/portfolio';
import type { AdminSection } from './AdminLayout';

interface AdminDashboardProps {
  projects: Project[];
  certifications: Certification[];
  skills: SkillRecord[];
  education: EducationRecord[];
  messages: ContactMessageRecord[];
  totalPageViews: number | null;
  messagesError?: string | null;
  onNavigate: (section: AdminSection) => void;
  onRefresh?: () => Promise<void>;
}

export function AdminDashboard({
  projects,
  certifications,
  skills,
  education,
  messages,
  totalPageViews,
  messagesError,
  onNavigate,
  onRefresh,
}: AdminDashboardProps) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };
  const publishedProjects = projects.filter((p) => p.published).length;
  const publishedCerts = certifications.filter((c) => c.published).length;
  const publishedSkills = skills.filter((s) => s.published).length;
  const publishedEdu = education.filter((e) => e.published).length;
  const emailedMessagesCount = messages.filter((m) => m.email_sent).length;

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const recentCerts = [...certifications]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const recentMessages = [...messages]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const statCards = [
    {
      label: 'Total Projects',
      value: projects.length,
      sub: `${publishedProjects} published`,
      icon: FolderGit2,
      target: 'projects' as AdminSection,
    },
    {
      label: 'Total Certificates',
      value: certifications.length,
      sub: `${publishedCerts} published`,
      icon: Award,
      target: 'certificates' as AdminSection,
    },
    {
      label: 'Total Skills',
      value: skills.length,
      sub: `${publishedSkills} visible`,
      icon: Code2,
      target: 'skills' as AdminSection,
    },
    {
      label: 'Education Records',
      value: education.length,
      sub: `${publishedEdu} published`,
      icon: GraduationCap,
      target: 'education' as AdminSection,
    },
    {
      label: 'Contact Messages',
      value: messagesError ? '—' : messages.length,
      sub: messagesError ? 'Migration 004 needed' : `${emailedMessagesCount} emailed alerts`,
      icon: Inbox,
      target: 'messages' as AdminSection,
    },
  ];

  return (
    <div className="space-y-8">
      {onRefresh && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-text-secondary">
            Overview of all portfolio records and contact inquiries from Supabase.
          </p>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-secondary px-3.5 py-2 text-xs font-semibold text-text-primary transition-colors hover:border-accent disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh Data'}</span>
          </button>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="surface-card surface-card-hover flex items-start justify-between rounded-2xl p-6 text-left"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-bold text-text-primary">{card.value}</p>
                <p className="mt-1 text-xs text-accent">{card.sub}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Icon className="h-5 w-5" />
              </div>
            </button>
          );
        })}

        <div className="surface-card flex items-start justify-between rounded-2xl p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Total Page Views
            </p>
            <p className="mt-2 text-3xl font-bold text-text-primary">
              {totalPageViews !== null ? totalPageViews.toLocaleString() : '—'}
            </p>
            <p className="mt-1 text-xs text-text-secondary">From visitor analytics</p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <BarChart3 className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Recently Added & Database Activity Lists */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Contact Messages */}
        <div className="surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-text-primary">Recent Contact Messages</h2>
            <button
              type="button"
              onClick={() => onNavigate('messages')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover"
            >
              <span>View Inbox</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {messagesError ? (
            <p className="mt-4 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
              Contact messages cannot be read yet ({messagesError}). Run{' '}
              <code className="font-mono">supabase/migrations/004_admin_contact_messages_rls.sql</code>{' '}
              in Supabase SQL Editor.
            </p>
          ) : recentMessages.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              No contact messages yet. Inquiries submitted via the Contact form will appear here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border-subtle">
              {recentMessages.map((msg) => (
                <li key={msg.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text-primary">
                      {msg.subject}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-text-secondary">
                      <Mail className="h-3 w-3 shrink-0 text-accent" />
                      <span>
                        {msg.full_name} ({msg.email})
                      </span>
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                      msg.email_sent
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-bg-secondary text-text-secondary'
                    }`}
                  >
                    {msg.email_sent ? 'Emailed' : 'Saved'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Academic Foundation Summary */}
        <div className="surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-text-primary">Academic Foundation</h2>
            <button
              type="button"
              onClick={() => onNavigate('education')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover"
            >
              <span>Manage</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {education.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              No education records in Supabase yet. Add one under Manage Education.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border-subtle">
              {education.slice(0, 5).map((edu) => (
                <li key={edu.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text-primary">
                      {edu.degree_name}
                    </p>
                    <p className="truncate text-xs text-text-secondary">
                      {edu.university} &bull; {edu.academic_duration}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                      edu.published
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-bg-secondary text-text-secondary'
                    }`}
                  >
                    {edu.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {edu.published ? 'Published' : 'Hidden'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Projects */}
        <div className="surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-text-primary">Recently Added Projects</h2>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover"
            >
              <span>Manage</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              No projects in Supabase yet. Add your first project under Manage Projects.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border-subtle">
              {recentProjects.map((proj) => (
                <li key={proj.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text-primary">
                      {proj.title}
                    </p>
                    <p className="truncate text-xs text-text-secondary">
                      {proj.tags.length > 0 ? proj.tags.join(', ') : proj.technologies.join(', ') || 'No tags'}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                      proj.published
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-bg-secondary text-text-secondary'
                    }`}
                  >
                    {proj.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {proj.published ? 'Published' : 'Draft'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Certificates */}
        <div className="surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-text-primary">Recently Added Certificates</h2>
            <button
              type="button"
              onClick={() => onNavigate('certificates')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover"
            >
              <span>Manage</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentCerts.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              No certificates added yet. Add verified credentials under Manage Certificates.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border-subtle">
              {recentCerts.map((cert) => (
                <li key={cert.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text-primary">
                      {cert.title}
                    </p>
                    <p className="truncate text-xs text-text-secondary">
                      {cert.issuer}
                      {cert.issue_date ? ` • ${cert.issue_date}` : ''}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                      cert.published
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-bg-secondary text-text-secondary'
                    }`}
                  >
                    {cert.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {cert.published ? 'Published' : 'Hidden'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
