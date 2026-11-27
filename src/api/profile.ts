import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase, unwrap } from '../lib/supabase';
import { useAuth } from '../auth/AuthProvider';
import type { Profile, ProfileSettings } from './types';

export type ProfilePatch = Partial<Pick<Profile, 'name' | 'title' | 'industry' | 'company' | 'interests' | 'onboarded'>> & {
  /** Merged into the existing settings object (not replaced). */
  settings?: ProfileSettings;
};

/** Update the signed-in user's profile. The cached profile in AuthProvider refreshes on success. */
export function useUpdateProfile() {
  const { user, profile } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: ProfilePatch) => {
      if (!user) throw new Error('로그인이 필요합니다.');
      const body = { ...patch, settings: patch.settings ? { ...(profile?.settings ?? {}), ...patch.settings } : undefined };
      if (!body.settings) delete body.settings;
      return unwrap(await supabase.from('profiles').update(body).eq('id', user.id).select().single()) as Profile;
    },
    onSuccess: (p) => {
      qc.setQueryData(['profile', p.id], p);
    },
  });
}

/** Display helpers */
export const firstChar = (name?: string | null) => (name?.trim()?.[0] ?? '·');
