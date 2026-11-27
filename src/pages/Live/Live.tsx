import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '../../components/layout/AppLayout';
import { useMobileChrome } from '../../components/layout/chrome';
import { Icon } from '../../components/Icon';
import { Button, ContentCard, Eyebrow, IconButton, SectionHeader, Thumbnail, cx, type ContentItem } from '../../components/ui';
import { Empty, ErrorText, Loading } from '../../components/status';
import { downloadIcs, formatLive, useLiveSessions, useToggleLiveRegistration } from '../../api/live';
import { contentImage } from '../../api/contents';
import { useContentsByIds } from '../../api/learning-extra';
import type { Content, LiveSessionWithState } from '../../api/types';
import './icons';
import s from './Live.module.css';

/* ---------- Helpers ---------- */
type Session = LiveSessionWithState;
type Replay = ContentItem & { role?: string; to: string };

const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAY_MS = 86_400_000;

const pad = (n: number) => String(n).padStart(2, '0');
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date, b: Date) => startOfDay(a).getTime() === startOfDay(b).getTime();
const enDow = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
const clip = (t: string, n = 10) => (t.length > n ? `${t.slice(0, n)}…` : t);
const speakerLabel = (x: Session) => (x.speaker_role ? `${x.speaker} ${x.speaker_role}` : x.speaker);

function dDayLabel(iso: string) {
  const days = Math.round((startOfDay(new Date(iso)).getTime() - startOfDay(new Date()).getTime()) / DAY_MS);
  return days <= 0 ? 'D-DAY' : `D-${days}`;
}

function heroMeta(x: Session, mobile?: boolean) {
  const f = formatLive(x.starts_at);
  const d = f.date;
  if (mobile) return `${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${f.dow} ${f.time} · ${speakerLabel(x)}`;
  const weekday = d.toLocaleDateString('ko-KR', { weekday: 'long' });
  const parts = [`${d.getMonth() + 1}월 ${d.getDate()}일 ${weekday} ${f.time}`, speakerLabel(x), x.description];
  return parts.filter(Boolean).join(' · ');
}

const toReplay = (x: Session, content: Content | undefined): Replay => ({
  id: x.id,
  title: x.title,
  image: contentImage(content?.image ?? x.image) ?? '',
  type: content?.type ?? '영상',
  author: x.speaker,
  role: x.speaker_role ?? undefined,
  duration: content?.duration_label ?? `${x.duration_min}분`,
  to: `/detail/${x.replay_content_id}`,
});

/* ---------- Page state (shared by PC + mobile trees) ---------- */
function useLive() {
  const upcoming = useLiveSessions('upcoming');
  const past = useLiveSessions('past');
  const all = useLiveSessions('all');
  const toggle = useToggleLiveRegistration();

  const featured = useMemo(() => {
    const rows = upcoming.data ?? [];
    return rows.find((x) => x.is_best) ?? rows[0] ?? null;
  }, [upcoming.data]);

  const replaySessions = useMemo(() => (past.data ?? []).filter((x) => !!x.replay_content_id), [past.data]);
  const replayContents = useContentsByIds(replaySessions.map((x) => x.replay_content_id!));
  const replays = useMemo(
    () => replaySessions.map((x) => toReplay(x, replayContents.data?.get(x.replay_content_id!))),
    [replaySessions, replayContents.data],
  );

  return {
    upcoming,
    past,
    all,
    featured,
    replays,
    toggleError: toggle.error,
    register: (x: Session) => toggle.mutate({ sessionId: x.id, registered: x.registered }),
    isPending: (x: Session) => toggle.isPending && toggle.variables?.sessionId === x.id,
  };
}
type LiveState = ReturnType<typeof useLive>;

function QueryState({ query, empty }: { query: { isLoading: boolean; error: unknown }; empty: string }) {
  if (query.isLoading) return <Loading />;
  if (query.error) return <ErrorText error={query.error} />;
  return <Empty>{empty}</Empty>;
}

/* ---------- Shared sections ---------- */
function NextLiveHero({ live, session, mobile }: { live: LiveState; session: Session | null; mobile?: boolean }) {
  if (!session) return <QueryState query={live.upcoming} empty="예정된 라이브가 없습니다." />;
  const registerBtn = (
    <Button
      variant={session.registered ? 'soft' : 'primary'}
      size={mobile ? 'md' : 'lg'}
      icon={session.registered ? 'live-check' : undefined}
      block={mobile}
      loading={live.isPending(session)}
      onClick={() => live.register(session)}
    >
      {session.registered ? '신청 완료' : '신청하기'}
    </Button>
  );
  return (
    <section aria-label="다음 라이브" className={s.hero}>
      <div className={s.heroInfo}>
        <span className={s.live}>
          <span className={s.liveDot} />
          <Eyebrow color="var(--color-primary-on-dark)" style={{ fontWeight: 600, fontSize: mobile ? 11 : 12 }}>
            NEXT LIVE · {dDayLabel(session.starts_at)}
          </Eyebrow>
        </span>
        <h2 className={s.heroTitle}>{session.title}</h2>
        <span className={s.heroMeta}>{heroMeta(session, mobile)}</span>
      </div>
      {mobile ? (
        registerBtn
      ) : (
        <div className={s.heroActions}>
          {registerBtn}
          <Button variant="ghostDark" icon="live-calendar" onClick={() => downloadIcs(session)}>
            캘린더에 추가
          </Button>
        </div>
      )}
    </section>
  );
}

function SessionCard({ live, session }: { live: LiveState; session: Session }) {
  const f = formatLive(session.starts_at);
  return (
    <article className={s.session}>
      <div className={s.dateBox}>
        <Eyebrow color="var(--color-text-on-dark-muted)" style={{ fontSize: 10, fontWeight: 600 }}>
          {f.mon}
        </Eyebrow>
        <strong>{f.day}</strong>
      </div>
      <div className={s.sessionInfo}>
        <Eyebrow strong>{`${enDow(f.date)} ${f.time}`}</Eyebrow>
        <span className={s.sessionTitle}>{session.title}</span>
        <span className={s.sub}>{speakerLabel(session)}</span>
      </div>
      {session.registered ? (
        <Button variant="soft" size="md" icon="live-check" loading={live.isPending(session)} onClick={() => live.register(session)}>
          신청 완료
        </Button>
      ) : (
        <Button variant="dark" size="md" loading={live.isPending(session)} onClick={() => live.register(session)}>
          신청
        </Button>
      )}
    </article>
  );
}

/* ---------- PC-only sections ---------- */
function Calendar({ live }: { live: LiveState }) {
  const [picked, setPicked] = useState<Date | null>(null);
  const next = live.upcoming.data?.[0];
  const base = next ? new Date(next.starts_at) : new Date();
  const month = picked ?? new Date(base.getFullYear(), base.getMonth(), 1);
  const y = month.getFullYear();
  const m = month.getMonth();

  const cells = useMemo(() => {
    const lead = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    const list: (number | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
    while (list.length % 7) list.push(null);
    return list;
  }, [y, m]);

  const events = useMemo(() => {
    const map: Record<number, string> = {};
    for (const x of live.all.data ?? []) {
      const d = new Date(x.starts_at);
      if (d.getFullYear() === y && d.getMonth() === m && !map[d.getDate()]) map[d.getDate()] = clip(x.title);
    }
    return map;
  }, [live.all.data, y, m]);

  return (
    <section aria-label="라이브 캘린더" className={s.calendar}>
      <div className={s.calHead}>
        <h2 className={s.calTitle}>
          {y}년 {m + 1}월
        </h2>
        <div className={s.calNav}>
          <IconButton icon="chevronLeft" label="이전 달" onClick={() => setPicked(new Date(y, m - 1, 1))} />
          <IconButton icon="chevronRight" label="다음 달" onClick={() => setPicked(new Date(y, m + 1, 1))} />
        </div>
      </div>
      {live.all.isLoading ? (
        <Loading />
      ) : live.all.error ? (
        <ErrorText error={live.all.error} />
      ) : (
        <div className={s.calGrid}>
          {DOW.map((d) => (
            <span key={d} className={s.dow}>
              {d}
            </span>
          ))}
          {cells.map((day, i) =>
            day === null ? (
              <span key={`e${i}`} />
            ) : (
              <span key={day} className={cx(s.day, events[day] && s.dayEvent)}>
                <span className={s.dayNo}>{day}</span>
                {events[day] && <span className={s.dayTitle}>{events[day]}</span>}
              </span>
            ),
          )}
        </div>
      )}
    </section>
  );
}

function UpcomingList({ live, exclude }: { live: LiveState; exclude?: string }) {
  const rows = (live.upcoming.data ?? []).filter((x) => x.id !== exclude);
  if (!rows.length) return <QueryState query={live.upcoming} empty="예정된 세션이 없습니다." />;
  return (
    <>
      {rows.map((session) => (
        <SessionCard key={session.id} live={live} session={session} />
      ))}
    </>
  );
}

/* ---------- Mobile-only pieces ---------- */
function ListCard({ item }: { item: Replay }) {
  return (
    <article className={s.listCard}>
      <div className={s.listThumb}>
        <Thumbnail src={item.image} alt={item.title} type={item.type} duration={item.duration} radius={12} />
      </div>
      <div className={s.listBody}>
        <Link to={item.to} className={s.listTitle}>
          {item.title}
        </Link>
        <span className={s.sub}>{item.role ? `${item.author} · ${item.role}` : item.author}</span>
      </div>
    </article>
  );
}

function WeekStrip({ live, selected, onSelect }: { live: LiveState; selected: Date; onSelect: (d: Date) => void }) {
  const week = useMemo(() => {
    const start = startOfDay(selected);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }, [selected]);
  const hasSession = (d: Date) => (live.all.data ?? []).some((x) => sameDay(new Date(x.starts_at), d));

  return (
    <div className={s.week}>
      {week.map((d) => {
        const on = sameDay(d, selected);
        return (
          <button
            key={d.getTime()}
            type="button"
            aria-pressed={on}
            className={cx(s.weekDay, on && s.weekOn)}
            onClick={() => onSelect(d)}
          >
            <span className={s.weekDow}>{DOW[d.getDay()]}</span>
            <span className={s.weekNo}>{d.getDate()}</span>
            {hasSession(d) && <span className={s.weekDot} />}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- PC ---------- */
function LivePc({ live }: { live: LiveState }) {
  const [view, setView] = useState<'calendar' | 'list'>('calendar');
  return (
    <Container className={cx(s.page, 'pc-only')}>
      <div className={s.head}>
        <div className={s.headText}>
          <Eyebrow strong style={{ fontSize: 12 }}>
            LIVE SESSION
          </Eyebrow>
          <h1 className={s.title}>전문가 라이브</h1>
        </div>
        <div role="group" aria-label="보기 전환" className={s.toggle}>
          <button
            type="button"
            aria-pressed={view === 'calendar'}
            className={cx(s.toggleBtn, view === 'calendar' && s.toggleOn)}
            onClick={() => setView('calendar')}
          >
            <Icon name="live-calendar" size={15} strokeWidth={2} color={view === 'calendar' ? '#FFFFFF' : 'currentColor'} />
            캘린더
          </button>
          <button
            type="button"
            aria-pressed={view === 'list'}
            className={cx(s.toggleBtn, view === 'list' && s.toggleOn)}
            onClick={() => setView('list')}
          >
            리스트
          </button>
        </div>
      </div>

      <NextLiveHero live={live} session={live.featured} />
      <ErrorText error={live.toggleError} />

      <div className={s.body}>
        {view === 'calendar' && <Calendar live={live} />}
        <aside aria-label="예정된 세션" className={s.aside}>
          <h2 className={s.asideTitle}>예정된 세션</h2>
          <UpcomingList live={live} />
        </aside>
      </div>

      <section className={s.section}>
        <SectionHeader title="지난 세션 다시보기" moreTo="/library" moreLabel="전체 보기" />
        {live.replays.length ? (
          <div className={s.grid}>
            {live.replays.map((r) => (
              <ContentCard key={r.id} item={r} meta={`${r.author} · 다시보기`} to={r.to} />
            ))}
          </div>
        ) : (
          <QueryState query={live.past} empty="다시보기할 세션이 없습니다." />
        )}
      </section>
    </Container>
  );
}

/* ---------- Mobile ---------- */
function LiveMobile({ live }: { live: LiveState }) {
  const [picked, setPicked] = useState<Date | null>(null);
  const selected = picked ?? (live.featured ? new Date(live.featured.starts_at) : new Date());
  const heroSession =
    (picked && live.upcoming.data?.find((x) => sameDay(new Date(x.starts_at), picked))) || live.featured;

  return (
    <div className="m-only">
      <header className={s.mHeader}>
        <div className={s.mHeaderLeft}>
          <Link to="/" aria-label="뒤로" className={s.backBtn}>
            <Icon name="chevronLeft" size={22} />
          </Link>
          <span className={s.mHeaderTitle}>라이브</span>
        </div>
        <div className={s.mHeaderActions}>
          <IconButton icon="search" label="검색" />
          <IconButton icon="bell" label="알림" dot />
        </div>
      </header>

      <div className={s.page}>
        <WeekStrip live={live} selected={selected} onSelect={setPicked} />

        <NextLiveHero live={live} session={heroSession} mobile />
        <ErrorText error={live.toggleError} />

        <section className={s.section}>
          <SectionHeader title="예정된 세션" />
          <UpcomingList live={live} exclude={heroSession?.id} />
        </section>

        <section className={s.section}>
          <SectionHeader title="다시보기" moreTo="/library" moreLabel="전체" />
          {live.replays.length ? (
            live.replays.slice(0, 2).map((r) => <ListCard key={r.id} item={r} />)
          ) : (
            <QueryState query={live.past} empty="다시보기할 세션이 없습니다." />
          )}
        </section>
      </div>
    </div>
  );
}

export default function Live() {
  useMobileChrome({ mobileHeader: false });
  const live = useLive();
  return (
    <>
      <LivePc live={live} />
      <LiveMobile live={live} />
    </>
  );
}
