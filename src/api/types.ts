/** Row types mirroring supabase/migrations/0001_schema.sql. Keep in sync with the SQL. */

export type ProfileSettings = {
  briefing_time?: string; // '07:00'
  notify_briefing?: boolean;
  notify_live?: boolean;
  notify_community?: boolean;
  notify_weekly_report?: boolean;
  language?: string; // 'ko'
  audio_speed?: string; // '1.0x'
};

export type Profile = {
  id: string;
  email: string | null;
  name: string;
  title: string | null;
  industry: string | null;
  company: string | null;
  interests: string[];
  role: 'member' | 'admin';
  onboarded: boolean;
  settings: ProfileSettings;
  created_at: string;
  updated_at: string;
};

export type Chapter = { time: string; title: string };

export type Content = {
  id: string;
  title: string;
  type: string;
  category: string;
  author: string;
  author_role: string | null;
  duration_label: string | null;
  duration_min: number;
  image: string | null;
  summary: string | null;
  key_points: string[];
  chapters: Chapter[];
  tags: string[];
  ai_summary: boolean;
  is_featured: boolean;
  view_count: number;
  published_at: string;
};

export type ContentProgress = {
  user_id: string;
  content_id: string;
  progress: number;
  position_sec: number;
  updated_at: string;
};

export type ProgressWithContent = ContentProgress & { content: Content };

export type Note = {
  id: string;
  user_id: string;
  content_id: string | null;
  body: string;
  position_sec: number | null;
  created_at: string;
};

export type NoteWithContent = Note & { content: Pick<Content, 'id' | 'title' | 'image'> | null };

export type BriefingIssue = {
  title: string;
  summary?: string;
  why?: string;
  tags?: string[];
  content_id?: string;
};

export type Briefing = {
  id: string;
  briefing_date: string;
  title: string;
  audio_label: string | null;
  issues: BriefingIssue[];
  created_at: string;
};

export type Course = {
  id: string;
  title: string;
  description: string | null;
  audience: string | null;
  duration_label: string | null;
  weeks_label: string | null;
  image: string | null;
  position: number;
};

export type CourseUnit = {
  id: string;
  course_id: string;
  position: number;
  title: string;
  duration_label: string | null;
  duration_min: number;
  image: string | null;
  content_id: string | null;
};

export type CourseWithUnits = Course & {
  units: (CourseUnit & { completed: boolean })[];
  completedCount: number;
  /** First unit not yet completed (the "이어하기" target), or null when finished. */
  nextUnit: CourseUnit | null;
};

export type LiveSession = {
  id: string;
  title: string;
  speaker: string;
  speaker_role: string | null;
  description: string | null;
  starts_at: string;
  duration_min: number;
  image: string | null;
  is_best: boolean;
  replay_content_id: string | null;
};

export type LiveSessionWithState = LiveSession & { registered: boolean };

export type CommunityRoom = {
  id: string;
  name: string;
  description: string | null;
  position: number;
};

export type CommunityPost = {
  id: string;
  room_id: string;
  user_id: string;
  body: string;
  created_at: string;
  author_name: string;
  author_title: string | null;
  author_industry: string | null;
};

export type AdminDashboard = {
  total_members: number;
  weekly_active: number;
  learning_minutes: number;
  briefing_listens: number;
  weekly_series: { week: string; start: string; active: number }[];
  popular_contents: (Pick<Content, 'id' | 'title' | 'image' | 'type' | 'category' | 'view_count'> & { learners: number })[];
  members: (Pick<Profile, 'id' | 'name' | 'email' | 'title' | 'industry' | 'role' | 'created_at'> & { last_active: string | null })[];
};
