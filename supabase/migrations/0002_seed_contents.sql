-- =====================================================================
-- Seed: library contents (collected from the UI mock data in src/pages/**)
-- Safe to re-run: existing ids are left untouched.
--
-- id — title
--   gen-ai-leader-questions               — 생성형 AI 시대, 리더의 질문이 달라져야 한다
--   manufacturing-ai-90-day-roadmap       — 제조업 AI 도입, 첫 90일 로드맵
--   scenario-planning-uncertainty         — 불확실성 시대의 시나리오 플래닝
--   ai-era-talent-strategy                — AI 시대의 인재 전략, 무엇을 바꿔야 하나
--   leader-language-moves-organization    — 조직을 움직이는 리더의 언어
--   supply-chain-reshaping-manufacturers  — 공급망 재편과 제조 기업의 선택
--   ai-datacenter-power-infrastructure    — AI 데이터센터와 전력 인프라 경쟁
--   us-china-tech-regulation-legal-risk   — 미·중 기술 규제와 기업의 법적 리스크
--   urban-air-mobility-commercialization  — 도심항공교통, 상용화의 조건
--   gen-ai-platform-competition           — 생성형 AI 플랫폼 경쟁 구도
--   semiconductor-supply-chain-order      — 반도체 임팩트: 공급망의 새 질서
--   book-leadership-power-addiction       — 책으로 읽는 리더십: 권력 중독
--   book-economy-rule-of-finance          — 책으로 읽는 경제: 금융의 지배
--   leader-in-crisis-resilience           — 위기의 리더, 무엇으로 버티는가
--   performance-goal-management           — 성과를 만드는 목표 관리
--   history-generals-decisions            — 역사에서 배우는 장수의 결단
--   humanities-seonbi-study-method        — 인문학 산책: 선비의 공부법
--   leader-health-sleep                   — 리더의 건강: 수면이 경영이다
--   customer-experience-space             — 고객 경험을 바꾸는 공간의 힘
--
-- Course units (Course page) reuse these images; suggested unit → content_id mapping:
--   1 생성형 AI, 무엇이 달라졌나 → gen-ai-leader-questions
--   2 AI 시대의 산업 지형        → semiconductor-supply-chain-order
--   3 제조 현장의 AI 활용        → manufacturing-ai-90-day-roadmap
--   4 AI 시대의 의사결정 구조    → ai-datacenter-power-infrastructure
--   5 데이터 전략의 기초         → gen-ai-platform-competition
--   6 AI와 함께 일하는 조직      → ai-era-talent-strategy
--   7 리스크와 규제 이해         → us-china-tech-regulation-legal-risk
--   8 리더의 AI 메시지           → leader-language-moves-organization
-- =====================================================================

insert into public.contents
  (id, title, type, category, author, author_role, duration_label, duration_min, image,
   summary, key_points, chapters, tags, ai_summary, is_featured, view_count, published_at)
values
  (
    'gen-ai-leader-questions',
    '생성형 AI 시대, 리더의 질문이 달라져야 한다',
    '영상', '경영전략', '이정훈', '경영전략 교수', '24:10', 24,
    'aec0aa8c6806cb8ec81e4cb3adbf2cdd',
    'AI 시대 리더의 핵심 역량은 ‘정답을 아는 것’에서 ‘좋은 질문을 던지는 것’으로 옮겨 가고 있다.' || chr(10) ||
    '조직이 AI를 실험할 수 있도록 작은 권한과 명확한 판단 기준을 함께 주어야 한다.' || chr(10) ||
    '리더는 AI가 낸 답의 근거와 한계를 묻는 습관으로 의사결정의 질을 지켜야 한다.',
    '["AI 시대 리더의 핵심 역량은 ‘정답을 아는 것’에서 ‘좋은 질문을 던지는 것’으로 옮겨 가고 있다.", "조직이 AI를 실험할 수 있도록 작은 권한과 명확한 판단 기준을 함께 주어야 한다.", "리더는 AI가 낸 답의 근거와 한계를 묻는 습관으로 의사결정의 질을 지켜야 한다.", "AI에게 맡길 일과 리더가 붙잡아야 할 판단을 먼저 구분하라.", "실험의 크기는 작게, 학습의 속도는 빠르게."]'::jsonb,
    '[{"time": "00:00", "title": "들어가며"}, {"time": "04:30", "title": "판단의 재정의"}, {"time": "08:05", "title": "질문하는 조직"}, {"time": "15:20", "title": "실험의 설계"}, {"time": "21:10", "title": "리더의 역할"}]'::jsonb,
    array['경영전략', 'AI·디지털 전환', '리더십'],
    true, true, 3120, '2026-11-24 07:00:00+09'
  ),
  (
    'manufacturing-ai-90-day-roadmap',
    '제조업 AI 도입, 첫 90일 로드맵',
    '리포트', 'AI·디지털 전환', '최민재', '산업연구 위원', '12분', 12,
    '35941830355bc2d12355c92dfffaf580',
    '제조 현장에 AI를 들일 때는 측정 가능한 공정 하나에서 파일럿을 시작해야 한다.' || chr(10) ||
    '첫 90일은 데이터 준비 상태 점검, 파일럿 설계, 성과 지표 합의의 세 단계로 나눈다.',
    '[]'::jsonb, '[]'::jsonb,
    array['AI·디지털 전환', '제조', 'AI 도입'],
    true, false, 2760, '2026-11-23 07:00:00+09'
  ),
  (
    'scenario-planning-uncertainty',
    '불확실성 시대의 시나리오 플래닝',
    '영상', '경영전략', '박서윤', '전략컨설팅 대표', '18:42', 19,
    '0e44b45c3927c8649630bd7618a0d1c9',
    '하나의 예측에 기대기보다 복수의 시나리오로 전략의 유연성을 확보해야 한다.' || chr(10) ||
    '리더는 시나리오별 조기 경보 신호를 정해 두고 판단 시점을 앞당겨야 한다.',
    '[]'::jsonb, '[]'::jsonb,
    array['경영전략', '시나리오', '의사결정'],
    true, false, 1980, '2026-11-21 07:00:00+09'
  ),
  (
    'ai-era-talent-strategy',
    'AI 시대의 인재 전략, 무엇을 바꿔야 하나',
    '리포트', '경영전략', '오세린', 'HR 전략 전문가', '10분', 10,
    '65e608c83754d70eb090f5610926e81b',
    'AI가 업무 방식을 바꾸면서 채용·육성·평가의 기준도 함께 달라지고 있다.' || chr(10) ||
    '리더는 AI 활용 역량을 조직의 공통 언어로 만드는 것부터 시작해야 한다.',
    '[]'::jsonb, '[]'::jsonb,
    array['경영전략', '인재', 'AI 도입'],
    true, false, 1720, '2026-11-20 07:00:00+09'
  ),
  (
    'leader-language-moves-organization',
    '조직을 움직이는 리더의 언어',
    '오디오', '리더십', '한지원', '리더십 코치', '15:05', 15,
    '65c02a96b2ee43613984cea7c6f9726f',
    '리더의 말은 지시가 아니라 방향과 맥락을 전하는 도구가 되어야 한다.' || chr(10) ||
    '짧고 반복 가능한 메시지가 변화의 속도를 높인다.',
    '[]'::jsonb, '[]'::jsonb,
    array['리더십', '조직 커뮤니케이션'],
    true, false, 1640, '2026-11-19 07:00:00+09'
  ),
  (
    'supply-chain-reshaping-manufacturers',
    '공급망 재편과 제조 기업의 선택',
    '영상', '경제·산업 트렌드', '최민재', '산업연구 위원', '21:30', 22,
    '9db41b818e1b416221fb24366a69e850',
    '보호무역과 지정학 리스크로 공급망이 비용 중심에서 안정성 중심으로 재편되고 있다.' || chr(10) ||
    '제조 기업은 생산 거점과 공급처 다변화 시나리오를 미리 준비해야 한다.',
    '[]'::jsonb, '[]'::jsonb,
    array['경제·산업 트렌드', '공급망', '제조'],
    true, false, 2230, '2026-11-18 07:00:00+09'
  ),
  (
    'ai-datacenter-power-infrastructure',
    'AI 데이터센터와 전력 인프라 경쟁',
    '영상', '경제·산업 트렌드', '최민재', '산업연구 위원', '19:20', 19,
    '4160b13167df07446ffd8f89d2942222',
    'AI 수요 급증으로 데이터센터 전력 확보가 새로운 산업 경쟁의 축이 되고 있다.' || chr(10) ||
    '전력 비용 상승은 제조 원가와 입지 전략에도 영향을 미친다.',
    '[]'::jsonb, '[]'::jsonb,
    array['경제·산업 트렌드', 'AI 인프라', '에너지'],
    true, false, 4820, '2026-11-17 07:00:00+09'
  ),
  (
    'us-china-tech-regulation-legal-risk',
    '미·중 기술 규제와 기업의 법적 리스크',
    '영상', '경제·산업 트렌드', '정하늘', '국제통상 변호사', '22:05', 22,
    'dd82533edc765d3812e38774ce89c1d6',
    '미·중 기술 패권 경쟁이 수출 통제와 제재로 이어지며 기업의 법적 리스크가 커지고 있다.' || chr(10) ||
    '거래처와 기술 이전 경로를 점검하는 컴플라이언스 체계가 필요하다.',
    '[]'::jsonb, '[]'::jsonb,
    array['경제·산업 트렌드', '규제', '리스크'],
    true, false, 4310, '2026-11-16 07:00:00+09'
  ),
  (
    'urban-air-mobility-commercialization',
    '도심항공교통, 상용화의 조건',
    '영상', '경제·산업 트렌드', '윤태경', '모빌리티 연구원', '16:40', 17,
    '6ee8168a88def779a5f2b029073fd0c1',
    '도심항공교통(UAM)은 기체 기술보다 인프라와 규제, 사회적 수용성이 상용화를 좌우한다.' || chr(10) ||
    '부품·소재 기업에는 초기 생태계 참여가 기회가 될 수 있다.',
    '[]'::jsonb, '[]'::jsonb,
    array['경제·산업 트렌드', '모빌리티'],
    true, false, 3870, '2026-11-14 07:00:00+09'
  ),
  (
    'gen-ai-platform-competition',
    '생성형 AI 플랫폼 경쟁 구도',
    '리포트', 'AI·디지털 전환', 'Industry Watch', null, '9분', 9,
    'ce39065284957378428012ff533789f5',
    '생성형 AI 시장은 모델, 클라우드, 애플리케이션 계층에서 동시에 경쟁이 벌어지고 있다.' || chr(10) ||
    '기업은 특정 플랫폼 종속을 피하면서 데이터 자산을 지키는 전략이 필요하다.',
    '[]'::jsonb, '[]'::jsonb,
    array['AI·디지털 전환', '플랫폼', '데이터 전략'],
    true, false, 3450, '2026-11-13 07:00:00+09'
  ),
  (
    'semiconductor-supply-chain-order',
    '반도체 임팩트: 공급망의 새 질서',
    '영상', '경제·산업 트렌드', '최민재', '산업연구 위원', '20:15', 20,
    '4a5bc0b70222b231942e840b318b2695',
    '반도체 공급망이 국가 안보의 문제로 다뤄지며 생산 거점 재배치가 가속되고 있다.' || chr(10) ||
    '핵심 부품 공급처 이중화가 제조 기업의 기본 과제가 되었다.',
    '[]'::jsonb, '[]'::jsonb,
    array['경제·산업 트렌드', '반도체', '공급망'],
    true, false, 2890, '2026-11-12 07:00:00+09'
  ),
  (
    'book-leadership-power-addiction',
    '책으로 읽는 리더십: 권력 중독',
    '오디오', '리더십', '북 리뷰', null, '14:30', 15,
    '6b31fa8dc6696730262b0dba46f5e84f',
    '권력은 리더의 공감 능력과 판단을 서서히 무디게 만든다.' || chr(10) ||
    '스스로를 점검하는 장치와 직언하는 동료가 리더를 지킨다.',
    '[]'::jsonb, '[]'::jsonb,
    array['리더십', '북 리뷰'],
    true, false, 1530, '2026-11-10 07:00:00+09'
  ),
  (
    'book-economy-rule-of-finance',
    '책으로 읽는 경제: 금융의 지배',
    '오디오', '인문학·교양', '북 리뷰', null, '13:50', 14,
    'b21dc4fd39226842615d6af19307a764',
    '금융의 역사를 따라가며 돈과 신용이 경제와 권력을 어떻게 움직여 왔는지 살펴본다.' || chr(10) ||
    '금리와 유동성의 흐름을 읽는 눈이 경영 판단의 기초가 된다.',
    '[]'::jsonb, '[]'::jsonb,
    array['인문학·교양', '북 리뷰', '금융'],
    true, false, 1410, '2026-11-09 07:00:00+09'
  ),
  (
    'leader-in-crisis-resilience',
    '위기의 리더, 무엇으로 버티는가',
    '영상', '리더십', '한지원', '리더십 코치', '17:25', 17,
    '16805893799b0f183660e959885274ab',
    '위기 상황에서 리더를 지탱하는 것은 확신보다 원칙과 회복력이다.' || chr(10) ||
    '불확실성을 솔직하게 공유하는 리더가 조직의 신뢰를 지킨다.',
    '[]'::jsonb, '[]'::jsonb,
    array['리더십', '위기관리'],
    true, false, 2410, '2026-11-07 07:00:00+09'
  ),
  (
    'performance-goal-management',
    '성과를 만드는 목표 관리',
    '리포트', '경영전략', '오세린', 'HR 전략 전문가', '8분', 8,
    '51e7fa3b468ffc8cfcfc941368bea618',
    '목표는 숫자보다 우선순위를 정렬하는 도구로 쓰일 때 성과로 이어진다.' || chr(10) ||
    '짧은 주기의 점검과 피드백이 목표 관리의 실효성을 높인다.',
    '[]'::jsonb, '[]'::jsonb,
    array['경영전략', '성과관리'],
    true, false, 1290, '2026-11-06 07:00:00+09'
  ),
  (
    'history-generals-decisions',
    '역사에서 배우는 장수의 결단',
    '영상', '인문학·교양', '강도윤', null, '23:10', 23,
    '921dccd855e590d22d626168a70bb650',
    '역사 속 장수들의 결단에서 불확실성 아래 의사결정의 원칙을 읽어 낸다.' || chr(10) ||
    '정보가 부족할 때일수록 목적과 우선순위가 판단의 기준이 된다.',
    '[]'::jsonb, '[]'::jsonb,
    array['인문학·교양', '역사', '의사결정'],
    true, false, 1860, '2026-11-04 07:00:00+09'
  ),
  (
    'humanities-seonbi-study-method',
    '인문학 산책: 선비의 공부법',
    '오디오', '인문학·교양', '강도윤', null, '18:00', 18,
    '8a4a55d0291fba539b311d78e315bde4',
    '선비들의 독서와 성찰의 방법에서 리더의 평생 학습 습관을 배운다.' || chr(10) ||
    '깊이 읽고 기록하며 되묻는 공부가 판단력을 기른다.',
    '[]'::jsonb, '[]'::jsonb,
    array['인문학·교양', '학습'],
    true, false, 1170, '2026-11-03 07:00:00+09'
  ),
  (
    'leader-health-sleep',
    '리더의 건강: 수면이 경영이다',
    '영상', '인문학·교양', '서지민', '수면의학 전문의', '15:45', 16,
    'ac6b8f7f50fa156ddf62e71b979b36ae',
    '수면 부족은 리더의 판단력과 감정 조절 능력을 눈에 띄게 떨어뜨린다.' || chr(10) ||
    '규칙적인 수면 습관은 가장 확실한 경영 성과 관리다.',
    '[]'::jsonb, '[]'::jsonb,
    array['인문학·교양', '건강'],
    false, false, 980, '2026-10-31 07:00:00+09'
  ),
  (
    'customer-experience-space',
    '고객 경험을 바꾸는 공간의 힘',
    '영상', '경영전략', '박서윤', '전략컨설팅 대표', '14:20', 14,
    '71162d15861efdbd6df8c1f3652c45b4',
    '오프라인 공간은 상품을 파는 곳에서 브랜드를 경험하는 곳으로 바뀌고 있다.' || chr(10) ||
    '고객 동선과 체류 경험을 설계하는 것이 차별화의 출발점이다.',
    '[]'::jsonb, '[]'::jsonb,
    array['경영전략', '고객 경험'],
    false, false, 870, '2026-10-29 07:00:00+09'
  )
on conflict (id) do nothing;
