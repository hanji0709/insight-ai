-- =====================================================================
-- Seed: daily briefings (from the Briefing page mock data).
-- Today's briefing plus 5 past ones matching the archive list
-- (dates are relative to current_date, so the seed always looks fresh).
-- Safe to re-run: existing dates are left untouched.
-- issues: [{ title, summary, why, tags, content_id }] — content_id refers to 0002_seed_contents.sql
-- =====================================================================

insert into public.briefings (briefing_date, title, audio_label, issues)
values
  (
    current_date,
    '오늘 리더가 알아야 할 경영 이슈 3가지',
    '5:00',
    '[
      {
        "title": "주요국 관세 정책 변화와 수출 기업의 대응",
        "summary": "주요 교역국의 관세 정책 조정 논의가 이어지면서, 수출 비중이 높은 기업들이 공급망과 가격 전략을 다시 점검하고 있습니다.",
        "why": "자동차 부품처럼 수출 의존도가 높은 업종은 생산 거점과 공급처 다변화 시나리오를 미리 검토할 필요가 있습니다.",
        "tags": ["경제·산업 트렌드", "관세"],
        "content_id": "supply-chain-reshaping-manufacturers"
      },
      {
        "title": "제조 현장에 확산되는 AI 에이전트",
        "summary": "설비 점검, 품질 검사, 생산 계획 등 반복 업무에 AI 에이전트를 시범 적용하는 제조 기업이 늘고 있습니다.",
        "why": "전면 도입보다 효과를 측정하기 쉬운 공정 한 곳에서 파일럿을 시작하는 접근이 현실적입니다.",
        "tags": ["경제·산업 트렌드", "AI·디지털 전환"],
        "content_id": "manufacturing-ai-90-day-roadmap"
      },
      {
        "title": "임원 평가에 ‘AI 활용 역량’을 반영하는 움직임",
        "summary": "일부 기업이 리더 평가 항목에 AI 활용과 조직의 디지털 전환 성과를 포함하기 시작했습니다.",
        "why": "리더 스스로의 학습과 함께, 팀이 AI를 실험할 수 있는 권한과 기준을 마련하는 것이 과제입니다.",
        "tags": ["경제·산업 트렌드", "리더십"],
        "content_id": "ai-era-talent-strategy"
      }
    ]'::jsonb
  ),
  (
    current_date - 1,
    '반도체 수요 전망',
    '4:40',
    '[
      {
        "title": "AI 서버 수요가 이끄는 메모리 반도체 회복",
        "summary": "AI 데이터센터 투자가 늘면서 고대역폭 메모리를 중심으로 반도체 수요 회복 전망이 이어지고 있습니다.",
        "why": "반도체를 쓰는 전방 산업은 부품 조달 단가와 납기 변동에 대비한 재고 전략을 점검할 시점입니다.",
        "tags": ["경제·산업 트렌드", "반도체"],
        "content_id": "semiconductor-supply-chain-order"
      },
      {
        "title": "데이터센터 전력 확보 경쟁",
        "summary": "AI 데이터센터 증설로 전력 수요가 급증하면서 전력 인프라가 새로운 경쟁 요소로 떠오르고 있습니다.",
        "why": "에너지 비용 구조가 바뀔 수 있어, 제조 기업도 중장기 전력 조달 계획을 함께 살펴볼 필요가 있습니다.",
        "tags": ["경제·산업 트렌드", "에너지"],
        "content_id": "ai-datacenter-power-infrastructure"
      },
      {
        "title": "차량용 반도체 공급 안정화",
        "summary": "차량용 반도체 공급은 안정세를 찾고 있지만, 고성능 칩은 여전히 조달 경쟁이 치열합니다.",
        "why": "전장 부품 비중이 커지는 만큼 핵심 칩의 복수 공급처 확보가 중요합니다.",
        "tags": ["경제·산업 트렌드", "자동차"]
      }
    ]'::jsonb
  ),
  (
    current_date - 2,
    '금리와 투자 전략',
    '5:10',
    '[
      {
        "title": "금리 인하 기대와 설비 투자 재개",
        "summary": "주요국 중앙은행의 금리 인하 기대가 커지면서 미뤄 둔 설비 투자를 다시 검토하는 기업이 늘고 있습니다.",
        "why": "자금 조달 비용이 낮아지는 시점에 맞춰 투자 우선순위를 미리 정리해 두면 실행 속도를 높일 수 있습니다.",
        "tags": ["경제·산업 트렌드", "금리"],
        "content_id": "book-economy-rule-of-finance"
      },
      {
        "title": "환율 변동성 확대와 수출 기업의 헤지 전략",
        "summary": "금리 경로에 대한 시장 전망이 엇갈리면서 환율 변동성이 커지고 있습니다.",
        "why": "수출 비중이 높은 기업은 환위험 관리 기준과 헤지 비율을 재점검할 필요가 있습니다.",
        "tags": ["경제·산업 트렌드", "환율"]
      },
      {
        "title": "불확실성 속 시나리오 기반 투자 의사결정",
        "summary": "단일 전망 대신 복수 시나리오로 투자 계획을 세우는 기업이 늘고 있습니다.",
        "why": "시나리오별 실행 조건을 미리 정해 두면 시장 변화에 맞춰 빠르게 결정할 수 있습니다.",
        "tags": ["경영전략"],
        "content_id": "scenario-planning-uncertainty"
      }
    ]'::jsonb
  ),
  (
    current_date - 3,
    'ESG 공시 일정',
    '4:30',
    '[
      {
        "title": "ESG 공시 의무화 일정과 준비 과제",
        "summary": "지속가능성 정보 공시 의무화 일정이 구체화되면서 상장사들의 준비가 본격화되고 있습니다.",
        "why": "공시 대상이 아니더라도 대기업 협력사라면 탄소 배출 데이터 요구에 대비해야 합니다.",
        "tags": ["경영전략", "ESG"]
      },
      {
        "title": "공급망 탄소 배출 데이터 요구 확대",
        "summary": "글로벌 완성차·전자 기업들이 협력사에 제품 단위 탄소 배출 데이터를 요구하기 시작했습니다.",
        "why": "데이터 수집 체계를 먼저 갖춘 협력사가 거래 유지와 신규 수주에서 유리해질 수 있습니다.",
        "tags": ["경제·산업 트렌드", "공급망"],
        "content_id": "supply-chain-reshaping-manufacturers"
      },
      {
        "title": "이사회의 ESG 감독 역할 강화",
        "summary": "이사회 차원에서 ESG 리스크를 감독하는 위원회를 두는 기업이 늘고 있습니다.",
        "why": "경영진은 ESG 지표를 사업 성과 지표와 함께 보고하는 체계를 준비할 필요가 있습니다.",
        "tags": ["리더십", "ESG"]
      }
    ]'::jsonb
  ),
  (
    current_date - 6,
    'AI 규제 동향',
    '5:20',
    '[
      {
        "title": "주요국 AI 규제 법안 시행 일정",
        "summary": "고위험 AI 시스템에 대한 규제가 단계적으로 시행되면서 기업의 AI 활용 기준 정비가 필요해지고 있습니다.",
        "why": "AI를 제품이나 업무에 적용하는 기업은 사용 사례별 위험 수준을 미리 분류해 두는 것이 좋습니다.",
        "tags": ["AI·디지털 전환", "규제"],
        "content_id": "us-china-tech-regulation-legal-risk"
      },
      {
        "title": "생성형 AI 플랫폼 경쟁과 기업 선택지",
        "summary": "생성형 AI 플랫폼 간 경쟁이 치열해지면서 기업이 선택할 수 있는 모델과 도구가 빠르게 늘고 있습니다.",
        "why": "특정 플랫폼에 종속되지 않도록 데이터와 업무 흐름을 설계하는 것이 중요합니다.",
        "tags": ["AI·디지털 전환"],
        "content_id": "gen-ai-platform-competition"
      },
      {
        "title": "사내 AI 사용 가이드라인 마련",
        "summary": "정보 유출 우려로 사내 생성형 AI 사용 기준을 마련하는 기업이 늘고 있습니다.",
        "why": "금지보다 허용 범위와 검증 절차를 명확히 하는 편이 현장의 활용도를 높입니다.",
        "tags": ["AI·디지털 전환", "리더십"],
        "content_id": "gen-ai-leader-questions"
      }
    ]'::jsonb
  ),
  (
    current_date - 7,
    '인재 확보 경쟁',
    '4:50',
    '[
      {
        "title": "AI·데이터 인재 확보 경쟁 심화",
        "summary": "산업 전반에서 AI와 데이터 역량을 갖춘 인재 수요가 공급을 크게 웃돌고 있습니다.",
        "why": "외부 채용과 함께 기존 인력의 재교육 프로그램을 병행하는 전략이 현실적입니다.",
        "tags": ["리더십", "인재"],
        "content_id": "ai-era-talent-strategy"
      },
      {
        "title": "성과 관리 방식의 변화",
        "summary": "연 단위 평가 대신 짧은 주기의 목표 점검과 피드백을 도입하는 기업이 늘고 있습니다.",
        "why": "리더의 코칭 역량이 성과 관리의 핵심이 되고 있어, 리더 교육 투자가 필요합니다.",
        "tags": ["리더십"],
        "content_id": "performance-goal-management"
      },
      {
        "title": "조직 문화가 인재 유지에 미치는 영향",
        "summary": "보상만큼이나 리더의 소통 방식과 조직 문화가 핵심 인재 유지에 큰 영향을 미친다는 조사 결과가 나오고 있습니다.",
        "why": "리더의 메시지와 일하는 방식을 점검하는 것이 이직률 관리의 출발점입니다.",
        "tags": ["리더십", "조직문화"],
        "content_id": "leader-language-moves-organization"
      }
    ]'::jsonb
  )
on conflict (briefing_date) do nothing;
