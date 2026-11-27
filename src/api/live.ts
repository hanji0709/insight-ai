import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase, unwrap } from '../lib/supabase';
import { useAuth } from '../auth/AuthProvider';
import type { LiveSession, LiveSessionWithState } from './types';

/** Live sessions with the member's registration state. `when` filters upcoming / past. */
export function useLiveSessions(when: 'upcoming' | 'past' | 'all' = 'all') {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['live', when, user?.id],
    enabled: !!user,
    queryFn: async () => {
      const now = new Date().toISOString();
      let q = supabase.from('live_sessions').select('*');
      if (when === 'upcoming') q = q.gte('starts_at', now).order('starts_at');
      else if (when === 'past') q = q.lt('starts_at', now).order('starts_at', { ascending: false });
      else q = q.order('starts_at');
      const sessions = unwrap(await q) as LiveSession[];
      const regs = unwrap(await supabase.from('live_registrations').select('session_id')) as { session_id: string }[];
      const mine = new Set(regs.map((r) => r.session_id));
      return sessions.map((s) => ({ ...s, registered: mine.has(s.id) })) as LiveSessionWithState[];
    },
  });
}

/** Next upcoming session (home "UPCOMING LIVE" card). */
export function useNextLive() {
  const q = useLiveSessions('upcoming');
  return { ...q, data: q.data?.[0] ?? null };
}

export function useToggleLiveRegistration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { sessionId: string; registered: boolean }) => {
      if (v.registered) unwrap(await supabase.from('live_registrations').delete().eq('session_id', v.sessionId));
      else unwrap(await supabase.from('live_registrations').insert({ session_id: v.sessionId }));
      return !v.registered;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['live'] }),
  });
}

/** Display helpers for a session time. */
export function formatLive(iso: string) {
  const d = new Date(iso);
  const mon = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const day = String(d.getDate()).padStart(2, '0');
  const dow = d.toLocaleDateString('ko-KR', { weekday: 'short' });
  const time = d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
  return { mon, day, dow, time, md: `${d.getMonth() + 1}/${day}`, date: d };
}

/** Add-to-calendar (.ics) download for a session. */
export function downloadIcs(s: LiveSession) {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const start = new Date(s.starts_at);
  const end = new Date(start.getTime() + s.duration_min * 60_000);
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Insight AI//Live//KO',
    'BEGIN:VEVENT',
    `UID:${s.id}@insight-ai`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${s.title}`,
    `DESCRIPTION:${(s.description ?? '').replace(/\n/g, '\\n')} (${s.speaker})`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${s.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
