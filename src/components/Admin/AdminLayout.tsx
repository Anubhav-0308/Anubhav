import {
  Award,
  Code2,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useProfileConfig } from '../../hooks/useProfileConfig';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle';

export type AdminSection =
  | 'dashboard'
  | 'profile'
  | 'projects'
  | 'certificates'
  | 'skills'
  | 'education'
  | 'messages';

interface AdminLayoutProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  userEmail: string;
  onLogout: () => void;
  messagesCount?: number;
  children: ReactNode;
}

const SIDEBAR_ITEMS: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile', icon: UserCircle },
  { id: 'projects', label: 'Manage Projects', icon: FolderGit2 },
  { id: 'certificates', label: 'Manage Certificates', icon: Award },
  { id: 'skills', label: 'Manage Skills', icon: Code2 },
  { id: 'education', label: 'Manage Education', icon: GraduationCap },
  { id: 'messages', label: 'Contact Messages', icon: Inbox },
];

export function AdminLayout({
  activeSection,
  onSelectSection,
  userEmail,
  onLogout,
  messagesCount,
  children,
}: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const profile = useProfileConfig();

  const handleSelect = (id: AdminSection) => {
    onSelectSection(id);
    setSidebarOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 py-2">
          <div>
            <p className="text-base font-bold tracking-tight text-text-primary">
              {profile.brandName} <span className="text-accent">Admin</span>
            </p>
            <p className="mt-0.5 max-w-[190px] truncate text-xs text-text-secondary">
              {userEmail}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-text-secondary hover:text-text-primary lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Admin Sidebar" className="mt-6 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent-soft text-accent'
                    : 'text-text-secondary hover:bg-bg-card hover:text-text-primary'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 text-left">{item.label}</span>
                {item.id === 'messages' && typeof messagesCount === 'number' && messagesCount > 0 && (
                  <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-accent">
                    {messagesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-border-subtle pt-4">
        <Link
          to="/"
          className="flex w-full items-center justify-between rounded-xl border border-border-subtle bg-bg-card px-3.5 py-2.5 text-xs font-semibold text-text-primary transition-colors hover:border-accent"
        >
          <span>View Live Portfolio</span>
          <ExternalLink className="h-3.5 w-3.5 text-accent" />
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-400 transition-colors hover:bg-rose-500/10"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bg-primary text-text-primary">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border-subtle bg-bg-secondary lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Navigation"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-border-subtle bg-bg-secondary">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border-subtle bg-bg-primary/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-bg-secondary text-text-primary lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base font-bold tracking-tight text-text-primary sm:text-lg">
              {SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label ?? 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
