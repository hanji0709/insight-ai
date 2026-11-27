import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Container } from '../../components/layout/AppLayout';
import { Icon } from '../../components/Icon';
import { Button, Card, Chip, Eyebrow, SectionHeader, Thumbnail, cx } from '../../components/ui';
import { Empty, ErrorText, Loading } from '../../components/status';
import { useAuth } from '../../auth/AuthProvider';
import { formatBriefingDate, useBriefingArchive, useMarkBriefingListened, useTodayBriefing } from '../../api/briefing';
import { useBriefingByDate, useContentsByIds } from '../../api/briefing-extra';
import { contentImage } from '../../api/contents';
import type { Briefing as BriefingRow, BriefingIssue, Content } from '../../api/types';
import './icons';
import s from './Briefing.module.css';

/* ---------- Static visual (no audio data source) ---------- */
const WAVE = [
  14, 27, 35, 34, 28, 18, 15, 15, 16, 21, 23, 18, 20, 32, 39, 37, 28, 15, 23, 28, 26, 20, 15, 14, 18, 26, 31, 30, 21, 20, 32, 38, 36, 27, 16,
  18, 20, 16, 16, 18, 14, 23, 33, 37, 34, 23, 18, 29, 33, 30, 22, 15, 14, 16, 22, 26, 24, 15, 25, 35, 39, 35, 24, 15, 24, 25, 21, 15, 15, 16,
];

/* ---------- Helpers ---------- */
const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const shortTitle = (t: string) => (t.length > 15 ? `${t.slice(0, 14).trimEnd()}…` : t);

/** '5:00' → 5 (minutes, at least 1). */
const audioMinutes = (label: string | null) => {
  if (!label) return 5;
  const [m, sec] = label.split(':').map(Number);
  return Number.isNaN(m) ? 5 : Math.max(1, Math.round(m + (sec || 0) / 60));
};

const briefingLink = (date: string) => `/briefing?date=${date}`;

/* ---------- Page state (shared by PC + mobile trees) ---------- */
function useBriefingPage() {
  const [params] = useSearchParams();
  const date = params.get('date');
  const today = useTodayBriefing();
  const byDate = useBriefingByDate(date);
  const query = date ? byDate : today;
  const briefing = query.data ?? null;

  const archive = useBriefingArchive(briefing?.id);
  const issues = briefing?.issues ?? [];
  const related = useContentsByIds(issues.map((i) => i.content_id).filter((id): id is string => !!id));

  const listen = useMarkBriefingListened();
  const [playing, setPlaying] = useState(false);
  useEffect(() => setPlaying(false), [briefing?.id]);
  const togglePlay = () => {
    if (!briefing) return;
    if (!playing) listen.mutate(briefing.id);
    setPlaying((v) => !v);
  };

  // Current + past briefings, newest first (archive list + prev/next navigation).
  const all = briefing
    ? [briefing, ...(archive.data ?? [])].sort((a, b) => b.briefing_date.localeCompare(a.briefing_date))
    : [];
  const idx = briefing ? all.findIndex((b) => b.id === briefing.id) : -1;

  return {
    query,
    briefing,
    issues,
    archive,
    all,
    older: idx >= 0 ? (all[idx + 1] ?? null) : null,
    newer: idx > 0 ? all[idx - 1] : null,
    related,
    pick: related.data?.[0] ?? null,
    playing,
    togglePlay,
    listenError: listen.error,
  };
}
type PageState = ReturnType<typeof useBriefingPage>;

/* ---------- Shared sections ---------- */
function PageHeader({ page, mobile }: { page: PageState; mobile?: boolean }) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const b = page.briefing!;
  const monDay = formatBriefingDate(b.briefing_date).short.split(', ')[1];
  return (
    <div className={s.head}>
      <div className={s.headText}>
        <Eyebrow strong style={{ fontSize: mobile ? 11 : 12 }}>
          DAILY BRIEFING · {monDay}
        </Eyebrow>
        <h1>{b.briefing_date === todayIso() ? '오늘의 브리핑' : b.title}</h1>
        <div className={s.tags}>
          {profile?.industry && <Chip>{profile.industry}</Chip>}
          {!mobile && profile?.title && <Chip>{profile.title}</Chip>}
          <Chip variant="soft" icon="clock">
            약 {audioMinutes(b.audio_label)}분
          </Chip>
        </div>
      </div>
      <div className={s.headNav}>
        <button
          type="button"
          aria-label="이전 브리핑"
          disabled={!page.older}
          className={s.navBtn}
          onClick={() => page.older && navigate(briefingLink(page.older.briefing_date))}
        >
          <Icon name="chevronLeft" size={18} color="var(--color-text)" />
        </button>
        {!mobile && (
          <button
            type="button"
            aria-label="다음 브리핑"
            disabled={!page.newer}
            className={s.navBtn}
            onClick={() => page.newer && navigate(briefingLink(page.newer.briefing_date))}
          >
            <Icon name="chevronRight" size={18} color="var(--color-text)" />
          </button>
        )}
      </div>
    </div>
  );
}

function Player({ page, mobile, idPrefix }: { page: PageState; mobile?: boolean; idPrefix: string }) {
  const bars = mobile ? WAVE.slice(0, 28) : WAVE;
  const played = page.playing ? (mobile ? 6 : 16) : 0;
  return (
    <section aria-label="브리핑 오디오" className={s.player}>
      <div className={s.playerRow}>
        <button type="button" aria-label={page.playing ? '일시정지' : '재생'} aria-pressed={page.playing} className={s.pauseBtn} onClick={page.togglePlay}>
          {page.playing ? (
            <Icon name="pause" size={22} strokeWidth={2.4} color="#FFFFFF" />
          ) : (
            <Icon name="play" size={22} strokeWidth={1.5} color="#FFFFFF" filled />
          )}
        </button>
        <div className={s.track}>
          <div className={s.wave} aria-hidden="true">
            {bars.map((h, i) => (
              <span key={i} className={i < played ? s.wavePlayed : undefined} style={{ height: h }} />
            ))}
          </div>
          <div className={s.times}>
            <Eyebrow color="var(--color-text-on-dark-muted)">{page.playing ? '1:06' : '0:00'}</Eyebrow>
            <Eyebrow color="var(--color-text-on-dark-muted)">{page.briefing?.audio_label ?? '5:00'}</Eyebrow>
          </div>
        </div>
        <div className={s.controls}>
          <button type="button" aria-label="15초 뒤로" className={s.ctrlBtn}>
            <Icon name="rewind" size={20} color="#FFFFFF" />
          </button>
          {!mobile && (
            <button type="button" aria-label="15초 앞으로" className={s.ctrlBtn}>
              <Icon name="forward" size={20} color="#FFFFFF" />
            </button>
          )}
          <button type="button" aria-label="재생 속도" className={s.speedBtn}>
            1.0x
          </button>
        </div>
      </div>
      <ErrorText error={page.listenError} />
      <div className={s.jumps}>
        {page.issues.map((it, i) => (
          <a key={`${i}-${it.title}`} href={`#${idPrefix}${i + 1}`} className={cx(s.jump, i === 0 && s.jumpActive)}>
            <span className={s.jumpNo}>{String(i + 1).padStart(2, '0')}</span>
            {shortTitle(it.title)}
          </a>
        ))}
      </div>
    </section>
  );
}

function IssueCard({ issue, index, id }: { issue: BriefingIssue; index: number; id: string }) {
  const navigate = useNavigate();
  const tags = issue.tags ?? [];
  return (
    <article id={id} className={s.issue}>
      <div className={s.issueTop}>
        <span className={s.issueNo}>{String(index + 1).padStart(2, '0')}</span>
        {tags.length > 0 && (
          <span className={s.issueTags}>
            {tags.slice(0, 3).map((t) => (
              <Chip key={t}>{t}</Chip>
            ))}
          </span>
        )}
      </div>
      <h2 className={s.issueTitle}>{issue.title}</h2>
      {issue.summary && <p className={s.issueBody}>{issue.summary}</p>}
      {issue.why && (
        <div className={s.impact}>
          <span className={s.impactIcon}>
            <Icon name="spark" size={16} strokeWidth={2} color="#FFFFFF" />
          </span>
          <div className={s.impactText}>
            <span className={s.impactLabel}>우리 산업에 미치는 영향</span>
            <p>{issue.why}</p>
          </div>
        </div>
      )}
      <div className={s.issueActions}>
        <Button variant="secondary" size="md" icon="arrowRight" to={issue.content_id ? `/detail/${issue.content_id}` : '/library'}>
          더 알아보기
        </Button>
        <Button
          variant="soft"
          size="md"
          icon="spark"
          onClick={() => navigate('/ai', { state: { question: `${issue.title}, 우리 회사에는 어떤 영향이 있을까요?` } })}
        >
          AI에게 질문하기
        </Button>
      </div>
    </article>
  );
}

const pickMeta = (c: Content) => (c.author_role ? `${c.author} · ${c.author_role}` : c.author);

function PickState({ page }: { page: PageState }) {
  if (page.related.isLoading) return <Loading />;
  if (page.related.error) return <ErrorText error={page.related.error} />;
  return <Empty>관련 콘텐츠가 없습니다.</Empty>;
}

function TodayPickCard({ page }: { page: PageState }) {
  const c = page.pick;
  return (
    <Card>
      <div className={s.pick}>
        <div className={s.between}>
          <Eyebrow strong>TODAY’S PICK</Eyebrow>
          <Chip variant="soft">추천</Chip>
        </div>
        {c ? (
          <>
            <div className={s.pickThumb}>
              <Thumbnail src={contentImage(c.image) ?? ''} alt={c.title} type={c.type} duration={c.duration_label ?? undefined} />
            </div>
            <Link to={`/detail/${c.id}`} className={s.pickTitle}>
              {c.title}
            </Link>
            <span className={s.muted}>{pickMeta(c)}</span>
          </>
        ) : (
          <PickState page={page} />
        )}
      </div>
    </Card>
  );
}

function ArchiveCard({ page }: { page: PageState }) {
  const today = todayIso();
  const current = page.briefing;
  return (
    <Card className={s.archive}>
      <div className={s.archiveStack}>
        <div className={s.archiveHead}>
          <Icon name="calendar" size={18} color="var(--color-primary)" />
          <h2>지난 브리핑</h2>
        </div>
        {page.archive.isLoading ? (
          <Loading />
        ) : page.archive.error ? (
          <ErrorText error={page.archive.error} />
        ) : page.all.length <= 1 ? (
          <Empty>지난 브리핑이 없습니다.</Empty>
        ) : (
          <ul className={s.archiveList}>
            {page.all.map((a: BriefingRow) => {
              const d = formatBriefingDate(a.briefing_date);
              const isCurrent = a.id === current?.id;
              return (
                <li key={a.id}>
                  <Link
                    to={briefingLink(a.briefing_date)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={cx(s.archiveItem, isCurrent && s.archiveItemActive)}
                  >
                    <span className={s.archiveDate}>
                      <span className={s.archiveDay}>{d.md}</span>
                      <span className={s.archiveWeek}>{d.dow}</span>
                    </span>
                    <span className={s.archiveTitle}>{a.briefing_date === today ? '오늘의 브리핑' : a.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        <Link to="/briefing" className={s.archiveAll}>
          전체 아카이브 보기
        </Link>
      </div>
    </Card>
  );
}

/** Loading / error / empty for the whole briefing. */
function BriefingState({ page }: { page: PageState }) {
  if (page.query.isLoading) return <Loading minHeight={240} />;
  if (page.query.error) return <ErrorText error={page.query.error} />;
  return (
    <Empty action={<Button variant="secondary" size="md" to="/briefing">오늘의 브리핑 보기</Button>}>
      브리핑을 찾을 수 없습니다.
    </Empty>
  );
}

/* ---------- PC ---------- */
function BriefingPc({ page }: { page: PageState }) {
  if (!page.briefing) {
    return (
      <Container className={cx(s.page, 'pc-only')}>
        <BriefingState page={page} />
      </Container>
    );
  }
  return (
    <Container className={cx(s.page, 'pc-only')}>
      <PageHeader page={page} />
      <Player page={page} idPrefix="issue-" />
      <div className={s.row}>
        <div className={s.main}>
          {page.issues.map((it, i) => (
            <IssueCard key={`${i}-${it.title}`} issue={it} index={i} id={`issue-${i + 1}`} />
          ))}
        </div>
        <aside className={s.side}>
          <TodayPickCard page={page} />
          <ArchiveCard page={page} />
        </aside>
      </div>
    </Container>
  );
}

/* ---------- Mobile ---------- */
function BriefingMobile({ page }: { page: PageState }) {
  const [showArchive, setShowArchive] = useState(false);
  if (!page.briefing) {
    return (
      <div className={cx(s.page, 'm-only')}>
        <BriefingState page={page} />
      </div>
    );
  }
  const c = page.pick;
  return (
    <div className={cx(s.page, 'm-only')}>
      <PageHeader page={page} mobile />
      <Player page={page} mobile idPrefix="m-issue-" />
      {page.issues.map((it, i) => (
        <IssueCard key={`${i}-${it.title}`} issue={it} index={i} id={`m-issue-${i + 1}`} />
      ))}

      <section className={s.mSection}>
        <SectionHeader title="오늘의 추천 콘텐츠" />
        {c ? (
          <article className={s.mCard}>
            <div className={s.mCardThumb}>
              <Thumbnail src={contentImage(c.image) ?? ''} alt={c.title} type={c.type} duration={c.duration_label ?? undefined} radius={12} />
            </div>
            <div className={s.mCardBody}>
              <Link to={`/detail/${c.id}`} className={s.mCardTitle}>
                {c.title}
              </Link>
              <span className={s.muted} style={{ fontSize: 12 }}>
                {pickMeta(c)}
              </span>
            </div>
          </article>
        ) : (
          <PickState page={page} />
        )}
      </section>

      <Button variant="secondary" icon="calendar" block onClick={() => setShowArchive((v) => !v)}>
        {showArchive ? '아카이브 닫기' : '지난 브리핑 아카이브'}
      </Button>
      {showArchive && <ArchiveCard page={page} />}
    </div>
  );
}

export default function Briefing() {
  const page = useBriefingPage();
  return (
    <>
      <BriefingPc page={page} />
      <BriefingMobile page={page} />
    </>
  );
}
