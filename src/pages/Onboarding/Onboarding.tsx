import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { Button, Eyebrow, cx } from '../../components/ui';
import { ErrorText } from '../../components/status';
import { useAuth } from '../../auth/AuthProvider';
import { useUpdateProfile } from '../../api/profile';
import './icons';
import s from './Onboarding.module.css';

/* ---------- Options ---------- */
const TOTAL_STEPS = 4;
const INTEREST_STEP = 3;
const MIN_TOPICS = 3;

/** Group titles are the library categories; topics are the finer interests under each. */
const GROUPS: { title: string; topics: string[] }[] = [
  { title: '경영전략', topics: ['사업 포트폴리오', 'M&A', '시나리오 플래닝'] },
  { title: '리더십', topics: ['조직문화', '인재 전략', '커뮤니케이션'] },
  { title: 'AI·디지털 전환', topics: ['생성형 AI', '스마트 팩토리', '데이터 전략'] },
  { title: '경제·산업 트렌드', topics: ['공급망', '통상·관세', '금리·환율'] },
  { title: '인문학·교양', topics: ['역사', '철학', '건강'] },
];
const ALL_TOPICS = GROUPS.flatMap((g) => g.topics);

/** The design's preselection, used when the profile has no interests yet. */
const DEFAULT_TOPICS = ['사업 포트폴리오', '시나리오 플래닝', '커뮤니케이션', '생성형 AI', '스마트 팩토리', '공급망', '통상·관세'];

const TITLES = ['CEO', 'COO', 'CFO', 'CTO', 'CHRO', 'CMO', '사업부장', '임원', '팀장', '기타'];
const INDUSTRIES = ['자동차 부품 제조', '전자·반도체', '화학·소재', '기계·장비', '금융', '유통·소비재', 'IT·소프트웨어', '건설·부동산', '바이오·헬스케어', '에너지', '기타'];
const BRIEFING_TIMES = ['06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00'];

const INTROS: Record<number, { title: ReactNode; desc: string }> = {
  1: {
    title: (
      <>
        직급과 회사를
        <br />
        알려 주세요
      </>
    ),
    desc: '역할에 맞는 관점으로 브리핑과 콘텐츠를 골라 드립니다.',
  },
  2: {
    title: (
      <>
        어떤 산업에서
        <br />
        일하고 계신가요?
      </>
    ),
    desc: '산업 이슈와 관련 사례를 우선해서 보여 드립니다.',
  },
  3: {
    title: (
      <>
        관심 있는 분야와 이슈를
        <br />
        선택해 주세요
      </>
    ),
    desc: '선택한 내용으로 데일리 브리핑과 추천 콘텐츠를 맞춥니다. 3개 이상 골라 주세요.',
  },
  4: {
    title: (
      <>
        브리핑을 받을 시간을
        <br />
        정해 주세요
      </>
    ),
    desc: '매일 이 시간에 맞춰 데일리 브리핑이 준비됩니다. 설정에서 언제든 바꿀 수 있습니다.',
  },
};

/* ---------- State (shared by PC + mobile trees) ---------- */
function useOnboarding() {
  const { profile } = useAuth();
  const update = useUpdateProfile();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState(profile?.title ?? '');
  const [company, setCompany] = useState(profile?.company ?? '');
  const [industry, setIndustry] = useState(profile?.industry ?? '');
  const [topics, setTopics] = useState<string[]>(() =>
    profile?.interests?.length ? profile.interests.filter((t) => ALL_TOPICS.includes(t)) : DEFAULT_TOPICS,
  );
  const [briefingTime, setBriefingTime] = useState(profile?.settings?.briefing_time ?? '07:00');

  const toggleTopic = (t: string) => setTopics((list) => (list.includes(t) ? list.filter((x) => x !== t) : [...list, t]));

  /** Interests keep the chosen topics plus their categories (categories drive recommendations). */
  const interests = () => {
    const categories = GROUPS.filter((g) => g.topics.some((t) => topics.includes(t))).map((g) => g.title);
    const other = (profile?.interests ?? []).filter((t) => !ALL_TOPICS.includes(t) && !GROUPS.some((g) => g.title === t));
    return [...categories, ...topics, ...other];
  };

  const finish = () =>
    update.mutate(
      {
        title: title.trim() || null,
        industry: industry.trim() || null,
        company: company.trim() || null,
        interests: interests(),
        onboarded: true,
        settings: { briefing_time: briefingTime },
      },
      { onSuccess: () => navigate('/', { replace: true }) },
    );

  const canNext = step !== INTEREST_STEP || topics.length >= MIN_TOPICS;
  const next = () => {
    if (!canNext) return;
    if (step < TOTAL_STEPS) setStep(step + 1);
    else finish();
  };
  const prev = () => setStep((n) => Math.max(1, n - 1));

  return {
    step,
    title,
    setTitle,
    company,
    setCompany,
    industry,
    setIndustry,
    topics,
    toggleTopic,
    briefingTime,
    setBriefingTime,
    canNext,
    next,
    prev,
    skip: finish,
    saving: update.isPending,
    error: update.error,
  };
}
type OnboardingState = ReturnType<typeof useOnboarding>;

/* ---------- Primitives ---------- */
function Select({ value, onChange, options, placeholder, label }: { value: string; onChange: (v: string) => void; options: string[]; placeholder: string; label: string }) {
  const list = value && !options.includes(value) ? [value, ...options] : options;
  return (
    <span className={s.select}>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        <option value="">{placeholder}</option>
        {list.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <span className={s.selectChevron}>
        <Icon name="chevronRight" size={18} color="var(--color-text-muted)" />
      </span>
    </span>
  );
}

/* ---------- Shared sections ---------- */
function StepHeader({ ob }: { ob: OnboardingState }) {
  return (
    <div className={s.stepHead}>
      <div className={s.stepRow}>
        <Eyebrow color="var(--color-primary-strong)" style={{ fontWeight: 600 }}>
          STEP {ob.step} / {TOTAL_STEPS}
        </Eyebrow>
        <button type="button" className={s.skip} onClick={ob.skip} disabled={ob.saving}>
          건너뛰기
        </button>
      </div>
      <div className={s.steps}>
        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
          <span key={i} className={cx(s.step, i < ob.step && s.stepDone)} />
        ))}
      </div>
    </div>
  );
}

function Intro({ step }: { step: number }) {
  const intro = INTROS[step];
  return (
    <div className={s.intro}>
      <h1>{intro.title}</h1>
      <p>{intro.desc}</p>
    </div>
  );
}

function TopicGroups({ ob }: { ob: OnboardingState }) {
  return (
    <div>
      {GROUPS.map((g) => (
        <div key={g.title} className={s.group}>
          <span className={s.groupTitle}>{g.title}</span>
          <div className={s.topics}>
            {g.topics.map((t) => {
              const on = ob.topics.includes(t);
              return (
                <button key={t} type="button" aria-pressed={on} className={cx(s.topic, on && s.topicOn)} onClick={() => ob.toggleTopic(t)}>
                  {on && <Icon name="onboarding-check" size={14} strokeWidth={2.4} color="var(--color-primary)" />}
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function StepBody({ ob }: { ob: OnboardingState }) {
  if (ob.step === 1)
    return (
      <div className={s.fields}>
        <label className={s.field}>
          <span className={s.fieldLabel}>직급</span>
          <Select value={ob.title} onChange={ob.setTitle} options={TITLES} placeholder="직급 선택" label="직급" />
        </label>
        <label className={s.field}>
          <span className={s.fieldLabel}>회사</span>
          <input className={s.input} value={ob.company} onChange={(e) => ob.setCompany(e.target.value)} placeholder="회사명 (선택)" autoComplete="organization" />
        </label>
      </div>
    );
  if (ob.step === 2)
    return (
      <div className={s.fields}>
        <label className={s.field}>
          <span className={s.fieldLabel}>산업</span>
          <Select value={ob.industry} onChange={ob.setIndustry} options={INDUSTRIES} placeholder="산업 선택" label="산업" />
        </label>
      </div>
    );
  if (ob.step === INTEREST_STEP) return <TopicGroups ob={ob} />;
  return (
    <div className={s.fields}>
      <label className={s.field}>
        <span className={s.fieldLabel}>브리핑 수신 시간</span>
        <Select value={ob.briefingTime} onChange={(v) => ob.setBriefingTime(v || '07:00')} options={BRIEFING_TIMES} placeholder="시간 선택" label="브리핑 수신 시간" />
      </label>
    </div>
  );
}

function Footer({ ob, mobile }: { ob: OnboardingState; mobile?: boolean }) {
  const size = mobile ? 'md' : 'lg';
  const last = ob.step === TOTAL_STEPS;
  return (
    <div className={cx(s.footer, mobile && s.mFooter)}>
      <span className={s.count}>
        {ob.step === INTEREST_STEP ? (
          ob.canNext ? (
            <>
              <strong>{ob.topics.length}개</strong> 선택됨
            </>
          ) : (
            <>
              <strong>{ob.topics.length}개</strong> 선택됨 · {MIN_TOPICS}개 이상 골라 주세요
            </>
          )
        ) : null}
      </span>
      <div className={s.footerActions}>
        <Button variant="secondary" size={size} onClick={ob.prev} disabled={ob.step === 1 || ob.saving}>
          이전
        </Button>
        <Button icon={last ? undefined : 'arrowRight'} size={size} onClick={ob.next} disabled={!ob.canNext} loading={last && ob.saving}>
          {last ? '완료' : '다음'}
        </Button>
      </div>
    </div>
  );
}

function Steps({ ob, mobile }: { ob: OnboardingState; mobile?: boolean }) {
  return (
    <>
      <StepHeader ob={ob} />
      <Intro step={ob.step} />
      <StepBody ob={ob} />
      <ErrorText error={ob.error} />
      <Footer ob={ob} mobile={mobile} />
    </>
  );
}

/* ---------- PC ---------- */
function OnboardingPc({ ob }: { ob: OnboardingState }) {
  return (
    <div className={cx(s.page, 'pc-only')}>
      <Link to="/" className={s.brand}>
        <span className={s.brandMark}>
          <Icon name="spark" size={16} strokeWidth={2} color="#FFFFFF" />
        </span>
        <span className={s.brandText}>Insight AI</span>
      </Link>
      <section className={s.card}>
        <Steps ob={ob} />
      </section>
    </div>
  );
}

/* ---------- Mobile ---------- */
function OnboardingMobile({ ob }: { ob: OnboardingState }) {
  return (
    <div className={cx(s.mPage, 'm-only')}>
      <Steps ob={ob} mobile />
    </div>
  );
}

export default function Onboarding() {
  const ob = useOnboarding();
  return (
    <>
      <OnboardingPc ob={ob} />
      <OnboardingMobile ob={ob} />
    </>
  );
}
