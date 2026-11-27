-- =====================================================================
-- Seed: community lounge rooms (from the Community page mock data).
-- Posts are not seeded: community_posts.user_id must reference real users.
-- Safe to re-run: existing ids are left untouched.
--
-- id — name
--   mfg-exec-lounge    — 제조업 임원 라운지
--   coo-forum          — COO 모임
--   ai-transformation  — AI 전환 실무 토론
--   hr-leader-network  — HR 리더 네트워크
-- =====================================================================

insert into public.community_rooms (id, name, description, position) values
  ('mfg-exec-lounge',   '제조업 임원 라운지', '산업별 · 공급망, 해외 동반 진출, 현장 혁신 경험을 나누는 제조업 임원 모임', 1),
  ('coo-forum',         'COO 모임',          '직급별 · 운영 총괄 임원들이 실행과 조직 운영의 고민을 나누는 자리', 2),
  ('ai-transformation', 'AI 전환 실무 토론',  '주제별 · AI 도입과 업무 전환의 실무 사례를 함께 토론합니다', 3),
  ('hr-leader-network', 'HR 리더 네트워크',   '직급별 · 인재 전략과 조직문화를 고민하는 HR 리더 네트워크', 4)
on conflict (id) do nothing;
