import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase, unwrap } from '../lib/supabase';
import type { CommunityPost, CommunityRoom } from './types';

export function useRooms() {
  return useQuery({
    queryKey: ['rooms'],
    queryFn: async () => unwrap(await supabase.from('community_rooms').select('*').order('position')) as CommunityRoom[],
  });
}

/** Posts of a room, newest last (chat order). Live-updates via Supabase Realtime when enabled. */
export function usePosts(roomId: string | undefined) {
  const qc = useQueryClient();
  useEffect(() => {
    if (!roomId) return;
    const channel = supabase
      .channel(`room:${roomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_posts', filter: `room_id=eq.${roomId}` }, () =>
        qc.invalidateQueries({ queryKey: ['posts', roomId] }),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [roomId, qc]);

  return useQuery({
    queryKey: ['posts', roomId],
    enabled: !!roomId,
    queryFn: async () =>
      unwrap(
        await supabase.from('community_feed').select('*').eq('room_id', roomId!).order('created_at', { ascending: true }).limit(100),
      ) as CommunityPost[],
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { roomId: string; body: string }) =>
      unwrap(await supabase.from('community_posts').insert({ room_id: v.roomId, body: v.body.trim() }).select().single()),
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ['posts', v.roomId] }),
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { id: string; roomId: string }) => unwrap(await supabase.from('community_posts').delete().eq('id', v.id)),
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ['posts', v.roomId] }),
  });
}

/** '09:12' for today, else '11.24'. */
export function formatPostTime(iso: string) {
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return today
    ? d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })
    : `${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}
