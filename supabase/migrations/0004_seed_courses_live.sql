-- =====================================================================
-- Seed: learning path (Course page) + expert live sessions (Live page, Home "UPCOMING LIVE")
-- Safe to re-run: existing ids are left untouched.
--
-- courses
--   ai-transformation-leadership — AI 전환 리더십 (units ai-tl-01 … ai-tl-08)
--
-- live_sessions (dates are relative to the day this runs, Asia/Seoul)
--   live-2027-business-outlook      — 2027 경영환경 전망과 리더의 과제   (+7d 07:30, is_best)
--   live-ai-agent-organization      — AI 에이전트, 조직에 들이는 법      (+14d 07:30)
--   live-supply-chain-risk          — 공급망 재편 시대의 리스크 관리     (+21d 18:00)
--   live-replay-crisis-resilience   — 위기의 리더, 무엇으로 버티는가     (-7d,  replay)
--   live-replay-health-sleep        — 리더의 건강: 수면이 경영이다       (-14d, replay)
--   live-replay-customer-space      — 고객 경험을 바꾸는 공간의 힘       (-21d, replay)
--   live-replay-generals-decisions  — 역사에서 배우는 장수의 결단       (-28d, replay)
-- =====================================================================

insert into public.courses (id, title, description, audience, duration_label, weeks_label, image, position)
values
  (
    'ai-transformation-leadership',
    'AI 전환 리더십',
    'AI가 바꾸는 산업 지형을 이해하고, 우리 조직의 첫 실행 계획을 세우는 8단원 코스입니다.',
    '임원 전체', '약 2시간', '권장 4주',
    'aec0aa8c6806cb8ec81e4cb3adbf2cdd',
    1
  )
on conflict (id) do nothing;

insert into public.course_units (id, course_id, position, title, duration_label, duration_min, image, content_id)
values
  ('ai-tl-01', 'ai-transformation-leadership', 1, '생성형 AI, 무엇이 달라졌나', '24분', 24, 'aec0aa8c6806cb8ec81e4cb3adbf2cdd', 'gen-ai-leader-questions'),
  ('ai-tl-02', 'ai-transformation-leadership', 2, 'AI 시대의 산업 지형',        '20분', 20, '4a5bc0b70222b231942e840b318b2695', 'semiconductor-supply-chain-order'),
  ('ai-tl-03', 'ai-transformation-leadership', 3, '제조 현장의 AI 활용',        '12분', 12, '35941830355bc2d12355c92dfffaf580', 'manufacturing-ai-90-day-roadmap'),
  ('ai-tl-04', 'ai-transformation-leadership', 4, 'AI 시대의 의사결정 구조',    '19분', 19, '4160b13167df07446ffd8f89d2942222', 'ai-datacenter-power-infrastructure'),
  ('ai-tl-05', 'ai-transformation-leadership', 5, '데이터 전략의 기초',         '9분',   9, 'ce39065284957378428012ff533789f5', 'gen-ai-platform-competition'),
  ('ai-tl-06', 'ai-transformation-leadership', 6, 'AI와 함께 일하는 조직',      '10분', 10, '65e608c83754d70eb090f5610926e81b', 'ai-era-talent-strategy'),
  ('ai-tl-07', 'ai-transformation-leadership', 7, '리스크와 규제 이해',         '22분', 22, 'dd82533edc765d3812e38774ce89c1d6', 'us-china-tech-regulation-legal-risk'),
  ('ai-tl-08', 'ai-transformation-leadership', 8, '리더의 AI 메시지',           '15분', 15, '65c02a96b2ee43613984cea7c6f9726f', 'leader-language-moves-organization')
on conflict (id) do nothing;

insert into public.live_sessions
  (id, title, speaker, speaker_role, description, starts_at, duration_min, image, is_best, replay_content_id)
values
  -- Upcoming
  (
    'live-2027-business-outlook',
    '2027 경영환경 전망과 리더의 과제',
    '박서윤', '대표',
    '실시간 Q&A 진행',
    (current_date + 7 + time '07:30') at time zone 'Asia/Seoul',
    60, '71162d15861efdbd6df8c1f3652c45b4', true, null
  ),
  (
    'live-ai-agent-organization',
    'AI 에이전트, 조직에 들이는 법',
    '이정훈', '교수',
    '실시간 Q&A 진행',
    (current_date + 14 + time '07:30') at time zone 'Asia/Seoul',
    60, 'aec0aa8c6806cb8ec81e4cb3adbf2cdd', false, null
  ),
  (
    'live-supply-chain-risk',
    '공급망 재편 시대의 리스크 관리',
    '최민재', '위원',
    '실시간 Q&A 진행',
    (current_date + 21 + time '18:00') at time zone 'Asia/Seoul',
    60, '4a5bc0b70222b231942e840b318b2695', false, null
  ),
  -- Past (다시보기)
  (
    'live-replay-crisis-resilience',
    '위기의 리더, 무엇으로 버티는가',
    '한지원', '리더십 코치',
    null,
    (current_date - 7 + time '07:30') at time zone 'Asia/Seoul',
    60, '16805893799b0f183660e959885274ab', false, 'leader-in-crisis-resilience'
  ),
  (
    'live-replay-health-sleep',
    '리더의 건강: 수면이 경영이다',
    '서지민', '수면의학 전문의',
    null,
    (current_date - 14 + time '07:30') at time zone 'Asia/Seoul',
    60, 'ac6b8f7f50fa156ddf62e71b979b36ae', false, 'leader-health-sleep'
  ),
  (
    'live-replay-customer-space',
    '고객 경험을 바꾸는 공간의 힘',
    '박서윤', null,
    null,
    (current_date - 21 + time '07:30') at time zone 'Asia/Seoul',
    60, '71162d15861efdbd6df8c1f3652c45b4', false, 'customer-experience-space'
  ),
  (
    'live-replay-generals-decisions',
    '역사에서 배우는 장수의 결단',
    '강도윤', null,
    null,
    (current_date - 28 + time '07:30') at time zone 'Asia/Seoul',
    60, '921dccd855e590d22d626168a70bb650', false, 'history-generals-decisions'
  )
on conflict (id) do nothing;
