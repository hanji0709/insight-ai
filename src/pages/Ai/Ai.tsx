import { Link } from 'react-router-dom';
import { Container } from '../../components/layout/AppLayout';
import { useMobileChrome } from '../../components/layout/chrome';
import { Icon } from '../../components/Icon';
import { Button, Chip, Eyebrow, cx } from '../../components/ui';
import { img } from '../../lib/assets';
import { AiMark, SourceLink, ToolMobileHeader, ToolTabs } from './AiTools';
import s from './Ai.module.css';

/* ---------- Mock data (UI only) ---------- */
const QUESTION = '중견 제조사가 AI를 도입할 때 첫 단계는 무엇인가요?';

const STEPS = [
  {
    title: '문제부터 정의하기',
    cite: 1,
    desc: '기술보다 ‘어떤 비용이나 시간을 줄이고 싶은가’를 먼저 정합니다. 효과를 측정하기 쉬운 공정 한 곳을 고르는 것이 출발점입니다.',
  },
  { title: '작은 파일럿으로 검증하기', cite: 1, desc: '8~12주 단위의 짧은 파일럿으로 데이터 준비 상태와 현장의 수용도를 함께 확인합니다.' },
  { title: '판단 기준과 책임 정하기', cite: 2, desc: 'AI 결과를 누가 검토하고 어디까지 맡길지 기준을 정해 두면 확산 단계에서 혼선이 줄어듭니다.' },
];

const SOURCES = [
  { no: 1, meta: '리포트 · 4쪽', title: '제조업 AI 도입, 첫 90일 로드맵', image: img('35941830355bc2d12355c92dfffaf580') },
  { no: 2, meta: '강연 · 08:12–11:40', title: '생성형 AI 시대, 리더의 질문이 달라져야 한다', image: img('aec0aa8c6806cb8ec81e4cb3adbf2cdd') },
];

const FOLLOW_UPS: { label: string; icon: string; to?: string; accent?: boolean }[] = [
  { label: '관점 바꾸기', icon: 'user' },
  { label: '반론 보기', icon: 'ai-chat' },
  { label: '의사결정 툴킷으로 분석', icon: 'arrowRight', to: '/toolkit', accent: true },
  { label: '노트에 저장', icon: 'ai-note' },
];

const RECENT = [
  { title: '중견 제조사 AI 도입 첫 단계', date: 'TODAY', active: true },
  { title: '관세 변화와 공급처 다변화', date: 'NOV 25' },
  { title: '임원 회의 진행 방식 개선', date: 'NOV 21' },
  { title: '신년사 핵심 메시지 방향', date: 'NOV 18' },
];

/* ---------- Shared sections ---------- */
function Conversation() {
  return (
    <div className={s.thread}>
      <div className={s.userMsg}>{QUESTION}</div>
      <article className={s.answer}>
        <div className={s.answerHead}>
          <span className={s.answerBrand}>
            <AiMark />
            <span>AI 인사이트</span>
          </span>
          <Eyebrow strong>SOURCES 2</Eyebrow>
        </div>
        <p className={s.answerLead}>
          플랫폼 전문가 콘텐츠의 공통된 결론은 <strong>‘기술 선택’보다 ‘문제 정의’가 먼저</strong>라는 점입니다. 다음 세 단계로 시작해 보시길
          권합니다.
        </p>
        <ol className={s.steps}>
          {STEPS.map((st, i) => (
            <li key={st.title}>
              <span className={s.stepNo}>{i + 1}</span>
              <div className={s.stepBody}>
                <strong>
                  {st.title} <sup>[{st.cite}]</sup>
                </strong>
                <span>{st.desc}</span>
              </div>
            </li>
          ))}
        </ol>
        <div className={s.sources}>
          {SOURCES.map((src, i) => (
            <SourceLink key={src.no} image={src.image} title={src.title} label={`[${src.no}]`} meta={src.meta} highlighted={i === 0} />
          ))}
        </div>
      </article>
      <div className={s.followUps}>
        {FOLLOW_UPS.map((f) => {
          const icon = <Icon name={f.icon} size={15} strokeWidth={2} color={f.accent ? 'var(--color-primary)' : 'var(--color-text)'} />;
          return f.to ? (
            <Link key={f.label} to={f.to} className={s.followBtn}>
              {icon}
              {f.label}
            </Link>
          ) : (
            <button key={f.label} type="button" className={s.followBtn}>
              {icon}
              {f.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SendButton() {
  return (
    <button type="button" aria-label="보내기" className={s.sendBtn}>
      <Icon name="send" size={18} strokeWidth={2} color="#FFFFFF" />
    </button>
  );
}

/* ---------- PC ---------- */
function AiPc() {
  return (
    <Container className={cx(s.page, 'pc-only')}>
      <ToolTabs active="ai" />
      <div className={s.layout}>
        <aside className={s.sidebar}>
          <Button icon="ai-plus" block>
            새 대화
          </Button>
          <div className={s.recent}>
            <Eyebrow strong color="var(--color-text-muted)">
              RECENT
            </Eyebrow>
            <ul className={s.recentList}>
              {RECENT.map((r) => (
                <li key={r.title}>
                  <Link to="/ai" aria-current={r.active ? 'page' : undefined} className={cx(s.recentItem, r.active && s.recentItemActive)}>
                    <span className={s.recentTitle}>{r.title}</span>
                    <span className={s.recentDate}>{r.date}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section aria-label="대화" className={s.chat}>
          <Conversation />
          <label className={s.composer}>
            <span className="sr-only">질문 입력</span>
            <textarea rows={2} placeholder="이어서 질문하거나, ‘CFO 입장에서 다시’처럼 요청해 보세요" />
            <SendButton />
          </label>
          <p className={s.note}>답변은 플랫폼 콘텐츠를 근거로 생성됩니다. 중요한 결정 전에는 출처를 확인하세요.</p>
        </section>

        <aside aria-label="출처 미리보기" className={s.preview}>
          <div className={s.previewHead}>
            <Eyebrow strong>SOURCE [1]</Eyebrow>
            <Chip variant="soft">리포트</Chip>
          </div>
          <div className={s.previewItem}>
            <img src={SOURCES[0].image} alt="" />
            <div className={s.previewInfo}>
              <span className={s.previewTitle}>{SOURCES[0].title}</span>
              <span className={s.previewAuthor}>최민재 · 산업연구 위원</span>
            </div>
          </div>
          <blockquote className={s.quote}>
            “도입 초기에는 효과를 숫자로 확인할 수 있는 단일 공정을 골라, 짧은 주기로 검증하는 것이 확산의 속도를 좌우한다.”
            <span className={s.quoteRef}>
              <Eyebrow strong>p.4 인용 구간</Eyebrow>
            </span>
          </blockquote>
          <Button variant="dark" size="md" icon="arrowRight" to="/detail" block>
            콘텐츠로 이동
          </Button>
        </aside>
      </div>
    </Container>
  );
}

/* ---------- Mobile ---------- */
function AiMobile() {
  return (
    <div className={cx(s.mPage, 'm-only')}>
      <ToolMobileHeader
        active="ai"
        actions={[
          { icon: 'ai-history', label: '대화 기록' },
          { icon: 'ai-plus', label: '새 대화' },
        ]}
      />
      <div className={s.mMain}>
        <Conversation />
      </div>
      <div className={s.mComposerBar}>
        <label className={s.mComposer}>
          <span className="sr-only">질문 입력</span>
          <input placeholder="이어서 질문하기" />
          <SendButton />
        </label>
      </div>
    </div>
  );
}

export default function Ai() {
  useMobileChrome({ mobileHeader: false });
  return (
    <>
      <AiPc />
      <AiMobile />
    </>
  );
}
