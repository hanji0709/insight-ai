import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, unwrap } from '../lib/supabase';
import { appUrl } from '../lib/assets';
import type { Profile } from '../api/types';

type AuthState = {
  /** True until the stored session has been read on startup. */
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  profileLoading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<{ needsConfirmation: boolean }>;
  sendPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

/** Korean messages for the common Supabase auth errors. */
function authError(message: string): Error {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return new Error('이메일 또는 비밀번호가 올바르지 않습니다.');
  if (m.includes('email not confirmed')) return new Error('이메일 인증이 아직 완료되지 않았습니다. 받은 메일의 링크를 눌러 주세요.');
  if (m.includes('already registered')) return new Error('이미 가입된 이메일입니다. 로그인해 주세요.');
  if (m.includes('password should be at least')) return new Error('비밀번호는 6자 이상이어야 합니다.');
  if (m.includes('rate limit')) return new Error('요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.');
  return new Error(message);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (!next) qc.clear();
    });
    return () => data.subscription.unsubscribe();
  }, [qc]);

  const user = session?.user ?? null;

  const profileQuery = useQuery({
    queryKey: ['profile', user?.id],
    enabled: !!user,
    queryFn: async () => unwrap(await supabase.from('profiles').select('*').eq('id', user!.id).single()) as Profile,
  });

  const value = useMemo<AuthState>(
    () => ({
      loading,
      session,
      user,
      profile: profileQuery.data ?? null,
      profileLoading: !!user && profileQuery.isLoading,
      isAdmin: profileQuery.data?.role === 'admin',
      async signIn(email, password) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw authError(error.message);
      },
      async signUp(email, password, name) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name }, emailRedirectTo: appUrl('onboarding') },
        });
        if (error) throw authError(error.message);
        return { needsConfirmation: !data.session };
      },
      async sendPasswordReset(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: appUrl('reset-password'),
        });
        if (error) throw authError(error.message);
      },
      async updatePassword(password) {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw authError(error.message);
      },
      async signOut() {
        await supabase.auth.signOut();
        qc.clear();
      },
    }),
    [loading, session, user, profileQuery.data, profileQuery.isLoading, qc],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
