import { useQuery } from '@tanstack/react-query';
import { supabase, unwrap } from '../lib/supabase';
import type { Content } from './types';

/** Contents by id (e.g. live replay contents), keyed by id. */
export function useContentsByIds(ids: string[]) {
  const key = [...new Set(ids)].sort();
  return useQuery({
    queryKey: ['contents', 'byIds', key],
    enabled: key.length > 0,
    queryFn: async () => {
      const rows = unwrap(await supabase.from('contents').select('*').in('id', key)) as Content[];
      return new Map(rows.map((c) => [c.id, c]));
    },
  });
}
