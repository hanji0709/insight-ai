import { useState, type KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container } from '../../components/layout/AppLayout';
import { Icon } from '../../components/Icon';
import {
  Button,
  Card,
  Chip,
  ContentCard,
  Eyebrow,
  ProgressBar,
  SectionHeader,
  SegmentProgress,
  SuggestChip,
  Thumbnail,
  Waveform,
  cx,
  type ContentItem,
} from '../../components/ui';
import { Empty, ErrorText, Loading } from '../../components/status';
import { useAuth } from '../../auth/AuthProvider';
import { formatBriefingDate, useMarkBriefingListened, useTodayBriefing } from '../../api/briefing';
import { contentImage, useContinueWatching, useRecommendedContents } from '../../api/contents';
import { useCourse } from '../../api/courses';
import { formatLive, useNextLive, useToggleLiveRegistration } from '../../api/live';
import type { Content, ProgressWithContent } from '../../api/types';
import './icons';
import s from './Home.module.css';

/* ---------- Static copy ---------- */
const SUGGESTIONS = ['제조업 AI 도입 첫 단계는?', '관세 변화, 우리 회사 영향은?', 'CFO 관점으로 다시 보기'];

/* ---------- Helpers ---------- */
type RecoItem = ContentItem & { role?: string };

const toItem = (c: Content): RecoItem => ({
  id: c.id,
  title: c.title,
  image: contentImage(c.image) ?? '',
  type: c.type,
  author: c.author,
  role: c.author_role ?? undefined,
  duration: c.duration_label ?? `${c.duration_min}분`,
  aiSummary: c.ai_summary,
});

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** '18:42' / '1:02:03' → seconds (0 when not a clock label). */
const toSec = (label: string | null | undefined) => {
  if (!label || !label.includes(':')) return 0;
  const parts = label.split(':').map(Number);
  return parts.some(Number.isNaN) ? 0 : parts.reduce((acc, n) => acc * 60 + n, 0);
};

const fmtSec = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;

/** Remaining time + the chapter at the saved position. */
function continueInfo(p: ProgressWithContent) {
  const c = p.content;
  const total = toSec(c.duration_label) || c.duration_min * 60;
  const remaining = fmtSec(Math.max(0, total * (1 - p.progress / 100)));
  let chapterNo = 0;
  c.chapters.forEach((ch, i) => {
    if (toSec(ch.time) <= p.position_sec) chapterNo = i + 1;
  });
  const chapter = chapterNo ? c.chapters[chapterNo - 1] : null;
  return { total: total ? fmtSec(total) : (c.duration_label ?? undefined), remaining, chapterNo, chapter };
}

/** Split a title so its last words get the accent span (design: two lines). */
function splitTitle(title: string) {
  const words = title.split(' ');
  if (words.length <= 3) return { lead: '', accent: title };
  return { lead: words.slice(0, -3).join(' '), accent: words.slice(-3).join(' ') };
}

/* ---------- Shared sections ---------- */
function BriefingHero({ mobile }: { mobile?: boolean }) {
  const { profile } = useAuth();
  const briefing = useTodayBriefing();
  const listen = useMarkBriefingListened();
  const [playing, setPlaying] = useState(false);
  const b = briefing.data;

  const togglePlay = () => {
    if (!b) return;
    if (!playing) listen.mutate(b.id);
    setPlaying((v) => !v);
  };

  let body;
  if (briefing.isLoading) body = <Loading />;
  else if (briefing.error) body = <ErrorText error={briefing.error} />;
  else if (!b) body = <Empty>아직 발행된 브리핑이 없습니다.</Empty>;
  else {
    const date = formatBriefingDate(b.briefing_date);
    const { lead, accent } = splitTitle(b.title);
    const time = profile?.settings?.briefing_time ?? '05:00';
    body = (
      <>
        <div className={s.briefingTop}>
          <span className={s.live}>
            <span className={s.liveDot} />
            <Eyebrow color="var(--color-primary-on-dark)" style={{ fontWeight: 600 }}>
              TODAY’S BRIEFING
            </Eyebrow>
          </span>
          <Eyebrow color="var(--color-text-on-dark-muted)">
            {date.md} {date.dow} · {time}
          </Eyebrow>
        </div>
        <h2 className={s.briefingTitle}>
          {lead && (
            <>
              {lead}
              <br />
            </>
          )}
          <span>{accent}</span>
        </h2>
        <ol className={s.issues}>
          {b.issues.slice(0, 3).map((it, i) => (
            <li key={`${i}-${it.title}`}>
              <span className={s.issueNo}>{String(i + 1).padStart(2, '0')}</span>
              <span className={s.issueText}>{it.title}</span>
            </li>
          ))}
        </ol>
        <div className={s.player}>
          <button type="button" aria-label={playing ? '브리핑 일시정지' : '브리핑 재생'} aria-pressed={playing} className={s.playBtn} onClick={togglePlay}>
            {playing ? (
              <Icon name="pause" size={20} strokeWidth={2.4} color="#FFFFFF" />
            ) : (
              <Icon name="play" size={20} strokeWidth={1.5} color="#FFFFFF" filled />
            )}
          </button>
          <div className={s.playerWave}>
            <Waveform bars={mobile ? 26 : 48} />
          </div>
          <Eyebrow color="var(--color-text-on-dark-muted)">{b.audio_label ?? '5:00'}</Eyebrow>
        </div>
        <ErrorText error={listen.error} />
        <div className={s.actions}>
          <Button icon={playing ? 'pause' : 'headphones'} onClick={togglePlay}>
            {playing ? '일시정지' : '오디오로 듣기'}
          </Button>
          <Button variant="ghostDark" icon="arrowRight" to="/briefing">
            전체 보기
          </Button>
        </div>
      </>
    );
  }

  return (
    <section aria-label="오늘의 브리핑" className={s.briefing}>
      <div aria-hidden="true" className={s.ring1} />
      <div aria-hidden="true" className={s.ring2} />
      {body}
    </section>
  );
}

function AskPanel() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState('');
  const ask = (q: string) => {
    const text = q.trim();
    if (text) navigate('/ai', { state: { question: text } });
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      ask(question);
    }
  };
  return (
    <section aria-label="AI 어시스턴트" className={s.ask}>
      <div className={s.askHead}>
        <span className={s.askTitle}>
          <Icon name="spark" size={20} strokeWidth={2} color="var(--color-primary)" />
          <h2>무엇이든 물어보세요</h2>
        </span>
        <Eyebrow strong>AI</Eyebrow>
      </div>
      <label className={s.askInput}>
        <span className="sr-only">AI에게 질문</span>
        <input placeholder="경영 고민을 입력하세요" value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={onKeyDown} />
        <button type="button" aria-label="질문 보내기" className={s.sendBtn} disabled={!question.trim()} onClick={() => ask(question)}>
          <Icon name="send" size={18} strokeWidth={2} color="#FFFFFF" />
        </button>
      </label>
      <div className={s.suggests}>
        {SUGGESTIONS.map((q) => (
          // SuggestChip renders its own <button>; the click bubbles to this wrapper.
          <span key={q} style={{ display: 'contents' }} onClick={() => ask(q)}>
            <SuggestChip>{q}</SuggestChip>
          </span>
        ))}
      </div>
      <span className={s.askNote}>모든 답변에 근거 콘텐츠의 출처가 함께 표시됩니다.</span>
    </section>
  );
}

function MyCourseCard() {
  const course = useCourse();
  const c = course.data;
  return (
    <Card>
      <div className={s.stack}>
        {course.isLoading ? (
          <Loading />
        ) : course.error ? (
          <ErrorText error={course.error} />
        ) : !c ? (
          <>
            <Eyebrow strong>MY COURSE</Eyebrow>
            <Empty>진행 중인 코스가 없습니다.</Empty>
          </>
        ) : (
          <>
            <div className={s.between}>
              <Eyebrow strong>MY COURSE</Eyebrow>
              <Eyebrow>
                {c.completedCount} / {c.units.length}
              </Eyebrow>
            </div>
            <h3 className={s.cardTitle}>{c.title}</h3>
            <SegmentProgress total={c.units.length} done={c.completedCount} />
            <span className={s.muted}>
              {c.nextUnit ? `다음 · ${c.nextUnit.position}단원 ${c.nextUnit.title}` : '모든 단원을 완료했습니다'}
            </span>
            <Button variant="soft" size="md" icon="play" to={`/course/${c.id}`} className={s.alignStart}>
              {c.nextUnit ? '이어하기' : '다시 보기'}
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}

function UpcomingLiveCard() {
  const live = useNextLive();
  const toggle = useToggleLiveRegistration();
  const l = live.data;
  const when = l ? formatLive(l.starts_at) : null;
  return (
    <Card>
      <div className={s.stack}>
        <Eyebrow strong>UPCOMING LIVE</Eyebrow>
        {live.isLoading ? (
          <Loading />
        ) : live.error ? (
          <ErrorText error={live.error} />
        ) : !l || !when ? (
          <Empty>예정된 라이브가 없습니다.</Empty>
        ) : (
          <>
            <div className={s.liveRow}>
              <div className={s.dateBox}>
                <Eyebrow color="var(--color-text-on-dark-muted)" style={{ fontSize: 10, fontWeight: 600 }}>
                  {when.mon}
                </Eyebrow>
                <strong>{when.day}</strong>
              </div>
              <div className={s.liveInfo}>
                <span className={s.liveTitle}>{l.title}</span>
                <span className={s.muted}>
                  {when.dow} {when.time} · {l.speaker}
                </span>
              </div>
            </div>
            <ErrorText error={toggle.error} />
            <Button
              variant={l.registered ? 'secondary' : 'dark'}
              size="md"
              className={s.alignStart}
              loading={toggle.isPending}
              onClick={() => toggle.mutate({ sessionId: l.id, registered: l.registered })}
            >
              {l.registered ? '신청 취소' : '신청하기'}
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}

function ContinueEmpty() {
  return (
    <Empty action={<Button variant="secondary" size="md" icon="arrowRight" to="/library">라이브러리 둘러보기</Button>}>
      이어볼 콘텐츠가 없습니다.
    </Empty>
  );
}

function ContinuePc() {
  const cont = useContinueWatching(1);
  const p = cont.data?.[0];
  if (cont.isLoading) return <Loading />;
  if (cont.error) return <ErrorText error={cont.error} />;
  if (!p) return <ContinueEmpty />;
  const c = p.content;
  const info = continueInfo(p);
  const to = `/detail/${c.id}`;
  return (
    <article className={s.continue}>
      <div className={s.continueThumb}>
        <Thumbnail src={contentImage(c.image) ?? ''} alt={c.title} type={c.type} duration={`남은 ${info.remaining}`} progress={p.progress} />
      </div>
      <div className={s.continueBody}>
        <div className={s.tags}>
          <Chip variant="soft">이어보기</Chip>
          <Chip>{c.category}</Chip>
        </div>
        <Link to={to} className={s.continueTitle}>
          {c.title}
        </Link>
        <span className={s.continueMeta}>
          {[c.author, c.author_role, info.chapter ? `챕터 ${info.chapterNo} ‘${info.chapter.title}’부터 이어서` : null]
            .filter(Boolean)
            .join(' · ')}
        </span>
        <div className={s.progressRow}>
          <ProgressBar value={p.progress} />
          <Eyebrow color="var(--color-primary-strong)" style={{ fontWeight: 600 }}>
            {p.progress}%
          </Eyebrow>
        </div>
        <div className={s.continueActions}>
          <Button icon="play" to={to}>
            이어보기
          </Button>
          {c.ai_summary && (
            <Button variant="secondary" icon="spark" to={to}>
              3분 요약 보기
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

function ContinueMobile() {
  const cont = useContinueWatching(1);
  const p = cont.data?.[0];
  if (cont.isLoading) return <Loading />;
  if (cont.error) return <ErrorText error={cont.error} />;
  if (!p) return <ContinueEmpty />;
  const c = p.content;
  const info = continueInfo(p);
  return (
    <article className={s.mContinue}>
      <div className={s.mContinueThumb}>
        <Thumbnail src={contentImage(c.image) ?? ''} alt={c.title} type={c.type} duration={info.total} progress={p.progress} radius={12} />
      </div>
      <div className={s.mContinueBody}>
        <Link to={`/detail/${c.id}`} className={s.mContinueTitle}>
          {c.title}
        </Link>
        <span className={s.muted} style={{ fontSize: 12 }}>
          {info.chapterNo ? `챕터 ${info.chapterNo}부터 · ` : ''}남은 {info.remaining}
        </span>
      </div>
    </article>
  );
}

function RecommendedList({ mobile }: { mobile?: boolean }) {
  const reco = useRecommendedContents(4);
  if (reco.isLoading) return <Loading />;
  if (reco.error) return <ErrorText error={reco.error} />;
  const items = (reco.data ?? []).map(toItem);
  if (!items.length) return <Empty>추천할 콘텐츠가 아직 없습니다.</Empty>;
  return (
    <div className={mobile ? s.mScroller : s.recoGrid}>
      {items.map((r) => (
        <ContentCard
          key={r.id}
          item={r}
          to={`/detail/${r.id}`}
          meta={[r.author, r.role, mobile ? null : r.duration].filter(Boolean).join(' · ')}
        />
      ))}
    </div>
  );
}

/* ---------- PC ---------- */
function HomePc() {
  const { profile } = useAuth();
  const name = profile?.name ?? '';
  const interests = profile?.interests ?? [];
  return (
    <Container className={cx(s.page, 'pc-only')}>
      <div className={s.greeting} data-depth="0.25">
        <div className={s.greetingText}>
          <Eyebrow>{formatBriefingDate(todayIso()).long}</Eyebrow>
          <h1>좋은 아침입니다, {name} 님</h1>
        </div>
        <div className={s.tags}>
          {profile?.industry && <Chip>{profile.industry}</Chip>}
          {profile?.title && <Chip>{profile.title}</Chip>}
          {interests.slice(0, 2).map((t, i) => (
            <Chip key={t} variant={i === 0 ? 'soft' : 'outline'}>
              {t}
            </Chip>
          ))}
        </div>
      </div>

      <div className={s.row}>
        <div className={s.rowMain}>
          <BriefingHero />
        </div>
        <div className={s.rowSide} data-depth="0.06">
          <AskPanel />
          <MyCourseCard />
        </div>
      </div>

      <section className={s.section}>
        <SectionHeader title="이어보기" />
        <ContinuePc />
      </section>

      <div className={s.recoRow}>
        <section className={cx(s.section, s.recoMain)}>
          <SectionHeader title={`${name} 님을 위한 추천`} desc="관심 분야와 최근 학습을 바탕으로 골랐습니다" moreTo="/library" />
          <RecommendedList />
        </section>
        <div className={s.recoSide}>
          <UpcomingLiveCard />
        </div>
      </div>
    </Container>
  );
}

/* ---------- Mobile ---------- */
function HomeMobile() {
  const { profile } = useAuth();
  return (
    <div className={cx(s.page, 'm-only')}>
      <div className={s.greetingText}>
        <Eyebrow>{formatBriefingDate(todayIso()).short}</Eyebrow>
        <h1>
          좋은 아침입니다,
          <br />
          {profile?.name ?? ''} 님
        </h1>
      </div>

      <BriefingHero mobile />
      <AskPanel />

      <section className={s.section}>
        <SectionHeader title="이어보기" />
        <ContinueMobile />
      </section>

      <section className={s.section}>
        <SectionHeader title="맞춤 추천" moreTo="/library" />
        <RecommendedList mobile />
      </section>

      <MyCourseCard />
      <UpcomingLiveCard />
    </div>
  );
}

export default function Home() {
  return (
    <>
      <HomePc />
      <HomeMobile />
    </>
  );
}
