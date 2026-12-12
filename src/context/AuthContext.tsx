import type { AuthChangeEvent, User } from '@supabase/supabase-js';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthContext } from './authStore';

interface AdminCheckResult {
  authorized: boolean;
  transientError: boolean;
  errorMessage: string | null;
}

async function checkIsAdminUser(user: User | null): Promise<AdminCheckResult> {
  if (!user || !supabase) {
    return { authorized: false, transientError: false, errorMessage: null };
  }

  try {
    const { data, error } = await supabase.rpc('is_admin');
    if (error) {
      return {
        authorized: false,
        transientError: true,
        errorMessage: `Database setup incomplete (${error.message}). Please run supabase/SETUP_ALL_IN_ONE.sql in your Supabase SQL Editor.`,
      };
    }
    return {
      authorized: data === true,
      transientError: false,
      errorMessage:
        data === true
          ? null
          : 'Access denied: this account is not authorized as the portfolio administrator.',
    };
  } catch (err) {
    return {
      authorized: false,
      transientError: true,
      errorMessage:
        err instanceof Error ? err.message : 'Unable to verify administrator privileges.',
    };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Tracks the already-verified admin identity so background TOKEN_REFRESHED /
  // visibility SIGNED_IN events do not replace the user object or unmount /admin forms.
  const verifiedAdminRef = useRef<{ id: string; email: string | null } | null>(null);
  const verifyingUserIdRef = useRef<string | null>(null);

  const syncSession = useCallback(
    async (sessionUser: User | null, event?: AuthChangeEvent) => {
      if (!sessionUser) {
        verifiedAdminRef.current = null;
        verifyingUserIdRef.current = null;
        setUser((prev) => (prev === null ? prev : null));
        setIsAdmin((prev) => (prev ? false : prev));
        setLoading(false);
        return;
      }

      const sessionEmail = sessionUser.email ?? null;
      const verified = verifiedAdminRef.current;

      // Keep the existing stable user reference when Supabase refreshes tokens
      // or re-emits SIGNED_IN / INITIAL_SESSION for the same verified admin.
      if (verified && verified.id === sessionUser.id && verified.email === sessionEmail) {
        setLoading(false);
        return;
      }

      // Avoid duplicate concurrent RPC checks (e.g. getSession + INITIAL_SESSION on mount).
      if (verifyingUserIdRef.current === sessionUser.id) {
        return;
      }

      verifyingUserIdRef.current = sessionUser.id;
      try {
        const { authorized, transientError, errorMessage } = await checkIsAdminUser(sessionUser);

        if (!authorized) {
          // Do not sign out an already-verified admin on a transient token-refresh error.
          if (transientError && event === 'TOKEN_REFRESHED' && verifiedAdminRef.current) {
            setLoading(false);
            return;
          }

          verifiedAdminRef.current = null;
          await supabase?.auth.signOut();
          setUser(null);
          setIsAdmin(false);
          setAuthError(
            errorMessage ||
              'Access denied: this account is not authorized as a portfolio administrator.'
          );
          setLoading(false);
          return;
        }

        verifiedAdminRef.current = { id: sessionUser.id, email: sessionEmail };
        setUser(sessionUser);
        setIsAdmin(true);
        setAuthError(null);
        setLoading(false);
      } finally {
        if (verifyingUserIdRef.current === sessionUser.id) {
          verifyingUserIdRef.current = null;
        }
      }
    },
    []
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      void syncSession(data.session?.user ?? null, 'INITIAL_SESSION');
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      void syncSession(session?.user ?? null, event);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [syncSession]);

  const signIn = async (email: string, password: string): Promise<{ error: string | null }> => {
    if (!isSupabaseConfigured || !supabase) {
      const msg = 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.';
      setAuthError(msg);
      return { error: msg };
    }

    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setAuthError(error.message);
      return { error: error.message };
    }

    const { authorized, errorMessage } = await checkIsAdminUser(data.user);
    if (!authorized) {
      verifiedAdminRef.current = null;
      await supabase.auth.signOut();
      const msg =
        errorMessage ||
        'Access denied: this account is not authorized as the portfolio administrator.';
      setAuthError(msg);
      return { error: msg };
    }

    verifiedAdminRef.current = { id: data.user.id, email: data.user.email ?? null };
    setUser(data.user);
    setIsAdmin(true);
    return { error: null };
  };

  const signOut = async () => {
    verifiedAdminRef.current = null;
    verifyingUserIdRef.current = null;
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setIsAdmin(false);
    setAuthError(null);
  };

  const clearAuthError = () => setAuthError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        authError,
        signIn,
        signOut,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
