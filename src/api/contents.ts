import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase, unwrap } from '../lib/supabase';
import { useAuth } from '../auth/AuthProvider';
import { img } from '../lib/assets';
import type { Content, ContentProgress, Note, NoteWithContent, ProgressWithContent } from './types';

/** Resolve a content image: blob ids live in /public/images, full URLs pass through. */
export const contentImage = (image: string | null | undefined) =>
  !image ? undefined : /^(https?:)?\/\//.test(image) ? image : img(image);

export type ContentFilters = {
  search?: string;
  categories?: string[];
  types?: string[];
  aiSummaryOnly?: boolean;
  sort?: 'latest' | 'popular';
  limit?: number;
};

/** Library listing with filters. */
export function useContents(filters: ContentFilters = {}) {
  return useQuery({
    queryKey: ['contents', filters],
    queryFn: async () => {
      let q = supabase.from('contents').select('*');
      if (filters.search?.trim()) {
        const term = filters.search.trim().replace(/[%,()]/g, ' ');
        q = q.or(`title.ilike.%${term}%,author.ilike.%${term}%,category.ilike.%${term}%`);
      }
      if (filters.categories?.length) q = q.in('category', filters.categories);
      if (filters.types?.length) q = q.in('type', filters.types);
      if (filters.aiSummaryOnly) q = q.eq('ai_summary', true);
      q =
        filters.sort === 'popular'
          ? q.order('view_count', { ascending: false })
          : q.order('published_at', { ascending: false });
      if (filters.limit) q = q.limit(filters.limit);
      return unwrap(await q) as Content[];
    },
  });
}

/** Most viewed this week (approximated by view_count). */
export function usePopularContents(limit = 3) {
  return useContents({ sort: 'popular', limit });
}

/** Recommendations: contents in the member's interests they have not started, newest first. */
export function useRecommendedContents(limit = 4) {
  const { profile } = useAuth();
  const interests = profile?.interests ?? [];
  return useQuery({
    queryKey: ['contents', 'recommended', interests, limit],
    enabled: !!profile,
    queryFn: async () => {
      const started = unwrap(await supabase.from('content_progress').select('content_id')) as { content_id: string }[];
      let q = supabase.from('contents').select('*').order('published_at', { ascending: false }).limit(limit + started.length);
      if (interests.length) q = q.in('category', interests);
      let rows = unwrap(await q) as Content[];
      const startedIds = new Set(started.map((r) => r.content_id));
      rows = rows.filter((c) => !startedIds.has(c.id));
      // Fall back to newest overall when interests yield too few.
      if (rows.length < limit && interests.length) {
        const more = unwrap(
          await supabase.from('contents').select('*').order('published_at', { ascending: false }).limit(limit * 2),
        ) as Content[];
        for (const c of more) if (!startedIds.has(c.id) && !rows.some((r) => r.id === c.id)) rows.push(c);
      }
      return rows.slice(0, limit);
    },
  });
}

/** Single content (detail page). Counts a view once per mount. */
export function useContent(id: string | undefined) {
  return useQuery({
    queryKey: ['content', id],
    enabled: !!id,
    queryFn: async () => {
      const row = unwrap(await supabase.from('contents').select('*').eq('id', id!).maybeSingle()) as Content | null;
      if (row) void supabase.rpc('increment_content_view', { p_content_id: id });
      return row;
    },
  });
}

/** Contents in the same category, excluding the current one. */
export function useRelatedContents(content: Content | null | undefined, limit = 3) {
  return useQuery({
    queryKey: ['contents', 'related', content?.id, limit],
    enabled: !!content,
    queryFn: async () =>
      unwrap(
        await supabase
          .from('contents')
          .select('*')
          .eq('category', content!.category)
          .neq('id', content!.id)
          .order('published_at', { ascending: false })
          .limit(limit),
      ) as Content[],
  });
}

/* ---------------- Progress (이어보기) ---------------- */

/** Most recently watched, unfinished contents. */
export function useContinueWatching(limit = 3) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['progress', 'continue', user?.id, limit],
    enabled: !!user,
    queryFn: async () =>
      unwrap(
        await supabase
          .from('content_progress')
          .select('*, content:contents(*)')
          .lt('progress', 100)
          .order('updated_at', { ascending: false })
          .limit(limit),
      ) as ProgressWithContent[],
  });
}

export function useProgress(contentId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['progress', contentId, user?.id],
    enabled: !!user && !!contentId,
    queryFn: async () =>
      unwrap(
        await supabase.from('content_progress').select('*').eq('content_id', contentId!).maybeSingle(),
      ) as ContentProgress | null,
  });
}

/** Save watch progress (0-100). */
export function useSaveProgress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { contentId: string; progress: number; positionSec?: number }) =>
      unwrap(
        await supabase
          .from('content_progress')
          .upsert({
            content_id: v.contentId,
            progress: Math.max(0, Math.min(100, Math.round(v.progress))),
            position_sec: v.positionSec ?? 0,
            updated_at: new Date().toISOString(),
          })
          .select()
          .single(),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['progress'] }),
  });
}

/* ---------------- Bookmarks ---------------- */

export function useBookmarks() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['bookmarks', user?.id],
    enabled: !!user,
    queryFn: async () =>
      unwrap(
        await supabase.from('bookmarks').select('content_id, created_at, content:contents(*)').order('created_at', { ascending: false }),
      ) as unknown as { content_id: string; created_at: string; content: Content }[],
  });
}

export function useIsBookmarked(contentId: string | undefined) {
  const { data } = useBookmarks();
  return !!contentId && !!data?.some((b) => b.content_id === contentId);
}

export function useToggleBookmark() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { contentId: string; bookmarked: boolean }) => {
      if (v.bookmarked) unwrap(await supabase.from('bookmarks').delete().eq('content_id', v.contentId));
      else unwrap(await supabase.from('bookmarks').insert({ content_id: v.contentId }));
      return !v.bookmarked;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookmarks'] }),
  });
}

/* ---------------- Notes ---------------- */

/** All notes, or one content's notes when contentId is given. */
export function useNotes(contentId?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['notes', user?.id, contentId ?? 'all'],
    enabled: !!user,
    queryFn: async () => {
      let q = supabase.from('notes').select('*, content:contents(id, title, image)').order('created_at', { ascending: false });
      if (contentId) q = q.eq('content_id', contentId);
      return unwrap(await q) as NoteWithContent[];
    },
  });
}

export function useAddNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { contentId?: string; body: string; positionSec?: number }) =>
      unwrap(
        await supabase
          .from('notes')
          .insert({ content_id: v.contentId ?? null, body: v.body.trim(), position_sec: v.positionSec ?? null })
          .select()
          .single(),
      ) as Note,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notes'] }),
  });
}

export function useDeleteNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => unwrap(await supabase.from('notes').delete().eq('id', id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notes'] }),
  });
}
