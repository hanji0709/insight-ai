import { useQuery } from '@tanstack/react-query';
import { supabase, unwrap } from '../lib/supabase';
import { useAuth } from '../auth/AuthProvider';
import type { ProfileSettings } from './types';

/** Library categories (contents.category), also used as profile interests. */
export const CATEGORIES = ['경영전략', '리더십', 'AI·디지털 전환', '경제·산업 트렌드', '인문학·교양'];

/** Settings keys stored in profiles.settings (jsonb) beyond the shared ProfileSettings type. */
export type MySettings = ProfileSettings & { formats?: string[] };

export type CategoryMinutes = { category: string; minutes: number };

export type LearningStats = {
  /** content_progress rows (contents started). */
  started: number;
  /** progress = 100 */
  completed: number;
  /** Sum of duration_min * progress / 100 over all progress rows. */
  minutes: number;
  /** Current month (by progress updated_at). */
  month: { number: number; short: string; minutes: number; byCategory: CategoryMinutes[] };
};

type ProgressRow = {
  progress: number;
  updated_at: string;
  content: { duration_min: number; category: string } | null;
};

/** Learning stats for My insight, computed from the member's own content_progress rows (RLS: own). */
export function useLearningStats() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['progress', 'stats', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<LearningStats> => {
      const rows = unwrap(
        await supabase.from('content_progress').select('progress, updated_at, content:contents(duration_min, category)'),
      ) as unknown as ProgressRow[];

      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      const minutesOf = (r: ProgressRow) => ((r.content?.duration_min ?? 0) * r.progress) / 100;

      const byCat = new Map<string, number>();
      let monthMinutes = 0;
      for (const r of rows) {
        if (new Date(r.updated_at).getTime() < monthStart || !r.content) continue;
        const m = minutesOf(r);
        monthMinutes += m;
        byCat.set(r.content.category, (byCat.get(r.content.category) ?? 0) + m);
      }

      return {
        started: rows.length,
        completed: rows.filter((r) => r.progress >= 100).length,
        minutes: Math.round(rows.reduce((sum, r) => sum + minutesOf(r), 0)),
        month: {
          number: now.getMonth() + 1,
          short: now.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
          minutes: Math.round(monthMinutes),
          byCategory: [...byCat.entries()]
            .map(([category, minutes]) => ({ category, minutes: Math.round(minutes) }))
            .filter((c) => c.minutes > 0)
            .sort((a, b) => b.minutes - a.minutes),
        },
      };
    },
  });
}

/** content id → category, for grouping notes by topic (notes only join id/title/image). */
export function useContentCategories() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['contents', 'categories'],
    enabled: !!user,
    queryFn: async () => {
      const rows = unwrap(await supabase.from('contents').select('id, category')) as { id: string; category: string }[];
      return new Map(rows.map((r) => [r.id, r.category]));
    },
  });
}
