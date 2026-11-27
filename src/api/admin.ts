import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase, unwrap } from '../lib/supabase';
import type { AdminDashboard } from './types';

/** Aggregated numbers for the admin console (RPC is admin-only on the server). */
export function useAdminDashboard() {
  return useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: async () => unwrap(await supabase.rpc('admin_dashboard')) as AdminDashboard,
  });
}

/** Promote / demote a member. */
export function useSetMemberRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { userId: string; role: 'member' | 'admin' }) =>
      unwrap(await supabase.from('profiles').update({ role: v.role }).eq('id', v.userId)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
}

/** CSV export of the member list (client side). */
export function downloadMembersCsv(rows: AdminDashboard['members']) {
  const head = ['이름', '이메일', '직급', '산업', '권한', '가입일', '최근 활동'];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = rows.map((m) =>
    [m.name, m.email, m.title, m.industry, m.role, m.created_at?.slice(0, 10), m.last_active?.slice(0, 10)].map(esc).join(','),
  );
  const blob = new Blob(['﻿' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `members-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
