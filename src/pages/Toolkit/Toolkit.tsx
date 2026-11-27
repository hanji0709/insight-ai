import { Container } from '../../components/layout/AppLayout';
import { useMobileChrome } from '../../components/layout/chrome';
import { Icon } from '../../components/Icon';
import { Button, Chip, Eyebrow, cx } from '../../components/ui';
import { img } from '../../lib/assets';
import { MobileActionBar, PanelHead, SourceLink, ToolMobileHeader, ToolTabs } from '../Ai/AiTools';
import './icons';
import s from './Toolkit.module.css';

/* ---------- Mock data (UI only) ---------- */
const ISSUE =
  '주요 고객사의 해외 생산 이전 가능성이 거론되고 있습니다. 국내 공장 가동률 유지와 해외 거점 동반 진출 사이에서 내년 투자 방향을 정해야 합니다.';

const SELECTS = [
  { label: '관련 부서', value: '생산 · 전략기획' },
  { label: '결정 시점', value: '2027년 1분기' },
];

const FRAMEWORKS = [
  { name: 'SWOT', desc: '강점·약점·기회·위협 정리', selected: true },
  { name: '시나리오 플래닝', desc: '불확실성별 미래 시나리오' },
  { name: '이해관계자 분석', desc: '영향력과 관심도 지도' },
];

const MEMOS = [
  { title: '해외 거점 동반 진출 검토', date: 'NOV 26', tag: 'SWOT' },
  { title: '2027 설비 투자 우선순위', date: 'NOV 19', tag: '시나리오' },
  { title: '노사 협의 커뮤니케이션', date: 'NOV 12', tag: '이해관계자' },
];

const SWOT = [
  { key: 'S', name: '강점', text: '완성차 고객과의 장기 거래 관계, 검증된 품질 관리 체계', tone: 'soft' },
  { key: 'W', name: '약점', text: '해외 생산 경험 부족, 현지 인력 확보 역량 미흡', tone: 'plain' },
  { key: 'O', name: '기회', text: '고객사 해외 거점 동반 진출 시 신규 물량 확보 가능', tone: 'dark' },
  { key: 'T', name: '위협', text: '국내 가동률 하락, 현지 경쟁사와의 단가 경쟁', tone: 'plain' },
] as const;

const REFS = [
  { label: '관련 사례', title: '공급망 재편과 제조 기업의 선택', image: img('9db41b818e1b416221fb24366a69e850') },
  { label: '전문가 관점', title: '반도체 임팩트: 공급망의 새 질서', image: img('4a5bc0b70222b231942e840b318b2695') },
];

const STEPS = ['이슈', '프레임워크', '결과'];

/* ---------- Shared sections ---------- */
function SwotGrid() {
  return (
    <div className={s.swot}>
      {SWOT.map((c) => (
        <div key={c.key} className={cx(s.cell, c.tone === 'soft' && s.cellSoft, c.tone === 'dark' && s.cellDark)}>
          <span className={s.cellHead}>
            <span className={s.cellLetter}>{c.key}</span>
            <span className={s.cellName}>{c.name}</span>
          </span>
          <p contentEditable suppressContentEditableWarning aria-label={`${c.name} 편집`} className={s.cellText}>
            {c.text}
          </p>
        </div>
      ))}
    </div>
  );
}

function Evidence() {
  return (
    <div className={s.refs}>
      <span className={s.refsTitle}>근거가 된 콘텐츠</span>
      <div className={s.refList}>
        {REFS.map((r) => (
          <SourceLink key={r.title} variant="tag" image={r.image} title={r.title} label={r.label} />
        ))}
      </div>
    </div>
  );
}

/* ---------- PC ---------- */
function ToolkitPc() {
  return (
    <Container className={cx(s.page, 'pc-only')}>
      <ToolTabs active="toolkit" />
      <div className={s.layout}>
        <section className={s.form}>
          <div className={s.titleBlock}>
            <Eyebrow strong>STEP 1 · 이슈 입력</Eyebrow>
            <h1>어떤 결정을 앞두고 계신가요?</h1>
          </div>

          <label className={s.field}>
            <span className={s.label}>이슈 설명</span>
            <textarea rows={5} className={s.textarea} defaultValue={ISSUE} />
          </label>

          <div className={s.selects}>
            {SELECTS.map((f) => (
              <label key={f.label} className={s.field}>
                <span className={s.label}>{f.label}</span>
                <span className={s.selectWrap}>
                  <select className={s.select} defaultValue={f.value}>
                    <option>{f.value}</option>
                  </select>
                  <span className={s.selectIcon}>
                    <Icon name="chevronRight" size={18} color="var(--color-text-muted)" />
                  </span>
                </span>
              </label>
            ))}
          </div>

          <div className={s.step}>
            <Eyebrow strong>STEP 2 · 프레임워크</Eyebrow>
            <div className={s.frameworks}>
              {FRAMEWORKS.map((f) => (
                <button key={f.name} type="button" aria-pressed={!!f.selected} className={cx(s.fw, f.selected && s.fwActive)}>
                  <span className={s.fwHead}>
                    <span className={s.fwName}>{f.name}</span>
                    {f.selected && <Icon name="toolkit-check" size={18} strokeWidth={2.6} color="var(--color-primary)" />}
                  </span>
                  <span className={s.fwDesc}>{f.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <Button icon="spark" block>
            분석 초안 생성
          </Button>

          <div className={s.memos}>
            <span className={s.memosTitle}>저장된 메모</span>
            <ul className={s.memoList}>
              {MEMOS.map((m) => (
                <li key={m.title}>
                  <span className={s.memoText}>
                    <span className={s.memoTitle}>{m.title}</span>
                    <span className={s.memoDate}>{m.date}</span>
                  </span>
                  <Chip>{m.tag}</Chip>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-label="분석 결과" className={s.result}>
          <PanelHead title="SWOT 분석 초안" aside={<Chip variant="soft">항목을 눌러 직접 수정</Chip>} />
          <SwotGrid />
          <div className={s.opinion}>
            <span className={s.opinionLabel}>AI 종합 의견</span>
            <p>
              전면 이전보다 <strong>고객사 거점 한 곳에 소규모로 동반 진출</strong>해 수요와 운영 역량을 검증하는 단계적 접근이 리스크를 줄이는 선택지로
              보입니다.
            </p>
          </div>
          <Evidence />
          <div className={s.actions}>
            <Button variant="secondary" size="md" icon="ai-refresh">
              다시 생성
            </Button>
            <Button variant="secondary" size="md" icon="toolkit-download">
              내보내기
            </Button>
            <Button size="md" icon="ai-note">
              1페이지 메모로 저장
            </Button>
          </div>
        </section>
      </div>
    </Container>
  );
}

/* ---------- Mobile ---------- */
function ToolkitMobile() {
  return (
    <div className={cx(s.mPage, 'm-only')}>
      <ToolMobileHeader active="toolkit" actions={[{ icon: 'ai-history', label: '기록' }]} />
      <div className={s.mMain}>
        <ol className={s.progress} aria-label="진행 단계">
          {STEPS.map((step, i) => (
            <li key={step} className={s.progressStep} aria-current={i === STEPS.length - 1 ? 'step' : undefined}>
              <span className={s.progressBar} />
              <span className={cx(s.progressLabel, i === STEPS.length - 1 && s.progressLabelCurrent)}>{step}</span>
            </li>
          ))}
        </ol>

        <div className={s.issueCard}>
          <span className={s.issueLabel}>ISSUE</span>
          <p>주요 고객사의 해외 생산 이전 가능성이 거론되고 있습니다. 국내 공장 가동률 유지와 해외 거점…</p>
        </div>

        <PanelHead as="h1" mark={false} title="SWOT 분석 초안" aside={<Chip variant="soft">편집 가능</Chip>} />
        <SwotGrid />

        <div className={s.mOpinion}>
          <span className={s.opinionLabel}>AI 종합 의견</span>
          <p>고객사 거점 한 곳에 소규모로 동반 진출해 검증하는 단계적 접근을 권합니다.</p>
        </div>

        <Evidence />
      </div>
      <MobileActionBar>
        <Button variant="secondary" size="md" icon="ai-refresh">
          다시 생성
        </Button>
        <Button size="md" icon="ai-note" block>
          메모로 저장
        </Button>
      </MobileActionBar>
    </div>
  );
}

export default function Toolkit() {
  useMobileChrome({ mobileHeader: false, bottomNav: false });
  return (
    <>
      <ToolkitPc />
      <ToolkitMobile />
    </>
  );
}
