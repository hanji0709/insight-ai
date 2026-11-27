import { Container } from '../../components/layout/AppLayout';
import { useMobileChrome } from '../../components/layout/chrome';
import { Icon } from '../../components/Icon';
import { Button, Chip, Eyebrow, cx } from '../../components/ui';
import { img } from '../../lib/assets';
import { MobileActionBar, PanelHead, ToolMobileHeader, ToolTabs } from '../Ai/AiTools';
import './icons';
import s from './Message.module.css';

/* ---------- Mock data (UI only) ---------- */
const TYPES = [
  { label: '신년사', icon: 'message-calendar' },
  { label: '타운홀 발표문', icon: 'message-users' },
  { label: '팀 공유 메일', icon: 'send', selected: true },
  { label: '팀 공유용 3줄 메시지', icon: 'ai-chat' },
];

const REFS = [
  { short: '생성형 AI 시대, 리더의 질…', title: '생성형 AI 시대, 리더의 질문이 달라져야 한다', image: img('aec0aa8c6806cb8ec81e4cb3adbf2cdd') },
  { short: '제조업 AI 도입, 첫 90일…', title: '제조업 AI 도입, 첫 90일 로드맵', image: img('35941830355bc2d12355c92dfffaf580') },
];

const DRAFT = `제목: AI 도입, ‘무엇을 줄일지’부터 함께 정해 봅시다

팀장님들께,

최근 ‘생성형 AI 시대, 리더의 질문이 달라져야 한다’ 강연과 제조업 AI 도입 리포트를 보며 한 가지를 분명히 느꼈습니다. AI 도입의 출발점은 기술 선택이 아니라 ‘우리가 줄이고 싶은 비용과 시간이 무엇인가’라는 질문입니다.

그래서 다음 주 운영회의에서 각 팀이 반복 업무 중 가장 시간이 많이 드는 일을 하나씩 가져와 주셨으면 합니다. 그중 효과를 측정하기 쉬운 한 곳을 골라 8주짜리 작은 파일럿을 시작하겠습니다.

실패해도 괜찮습니다. 빠르게 배우는 것이 목표입니다.

김도현 드림`;

/* ---------- Shared sections ---------- */
function DraftHead({ small }: { small?: boolean }) {
  return <PanelHead title="팀 공유 메일 초안" small={small} aside={<Eyebrow style={{ fontSize: 11 }}>DRAFT v1 · 412자</Eyebrow>} />;
}

function DraftEditor({ rows }: { rows: number }) {
  return <textarea aria-label="초안 편집" rows={rows} className={s.draft} defaultValue={DRAFT} />;
}

/* ---------- PC ---------- */
function MessagePc() {
  return (
    <Container className={cx(s.page, 'pc-only')}>
      <ToolTabs active="message" />
      <div className={s.layout}>
        <section className={s.form}>
          <div className={s.titleBlock}>
            <Eyebrow strong>MESSAGE BUILDER</Eyebrow>
            <h1>배운 것을 조직의 언어로</h1>
          </div>

          <div className={s.field}>
            <span className={s.label}>메시지 유형</span>
            <div className={s.types}>
              {TYPES.map((t) => (
                <button key={t.label} type="button" aria-pressed={!!t.selected} className={cx(s.type, t.selected && s.typeActive)}>
                  <Icon name={t.icon} size={18} strokeWidth={2} color={t.selected ? 'var(--color-primary)' : 'var(--color-text-muted)'} />
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className={s.field}>
            <span className={s.label}>근거 콘텐츠</span>
            <div className={s.refs}>
              {REFS.map((r) => (
                <span key={r.title} className={s.ref}>
                  <img src={r.image} alt="" />
                  <span className={s.refTitle}>{r.short}</span>
                  <button type="button" aria-label="제거" className={s.refRemove}>
                    <Icon name="message-close" size={14} strokeWidth={2} />
                  </button>
                </span>
              ))}
            </div>
            <Button variant="secondary" size="md" icon="ai-plus" className={s.alignStart}>
              콘텐츠 추가
            </Button>
          </div>

          <label className={s.fieldTight}>
            <span className={s.label}>받는 사람</span>
            <input type="text" className={s.input} defaultValue="생산·품질 팀장 8명" />
          </label>

          <label className={s.fieldTight}>
            <span className={s.label}>강조할 포인트</span>
            <textarea rows={3} className={s.textarea} defaultValue="작게 시작, 실패해도 괜찮다는 메시지" />
          </label>

          <Button icon="spark" block>
            초안 생성
          </Button>
        </section>

        <section aria-label="편집기" className={s.editor}>
          <DraftHead />
          <DraftEditor rows={18} />
          <div className={s.actions}>
            <Button variant="secondary" size="md" icon="ai-refresh">
              다시 생성
            </Button>
            <Button variant="secondary" size="md" icon="message-copy">
              복사
            </Button>
            <Button size="md" icon="ai-note">
              저장
            </Button>
          </div>
        </section>
      </div>
    </Container>
  );
}

/* ---------- Mobile ---------- */
function MessageMobile() {
  return (
    <div className={cx(s.mPage, 'm-only')}>
      <ToolMobileHeader active="message" actions={[{ icon: 'ai-history', label: '기록' }]} />
      <div className={s.mMain}>
        <div className={s.typeScroller}>
          {TYPES.map((t) => (
            <Chip key={t.label} variant={t.selected ? 'soft' : 'outline'}>
              {t.label}
            </Chip>
          ))}
        </div>
        <div className={s.refRow}>
          <span className={s.refMeta}>근거</span>
          {REFS.map((r) => (
            <img key={r.title} src={r.image} alt={r.title} />
          ))}
          <span className={s.refMeta}>· 받는 사람: 생산·품질 팀장</span>
        </div>
        <DraftHead small />
        <DraftEditor rows={20} />
      </div>
      <MobileActionBar>
        <Button variant="secondary" size="md" icon="ai-refresh">
          다시 생성
        </Button>
        <Button variant="secondary" size="md" icon="message-copy">
          복사
        </Button>
        <Button size="md" block>
          저장
        </Button>
      </MobileActionBar>
    </div>
  );
}

export default function Message() {
  useMobileChrome({ mobileHeader: false, bottomNav: false });
  return (
    <>
      <MessagePc />
      <MessageMobile />
    </>
  );
}
