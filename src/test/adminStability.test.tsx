import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type AuthListener = (event: AuthChangeEvent, session: Session | null) => void;

const authState = vi.hoisted(() => ({
  listeners: new Set<AuthListener>(),
  rpcCalls: 0,
}));

const makeAdminUser = (): User =>
  ({
    id: 'admin-uuid-1',
    email: 'anubhavkanthariya@gmail.com',
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    created_at: '2026-01-01T00:00:00.000Z',
  }) as User;

vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: true,
  getStoragePublicUrl: () => null,
  extractStoragePath: () => null,
  supabase: {
    auth: {
      getSession: vi.fn(async () => ({
        data: { session: { user: makeAdminUser() } as Session },
        error: null,
      })),
      onAuthStateChange: vi.fn((cb: AuthListener) => {
        authState.listeners.add(cb);
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                authState.listeners.delete(cb);
              },
            },
          },
        };
      }),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(async () => ({ error: null })),
    },
    rpc: vi.fn(async (fnName: string) => {
      if (fnName === 'is_admin') {
        authState.rpcCalls += 1;
        return { data: true, error: null };
      }
      return { data: null, error: null };
    }),
  },
}));

const serviceMocks = vi.hoisted(() => ({
  fetchProjects: vi.fn(async () => []),
}));

vi.mock('../services/adminService', () => ({
  generateSlug: (input: string) =>
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, ''),
  adminFetchAllProjects: serviceMocks.fetchProjects,
  adminFetchAllCertifications: vi.fn(async () => []),
  adminFetchAllSkills: vi.fn(async () => []),
  adminFetchAllEducation: vi.fn(async () => []),
  adminFetchAllMessages: vi.fn(async () => []),
}));

vi.mock('../services/portfolioService', () => ({
  fetchPublicStats: vi.fn(async () => ({
    projects_count: 0,
    certifications_count: 0,
    skills_count: 0,
    total_page_views: 12,
  })),
  fetchActiveProfilePhotoUrl: vi.fn(async () => null),
  checkResumeAvailability: vi.fn(async () => ({ available: false, url: null })),
}));

import { AdminPage } from '../components/Admin/AdminPage';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';

describe('AdminPanel Stability', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    authState.listeners.clear();
    authState.rpcCalls = 0;
    serviceMocks.fetchProjects.mockClear();
  });

  it('keeps open forms and typed inputs open during token refreshes and focus events', async () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter>
            <AdminPage />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    );

    // Wait for initial admin load to settle
    await waitFor(() => {
      expect(screen.getByText(/Overview of all portfolio records/i)).toBeInTheDocument();
    });
    expect(serviceMocks.fetchProjects).toHaveBeenCalledTimes(1);

    // Open Manage Projects and open the Add Project form modal
    fireEvent.click(screen.getByRole('button', { name: /Manage Projects/i }));
    fireEvent.click(screen.getByRole('button', { name: /Add Project/i }));

    const titleInput = screen.getByLabelText(/Project Title/i) as HTMLInputElement;
    fireEvent.change(titleInput, { target: { value: 'Unsaved AI Portfolio Project' } });
    expect(titleInput.value).toBe('Unsaved AI Portfolio Project');

    // Simulate Supabase background TOKEN_REFRESHED and visibility SIGNED_IN events with new user objects
    await act(async () => {
      for (const listener of authState.listeners) {
        listener('TOKEN_REFRESHED', { user: makeAdminUser() } as Session);
        listener('SIGNED_IN', { user: makeAdminUser() } as Session);
      }
      window.dispatchEvent(new Event('focus'));
    });

    // Modal must stay open with typed content intact and no full reload triggered
    expect(screen.getByRole('dialog', { name: /Add Project/i })).toBeInTheDocument();
    expect((screen.getByLabelText(/Project Title/i) as HTMLInputElement).value).toBe(
      'Unsaved AI Portfolio Project'
    );
    expect(screen.queryByText(/Loading Supabase admin data/i)).not.toBeInTheDocument();
    expect(serviceMocks.fetchProjects).toHaveBeenCalledTimes(1);

    // Explicitly closing the modal removes it
    fireEvent.click(screen.getByRole('button', { name: /Close project form/i }));
    expect(screen.queryByRole('dialog', { name: /Add Project/i })).not.toBeInTheDocument();

    // Switching sidebar tabs also preserves unsaved Profile edits
    fireEvent.click(screen.getByRole('button', { name: /^Profile$/i }));
    const nameInput = screen.getByLabelText(/Full Name \*/i) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: 'Draft Name While Switching' } });

    fireEvent.click(screen.getByRole('button', { name: /^Dashboard$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Profile$/i }));
    expect((screen.getByLabelText(/Full Name \*/i) as HTMLInputElement).value).toBe(
      'Draft Name While Switching'
    );
  }, 15000);
});
