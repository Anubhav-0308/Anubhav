import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: false,
  supabase: null,
  getStoragePublicUrl: () => null,
  extractStoragePath: () => null,
}));

import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { AdminDashboard } from '../components/Admin/AdminDashboard';
import { AdminLayout } from '../components/Admin/AdminLayout';
import { AdminMessagesManager } from '../components/Admin/AdminMessagesManager';
import { Education } from '../components/Education/Education';
import { Projects } from '../components/Projects/Projects';
import { Skills } from '../components/Skills/Skills';
import { ThemeProvider } from '../context/ThemeContext';
import { sanitizeInput, validateContactForm } from '../services/contactService';
import {
  getEffectiveProfileConfig,
  resetProfileOverrides,
  saveProfileOverrides,
} from '../services/profileStore';
import type {
  ContactMessageRecord,
  EducationRecord,
  Project,
  SkillRecord,
} from '../types/portfolio';

async function renderPortfolioAndWaitForData() {
  window.history.pushState({}, '', '/');
  render(<App />);
  await waitFor(() => {
    expect(
      screen.getAllByText(/Electrical Shop Management System/i).length
    ).toBeGreaterThan(0);
  });
}

describe('Portfolio Application', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('renders Anubhav Kanthariya hero, sections, and fallback Electrical Shop project', async () => {
    await renderPortfolioAndWaitForData();

    expect(
      screen.getByRole('heading', { name: /Anubhav Kanthariya/i })
    ).toBeInTheDocument();

    // Verifies no fictional experience is invented
    expect(
      screen.getByText(/Currently building skills and projects\./i)
    ).toBeInTheDocument();

    // Verifies no fictional certifications are invented
    expect(
      screen.getByText(/No certifications published yet/i)
    ).toBeInTheDocument();

    // Verifies GitHub, LinkedIn, Instagram, and X links display clean URLs in Contact channels
    expect(screen.getByText('github.com/Anubhav-0308')).toBeInTheDocument();
    expect(screen.getByText('linkedin.com/in/anubhav-kanthariya')).toBeInTheDocument();
    expect(screen.getByText('instagram.com/i_am_anubhavvv')).toBeInTheDocument();
    expect(screen.getByText('x.com/anubhavk0308')).toBeInTheDocument();
  });

  it('toggles theme and persists preference in localStorage', async () => {
    await renderPortfolioAndWaitForData();

    const toggleBtn = screen.getByRole('button', { name: /Switch to light mode/i });
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    fireEvent.click(toggleBtn);
    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(localStorage.getItem('portfolio-theme')).toBe('light');

    const darkBtn = screen.getByRole('button', { name: /Switch to dark mode/i });
    fireEvent.click(darkBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('portfolio-theme')).toBe('dark');
  });

  it('shows only All Projects filter when no custom tags exist', async () => {
    await renderPortfolioAndWaitForData();

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(1);
    expect(tabs[0]).toHaveTextContent('All Projects');
  });

  it('generates dynamic filters from project tags, filters with search, and opens modal', () => {
    const mockProjects: Project[] = [
      {
        id: '1',
        title: 'AI Vision Classifier',
        slug: 'ai-vision-classifier',
        description: 'Computer vision pipeline using Python and PyTorch.',
        long_description: null,
        problem_statement: null,
        solution: null,
        key_features: [],
        category: null,
        technologies: ['Python', 'PyTorch'],
        tags: ['Python', 'AI / ML'],
        thumbnail_url: null,
        screenshots: [],
        github_url: null,
        live_url: null,
        featured: true,
        published: true,
        display_order: 1,
        created_at: '2026-01-01T00:00:00Z',
      },
      {
        id: '2',
        title: 'Shop Portal',
        slug: 'shop-portal',
        description: 'React web portal connected to Supabase.',
        long_description: null,
        problem_statement: null,
        solution: null,
        key_features: [],
        category: null,
        technologies: ['React', 'Supabase'],
        tags: ['React', 'Supabase'],
        thumbnail_url: null,
        screenshots: [],
        github_url: null,
        live_url: null,
        featured: false,
        published: true,
        display_order: 2,
        created_at: '2026-01-02T00:00:00Z',
      },
    ];

    render(
      <Projects
        projects={mockProjects}
        loading={false}
        source="supabase"
        error={null}
        onViewProjectDetails={() => {}}
      />
    );

    const tabs = screen.getAllByRole('tab').map((t) => t.textContent);
    expect(tabs).toEqual(['All Projects', 'Python', 'AI / ML', 'React', 'Supabase']);

    // Filter by tag
    fireEvent.click(screen.getByRole('tab', { name: 'Python' }));
    expect(
      screen.getByRole('heading', { name: 'AI Vision Classifier' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Shop Portal' })).not.toBeInTheDocument();

    // Combine tag filter with search that matches nothing
    const searchInput = screen.getByLabelText(/Search projects/i);
    fireEvent.change(searchInput, { target: { value: 'Supabase' } });
    expect(screen.getByText(/No matching projects found/i)).toBeInTheDocument();

    // Reset filters
    fireEvent.click(screen.getByRole('button', { name: /Reset Filters/i }));
    expect(screen.getByRole('heading', { name: 'Shop Portal' })).toBeInTheDocument();
  });

  it('renders Academic Foundation with verified fields and hides unapproved CGPA', () => {
    const records: EducationRecord[] = [
      {
        id: 'edu-1',
        degree_name: 'B.Tech in Computer Engineering',
        university: 'Verified University',
        college_name: 'Verified College',
        academic_duration: '2023 – 2027',
        current_semester: '6th Semester',
        expected_graduation: 'May 2027',
        coursework: ['Algorithms', 'DBMS'],
        achievements: ['Hackathon Finalist'],
        cgpa: '9.1',
        show_cgpa: false,
        published: true,
        display_order: 1,
      },
    ];

    render(<Education education={records} loading={false} source="supabase" />);

    expect(screen.getByText('B.Tech in Computer Engineering')).toBeInTheDocument();
    expect(screen.getByText('Verified University')).toBeInTheDocument();
    expect(screen.getByText('Verified College')).toBeInTheDocument();
    expect(screen.getByText('6th Semester')).toBeInTheDocument();
    expect(screen.getByText('May 2027')).toBeInTheDocument();
    expect(screen.getByText('Hackathon Finalist')).toBeInTheDocument();
    expect(screen.queryByText(/CGPA:/i)).not.toBeInTheDocument();
  });

  it('groups dynamic Supabase skills by category', () => {
    const mockSkills: SkillRecord[] = [
      {
        id: 's1',
        name: 'Python',
        category: 'AI & ML',
        icon_key: 'python',
        proficiency_label: 'Primary',
        display_order: 1,
        published: true,
        created_at: '2026-01-01T00:00:00Z',
      },
    ];

    render(<Skills skills={mockSkills} loading={false} />);
    expect(screen.getByText('AI & ML')).toBeInTheDocument();
    expect(screen.getByText('Python')).toBeInTheDocument();
    expect(screen.getByText('Primary')).toBeInTheDocument();
  });

  it('displays profile updates saved from the Admin Profile store', async () => {
    await renderPortfolioAndWaitForData();

    const base = getEffectiveProfileConfig();
    saveProfileOverrides({
      name: 'Anubhav K. Updated',
      brandName: 'AnubhavDev.',
      tagline: base.tagline,
      rotatingTitles: ['AI Engineer'],
      heroIntro: 'Custom hero intro set from Admin Profile.',
      primaryInterests: ['PyTorch'],
      email: base.email,
      githubUrl: base.githubUrl,
      linkedinUrl: base.linkedinUrl,
      instagramUrl: base.instagramUrl,
      xUrl: base.xUrl,
      availability: base.availability,
      floatingTechLabels: base.floatingTechLabels,
      about: base.about,
    });

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Anubhav K\. Updated/i })
      ).toBeInTheDocument();
    });
    expect(screen.getByText('AnubhavDev.')).toBeInTheDocument();
    expect(screen.getByText('Custom hero intro set from Admin Profile.')).toBeInTheDocument();

    resetProfileOverrides();
  });

  it('opens /admin when clicking Anubhav brand link in the navbar', async () => {
    await renderPortfolioAndWaitForData();

    const brandLink = screen.getByRole('link', { name: /Anubhav\./i });
    fireEvent.click(brandLink);

    expect(
      await screen.findByRole('heading', { name: /Administrator Sign In/i })
    ).toBeInTheDocument();
  });

  it('protects /admin route with Administrator Sign In and no public registration', async () => {
    window.history.pushState({}, '', '/admin');
    render(<App />);

    expect(
      await screen.findByRole('heading', { name: /Administrator Sign In/i })
    ).toBeInTheDocument();
    expect(screen.queryByText(/Sign Up/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Create Account/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: /Admin Sidebar/i })
    ).not.toBeInTheDocument();
  });

  it('opens and closes mobile menu when selecting a section', async () => {
    await renderPortfolioAndWaitForData();

    const openMenuBtn = screen.getByRole('button', { name: /Open navigation menu/i });
    fireEvent.click(openMenuBtn);

    const mobileMenu = document.getElementById('mobile-navigation-menu');
    expect(mobileMenu).toBeInTheDocument();

    const aboutLinks = screen.getAllByRole('link', { name: /^About$/i });
    fireEvent.click(aboutLinks[aboutLinks.length - 1]);

    expect(
      screen.getByRole('button', { name: /Open navigation menu/i })
    ).toHaveAttribute('aria-expanded', 'false');
  });

  it('validates contact form fields and displays inline errors', async () => {
    await renderPortfolioAndWaitForData();

    const submitBtn = screen.getByRole('button', { name: /Send Message/i });
    fireEvent.click(submitBtn);

    expect(await screen.findByText(/Full name is required\./i)).toBeInTheDocument();
    expect(screen.getByText(/Email address is required\./i)).toBeInTheDocument();
    expect(screen.getByText(/Subject is required\./i)).toBeInTheDocument();
    expect(screen.getByText(/Message is required\./i)).toBeInTheDocument();
  });

  it('sanitizes control characters and validates email & message length', () => {
    expect(sanitizeInput('  Hello\u0000 World  ')).toBe('Hello World');

    const errors = validateContactForm({
      fullName: 'A',
      email: 'invalid-email',
      subject: 'H',
      message: 'short',
    });

    expect(errors.fullName).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.subject).toBeDefined();
    expect(errors.message).toBeDefined();
  });

  it('shows graceful fallback modal when resume PDF is not uploaded', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));

    await renderPortfolioAndWaitForData();
    const resumeBtn = screen.getByRole('button', { name: /Download Resume/i });
    fireEvent.click(resumeBtn);

    expect(await screen.findByText(/Resume PDF Not Uploaded Yet/i)).toBeInTheDocument();

    vi.restoreAllMocks();
  });

  it('shows database overview and contact messages in AdminDashboard and AdminLayout', () => {
    const messages: ContactMessageRecord[] = [
      {
        id: 'msg-1',
        full_name: 'Jane Recruiter',
        email: 'jane@example.com',
        subject: 'Software Engineering Internship',
        message: 'Would love to discuss an internship opportunity with you.',
        email_sent: true,
        created_at: '2026-12-12T10:00:00.000Z',
      },
    ];
    const onNavigate = vi.fn();

    render(
      <ThemeProvider>
        <MemoryRouter>
          <AdminLayout
            activeSection="dashboard"
            onSelectSection={onNavigate}
            userEmail="anubhavkanthariya@gmail.com"
            onLogout={async () => {}}
            messagesCount={messages.length}
          >
            <AdminDashboard
              projects={[]}
              certifications={[]}
              skills={[]}
              education={[]}
              messages={messages}
              totalPageViews={42}
              onNavigate={onNavigate}
            />
          </AdminLayout>
        </MemoryRouter>
      </ThemeProvider>
    );

    const sidebar = screen.getByRole('navigation', { name: /Admin Sidebar/i });
    const messagesNavBtn = within(sidebar).getByRole('button', {
      name: /Contact Messages\s*1/i,
    });
    expect(messagesNavBtn).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('Software Engineering Internship')).toBeInTheDocument();
    expect(screen.getByText(/Jane Recruiter \(jane@example\.com\)/i)).toBeInTheDocument();

    fireEvent.click(messagesNavBtn);
    expect(onNavigate).toHaveBeenCalledWith('messages');
  });

  it('filters contact messages and displays migration guidance when RLS blocks reads', () => {
    const messages: ContactMessageRecord[] = [
      {
        id: 'msg-1',
        full_name: 'Alice Dev',
        email: 'alice@example.com',
        subject: 'Collaboration Idea',
        message: 'Let us collaborate on an open-source React tool.',
        email_sent: false,
        created_at: '2026-12-12T09:00:00.000Z',
      },
      {
        id: 'msg-2',
        full_name: 'Bob HR',
        email: 'bob@company.com',
        subject: 'Backend Role',
        message: 'Interested in your Supabase projects.',
        email_sent: true,
        created_at: '2026-12-12T10:00:00.000Z',
      },
    ];

    const { rerender } = render(
      <AdminMessagesManager messages={messages} onRefresh={async () => {}} />
    );

    expect(screen.getByText('Contact Messages (2)')).toBeInTheDocument();
    expect(screen.getByText('Collaboration Idea')).toBeInTheDocument();
    expect(screen.getByText('Backend Role')).toBeInTheDocument();

    const searchInput = screen.getByLabelText(/Search contact messages/i);
    fireEvent.change(searchInput, { target: { value: 'Supabase' } });
    expect(screen.queryByText('Collaboration Idea')).not.toBeInTheDocument();
    expect(screen.getByText('Backend Role')).toBeInTheDocument();

    rerender(
      <AdminMessagesManager
        messages={[]}
        loadError="permission denied for table contact_messages"
        onRefresh={async () => {}}
      />
    );
    expect(
      screen.getByText(/004_admin_contact_messages_rls\.sql/i)
    ).toBeInTheDocument();
  });
});
