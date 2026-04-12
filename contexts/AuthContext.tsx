'use client';

import { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Profile, UserStats } from '@/types/db';
import { accountService } from '@/services/accountService';

interface AuthState {
  loading: boolean;
  session: Session | null;
  profile: Profile | null;
  userStats: UserStats | null;
  accountId: string | null;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);

  const loadCore = async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    const currentSession = sessionData.session;
    setSession(currentSession);

    if (!currentSession?.user) {
      setProfile(null);
      setUserStats(null);
      setAccountId(null);
      setLoading(false);
      return;
    }

    const userId = currentSession.user.id;
    const bootstrappedAccountId = await accountService.safeBootstrapFallback(userId);

    const [{ data: profileData }, { data: statsData }] = await Promise.all([
      supabase.from('profiles').select('id,nickname,goal,language,created_at').eq('id', userId).maybeSingle(),
      supabase
        .from('user_stats')
        .select('current_streak,best_streak,days_active')
        .eq('user_id', userId)
        .maybeSingle()
    ]);

    const mainAccountId = bootstrappedAccountId ?? (await accountService.getPrimaryAccountId(userId));

    const nextProfile =
      profileData ?? {
        id: userId,
        nickname: currentSession.user.user_metadata.nickname ?? null,
        goal: null,
        language: 'en'
      };

    if (nextProfile.language && typeof window !== 'undefined') {
      localStorage.setItem('language', nextProfile.language);
    }

    setProfile(nextProfile);
    setUserStats(statsData ?? { current_streak: 0, best_streak: 0, days_active: 0 });
    setAccountId(mainAccountId);
    setLoading(false);
  };

  useEffect(() => {
    void loadCore();
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, changedSession) => {
      setSession(changedSession);
      void loadCore();
    });

    return () => subscription.unsubscribe();
  }, []);

  const value = useMemo(
    () => ({
      loading,
      session,
      profile,
      userStats,
      accountId,
      refresh: loadCore
    }),
    [loading, session, profile, userStats, accountId]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside AuthProvider');
  return ctx;
}
