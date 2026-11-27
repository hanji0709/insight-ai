-- =====================================================================
-- Insight AI for Leaders — schema, row level security, functions
-- Run in Supabase SQL Editor (or: supabase db push). Safe to run once on a new project.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text,
  name         text not null default '',
  title        text,                      -- 직급 (COO, CFO …)
  industry     text,                      -- 산업 (자동차 부품 제조 …)
  company      text,
  interests    text[] not null default '{}',
  role         text not null default 'member' check (role in ('member', 'admin')),
  onboarded    boolean not null default false,
  -- briefing_time, notify_briefing, notify_live, notify_community, language …
  settings     jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- New auth user → profile row (name comes from sign-up metadata).
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Admin check used by policies (security definer avoids RLS recursion).
create function public.is_admin()
returns boolean
language sql stable
security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Members cannot promote themselves.
create function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() is null in the SQL editor / service role, where promoting the first admin happens.
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'only admins can change roles';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role before update on public.profiles
  for each row execute function public.protect_profile_role();

alter table public.profiles enable row level security;

create policy "profiles: read own or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles: admin update" on public.profiles
  for update to authenticated using (public.is_admin());

-- Limited public card (name/title/industry) for community authors.
create view public.public_profiles as
  select id, name, title, industry, company from public.profiles;
grant select on public.public_profiles to authenticated;

-- ---------------------------------------------------------------------
-- Contents (library items)
-- ---------------------------------------------------------------------
create table public.contents (
  id             text primary key,        -- slug, e.g. 'gen-ai-leader-questions'
  title          text not null,
  type           text not null,           -- 영상 | 리포트 | 오디오
  category       text not null,           -- 경영전략 | 리더십 | AI·디지털 전환 | 경제·산업 트렌드 | 인문학·교양
  author         text not null,
  author_role    text,
  duration_label text,                    -- '18:42', '12분'
  duration_min   integer not null default 0,
  image          text,                    -- blob id under /public/images or full URL
  summary        text,                    -- 3-line AI summary
  key_points     jsonb not null default '[]'::jsonb,   -- ["…", "…"]
  chapters       jsonb not null default '[]'::jsonb,   -- [{ "time": "04:30", "title": "…" }]
  tags           text[] not null default '{}',
  ai_summary     boolean not null default true,
  is_featured    boolean not null default false,
  view_count     integer not null default 0,
  published_at   timestamptz not null default now()
);
create index contents_category_idx on public.contents (category);
create index contents_published_idx on public.contents (published_at desc);

alter table public.contents enable row level security;
create policy "contents: read" on public.contents for select to authenticated using (true);
create policy "contents: admin write" on public.contents for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Per-user watch progress (이어보기)
create table public.content_progress (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content_id   text not null references public.contents (id) on delete cascade,
  progress     integer not null default 0 check (progress between 0 and 100),
  position_sec integer not null default 0,
  updated_at   timestamptz not null default now(),
  primary key (user_id, content_id)
);
create index content_progress_updated_idx on public.content_progress (updated_at desc);

create table public.bookmarks (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content_id text not null references public.contents (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, content_id)
);

create table public.notes (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  content_id   text references public.contents (id) on delete set null,
  body         text not null,
  position_sec integer,
  created_at   timestamptz not null default now()
);
create index notes_user_idx on public.notes (user_id, created_at desc);

alter table public.content_progress enable row level security;
alter table public.bookmarks enable row level security;
alter table public.notes enable row level security;

create policy "progress: own" on public.content_progress for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "bookmarks: own" on public.bookmarks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notes: own" on public.notes for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- View counter without giving members write access to contents.
create function public.increment_content_view(p_content_id text)
returns void language sql security definer set search_path = public as $$
  update public.contents set view_count = view_count + 1 where id = p_content_id;
$$;

-- ---------------------------------------------------------------------
-- Daily briefing
-- ---------------------------------------------------------------------
create table public.briefings (
  id             uuid primary key default gen_random_uuid(),
  briefing_date  date not null unique,
  title          text not null,
  audio_label    text,                    -- '5:00'
  -- [{ "title": "…", "summary": "…", "why": "…", "tags": ["…"], "content_id": "…" }]
  issues         jsonb not null default '[]'::jsonb,
  created_at     timestamptz not null default now()
);

create table public.briefing_listens (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  briefing_id uuid not null references public.briefings (id) on delete cascade,
  listened_at timestamptz not null default now(),
  primary key (user_id, briefing_id)
);

alter table public.briefings enable row level security;
alter table public.briefing_listens enable row level security;
create policy "briefings: read" on public.briefings for select to authenticated using (true);
create policy "briefings: admin write" on public.briefings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "listens: own" on public.briefing_listens for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- Learning paths
-- ---------------------------------------------------------------------
create table public.courses (
  id             text primary key,
  title          text not null,
  description    text,
  audience       text,                    -- '임원 전체'
  duration_label text,                    -- '약 2시간'
  weeks_label    text,                    -- '권장 4주'
  image          text,
  position       integer not null default 0
);

create table public.course_units (
  id             text primary key,
  course_id      text not null references public.courses (id) on delete cascade,
  position       integer not null,
  title          text not null,
  duration_label text,
  duration_min   integer not null default 0,
  image          text,
  content_id     text references public.contents (id) on delete set null,
  unique (course_id, position)
);

create table public.unit_completions (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  unit_id      text not null references public.course_units (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, unit_id)
);

alter table public.courses enable row level security;
alter table public.course_units enable row level security;
alter table public.unit_completions enable row level security;
create policy "courses: read" on public.courses for select to authenticated using (true);
create policy "course_units: read" on public.course_units for select to authenticated using (true);
create policy "courses: admin write" on public.courses for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "course_units: admin write" on public.course_units for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "completions: own" on public.unit_completions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- Live sessions
-- ---------------------------------------------------------------------
create table public.live_sessions (
  id                text primary key,
  title             text not null,
  speaker           text not null,
  speaker_role      text,
  description       text,
  starts_at         timestamptz not null,
  duration_min      integer not null default 60,
  image             text,
  is_best           boolean not null default false,
  replay_content_id text references public.contents (id) on delete set null
);

create table public.live_registrations (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  session_id text not null references public.live_sessions (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, session_id)
);

alter table public.live_sessions enable row level security;
alter table public.live_registrations enable row level security;
create policy "live: read" on public.live_sessions for select to authenticated using (true);
create policy "live: admin write" on public.live_sessions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "registrations: own" on public.live_registrations for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- Community lounge
-- ---------------------------------------------------------------------
create table public.community_rooms (
  id          text primary key,
  name        text not null,
  description text,
  position    integer not null default 0
);

create table public.community_posts (
  id         uuid primary key default gen_random_uuid(),
  room_id    text not null references public.community_rooms (id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index community_posts_room_idx on public.community_posts (room_id, created_at desc);

alter table public.community_rooms enable row level security;
alter table public.community_posts enable row level security;
create policy "rooms: read" on public.community_rooms for select to authenticated using (true);
create policy "rooms: admin write" on public.community_rooms for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "posts: read" on public.community_posts for select to authenticated using (true);
create policy "posts: insert own" on public.community_posts for insert to authenticated
  with check (user_id = auth.uid());
create policy "posts: delete own or admin" on public.community_posts for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- Live updates in the lounge (Supabase Realtime).
alter publication supabase_realtime add table public.community_posts;

-- Posts with author card, for the lounge feed.
create view public.community_feed as
  select p.id, p.room_id, p.user_id, p.body, p.created_at,
         pr.name as author_name, pr.title as author_title, pr.industry as author_industry
  from public.community_posts p
  join public.profiles pr on pr.id = p.user_id;
grant select on public.community_feed to authenticated;

-- ---------------------------------------------------------------------
-- Admin dashboard aggregate (admins only)
-- ---------------------------------------------------------------------
create function public.admin_dashboard()
returns jsonb
language plpgsql stable
security definer set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;

  select jsonb_build_object(
    'total_members', (select count(*) from profiles),
    'weekly_active', (select count(distinct user_id) from content_progress where updated_at > now() - interval '7 days'),
    'learning_minutes', (
      select coalesce(sum(c.duration_min * cp.progress / 100), 0)::int
      from content_progress cp join contents c on c.id = cp.content_id
    ),
    'briefing_listens', (select count(*) from briefing_listens),
    'weekly_series', (
      select coalesce(jsonb_agg(jsonb_build_object('week', to_char(w, 'IW'), 'start', w::date, 'active', n) order by w), '[]'::jsonb)
      from (
        select gs as w,
               (select count(distinct user_id) from content_progress
                 where updated_at >= gs and updated_at < gs + interval '7 days') as n
        from generate_series(date_trunc('week', now()) - interval '7 weeks', date_trunc('week', now()), interval '1 week') gs
      ) t
    ),
    'popular_contents', (
      select coalesce(jsonb_agg(row_to_json(x)), '[]'::jsonb) from (
        select c.id, c.title, c.image, c.type, c.category, c.view_count,
               (select count(*) from content_progress cp where cp.content_id = c.id) as learners
        from contents c order by c.view_count desc, c.published_at desc limit 5
      ) x
    ),
    'members', (
      select coalesce(jsonb_agg(row_to_json(m)), '[]'::jsonb) from (
        select pr.id, pr.name, pr.email, pr.title, pr.industry, pr.role, pr.created_at,
               (select max(updated_at) from content_progress cp where cp.user_id = pr.id) as last_active
        from profiles pr order by pr.created_at desc limit 50
      ) m
    )
  ) into result;

  return result;
end;
$$;

-- Signed-in members only: views run with the owner's rights, so keep them away from anon.
revoke all on public.public_profiles, public.community_feed from anon;
revoke execute on function public.admin_dashboard() from public, anon;
revoke execute on function public.increment_content_view(text) from public, anon;
grant execute on function public.admin_dashboard() to authenticated;
grant execute on function public.increment_content_view(text) to authenticated;
