import { useQuery } from '@tanstack/react-query';
import { supabase, unwrap } from '../lib/supabase';
import type { Briefing, Content } from './types';

/** One briefing by its date ('2026-11-25'). Disabled when no date is given. */
export function useBriefingByDate(date: string | null | undefined) {
  return useQuery({
    queryKey: ['briefing', 'date', date],
    enabled: !!date,
    queryFn: async () =>
      unwrap(await supabase.from('briefings').select('*').eq('briefing_date', date!).maybeSingle()) as Briefing | null,
  });
}

/** Several contents by id (briefing related content), returned in the order of `ids`. */
export function useContentsByIds(ids: string[]) {
  const unique = [...new Set(ids)];
  return useQuery({
    queryKey: ['contents', 'byIds', unique],
    enabled: unique.length > 0,
    queryFn: async () => {
      const rows = unwrap(await supabase.from('contents').select('*').in('id', unique)) as Content[];
      return unique.map((id) => rows.find((r) => r.id === id)).filter((c): c is Content => !!c);
    },
  });
}
