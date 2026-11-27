import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase, unwrap } from '../lib/supabase';
import { useAuth } from '../auth/AuthProvider';
import type { Course, CourseUnit, CourseWithUnits } from './types';

async function loadCourse(courseId: string | undefined): Promise<CourseWithUnits | null> {
  let q = supabase.from('courses').select('*');
  q = courseId ? q.eq('id', courseId) : q.order('position').limit(1);
  const course = (unwrap(await q) as Course[])[0];
  if (!course) return null;
  const units = unwrap(
    await supabase.from('course_units').select('*').eq('course_id', course.id).order('position'),
  ) as CourseUnit[];
  const done = unwrap(
    await supabase.from('unit_completions').select('unit_id').in('unit_id', units.map((u) => u.id)),
  ) as { unit_id: string }[];
  const doneIds = new Set(done.map((d) => d.unit_id));
  const withState = units.map((u) => ({ ...u, completed: doneIds.has(u.id) }));
  return {
    ...course,
    units: withState,
    completedCount: withState.filter((u) => u.completed).length,
    nextUnit: withState.find((u) => !u.completed) ?? null,
  };
}

/** A course with its units and the member's completion state. No id → the first course ("MY COURSE"). */
export function useCourse(courseId?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['course', courseId ?? 'first', user?.id],
    enabled: !!user,
    queryFn: () => loadCourse(courseId),
  });
}

export function useCourses() {
  return useQuery({
    queryKey: ['courses'],
    queryFn: async () => unwrap(await supabase.from('courses').select('*').order('position')) as Course[],
  });
}

/** Mark a unit complete / not complete. */
export function useToggleUnitComplete() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { unitId: string; completed: boolean }) => {
      if (v.completed) unwrap(await supabase.from('unit_completions').delete().eq('unit_id', v.unitId));
      else unwrap(await supabase.from('unit_completions').insert({ unit_id: v.unitId }));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['course'] }),
  });
}
