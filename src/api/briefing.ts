import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase, unwrap } from '../lib/supabase';
import { useAuth } from '../auth/AuthProvider';
import type { Briefing } from './types';

/** Latest briefing on or before today (falls back to the newest one). */
export function useTodayBriefing() {
  return useQuery({
    queryKey: ['briefing', 'today'],
    queryFn: async () => {
      const today = new Date().toISOString().slice(0, 10);
      const onOrBefore = unwrap(
        await supabase.from('briefings').select('*').lte('briefing_date', today).order('briefing_date', { ascending: false }).limit(1),
      ) as Briefing[];
      if (onOrBefore[0]) return onOrBefore[0];
      const newest = unwrap(
        await supabase.from('briefings').select('*').order('briefing_date', { ascending: false }).limit(1),
      ) as Briefing[];
      return newest[0] ?? null;
    },
  });
}

/** Past briefings for the archive list (excluding the given one). */
export function useBriefingArchive(excludeId?: string, limit = 5) {
  return useQuery({
    queryKey: ['briefing', 'archive', excludeId, limit],
    queryFn: async () => {
      const rows = unwrap(
        await supabase.from('briefings').select('*').order('briefing_date', { ascending: false }).limit(limit + 1),
      ) as Briefing[];
      return rows.filter((b) => b.id !== excludeId).slice(0, limit);
    },
  });
}

/** Record that the member played a briefing (feeds the admin dashboard). */
export function useMarkBriefingListened() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (briefingId: string) => {
      if (!user) return;
      unwrap(await supabase.from('briefing_listens').upsert({ briefing_id: briefingId }, { onConflict: 'user_id,briefing_id' }));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['briefing', 'listened'] }),
  });
}

/** Format '2026-11-26' → { md: '11.26', dow: 'THU', long: 'THU, NOV 26 2026' }. */
export function formatBriefingDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  const dow = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const mon = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return { md: `${mm}.${dd}`, dow, long: `${dow}, ${mon} ${dd} ${d.getFullYear()}`, short: `${dow}, ${mon} ${dd}` };
}
