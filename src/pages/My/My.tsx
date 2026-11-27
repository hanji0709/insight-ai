import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '../../components/layout/AppLayout';
import { Icon } from '../../components/Icon';
import { ContentCard, Eyebrow, cx } from '../../components/ui';
import { Empty, ErrorText, Loading } from '../../components/status';
import { useAuth } from '../../auth/AuthProvider';
import { firstChar } from '../../api/profile';
import { contentImage, useBookmarks, useDeleteNote, useNotes } from '../../api/contents';
import { useContentCategories, useLearningStats } from '../../api/me';
import type { NoteWithContent } from '../../api/types';
import './icons';
import s from './My.module.css';

/* ---------- Model ---------- */
type Tab = 'notes' | 'highlights' | 'bookmarks' | 'messages' | 'report';
const TAB_LABEL: Record<Tab, string> = {
  notes: '노트',
  highlights: '하이라이트',
  bookmarks: '북마크',
  messages: '저장한 메모·메시지',
  report: '월간 리포트',
};
const TABS = Object.keys(TAB_LABEL) as Tab[];

const QUICK_LINKS = [
  { to: '/course', label: '학습 경로', icon: 'book' },
  { to: '/live', label: '라이브', icon: 'my-calendar' },
  { to: '/community', label: '커뮤니티', icon: 'my-users' },
  { to: '/settings', label: '설정', icon: 'user' },
];

const OTHER = '기타';

const fmtTime = (sec: number) => {
  const m = Math.floor(sec / 60);
  return `${String(m).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
};
const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.toLocaleString('en-US', { month: 'short' }).toUpperCase()} ${d.getDate()}`;
};

/* ---------- State (shared by PC + mobile trees) ---------- */
function useMy() {
  const { profile } = useAuth();
  const [tab, setTab] = useState<Tab>('notes');
  const [topic, setTopic] = useState<string | null>(null);

  const notes = useNotes();
  const bookmarks = useBookmarks();
  const stats = useLearningStats();
  const categories = useContentCategories();
  const deleteNote = useDeleteNote();

  const categoryOf = (n: NoteWithContent) => (n.content_id && categories.data?.get(n.content_id)) || OTHER;

  const topics = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of notes.data ?? []) {
      const c = (n.content_id && categories.data?.get(n.content_id)) || OTHER;
      counts.set(c, (counts.get(c) ?? 0) + 1);
    }
    return [...counts.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
  }, [notes.data, categories.data]);

  const activeTopic = topic && topics.some((t) => t.label === topic) ? topic : null;
  const visibleNotes = (notes.data ?? []).filter((n) => !activeTopic || categoryOf(n) === activeTopic);

  const counts: Record<Tab, string> = {
    notes: notes.data ? String(notes.data.length) : '',
    highlights: '0',
    bookmarks: bookmarks.data ? String(bookmarks.data.length) : '',
    messages: '0',
    report: '',
  };

  const name = profile?.name || '회원';
  const meta = [profile?.title, profile?.industry].filter(Boolean).join(' · ');

  return { name, meta, tab, setTab, topic: activeTopic, setTopic, topics, notes, visibleNotes, bookmarks, stats, deleteNote, counts };
}
type MyState = ReturnType<typeof useMy>;

/* ---------- Shared sections ---------- */
function TopicChips({ my }: { my: MyState }) {
  if (!my.topics.length) return null;
  const total = my.notes.data?.length ?? 0;
  const chips = [{ label: '전체', value: null as string | null, count: total }, ...my.topics.map((t) => ({ label: t.label, value: t.label as string | null, count: t.count }))];
  return (
    <div className={s.topics}>
      {chips.map((t) => {
        const active = my.topic === t.value;
        return (
          <button key={t.label} type="button" aria-pressed={active ? 'true' : 'false'} className={cx(s.topic, active && s.topicActive)} onClick={() => my.setTopic(t.value)}>
            {t.label}
            <span className={s.topicCount}>{t.count}</span>
          </button>
        );
      })}
    </div>
  );
}

function NoteList({ my }: { my: MyState }) {
  if (my.notes.isLoading) return <Loading />;
  if (my.notes.error) return <ErrorText error={my.notes.error} />;
  if (!my.visibleNotes.length) return <Empty>아직 남긴 노트가 없습니다. 콘텐츠를 보며 메모를 남겨 보세요.</Empty>;
  return (
    <>
      <ErrorText error={my.deleteNote.error} />
      {my.visibleNotes.map((n) => {
        const image = contentImage(n.content?.image);
        return (
          <article key={n.id} className={s.note}>
            {image ? <img src={image} alt="" className={s.noteThumb} /> : <span className={cx(s.noteThumb, s.noteThumbEmpty)} aria-hidden="true" />}
            <div className={s.noteBody}>
              <span className={s.noteTop}>
                <Eyebrow strong>{n.position_sec !== null ? `▶ ${fmtTime(n.position_sec)}` : 'MEMO'}</Eyebrow>
                <span className={s.noteMeta}>
                  <Eyebrow style={{ fontSize: 11 }}>{fmtDate(n.created_at)}</Eyebrow>
                  <button type="button" className={s.noteDelete} disabled={my.deleteNote.isPending} onClick={() => my.deleteNote.mutate(n.id)}>
                    삭제
                  </button>
                </span>
              </span>
              <p className={s.noteText}>{n.body}</p>
              {n.content && (
                <Link to={`/detail/${n.content.id}`} className={s.noteSource}>
                  {n.content.title}
                </Link>
              )}
            </div>
          </article>
        );
      })}
    </>
  );
}

function BookmarkList({ my }: { my: MyState }) {
  const { bookmarks } = my;
  if (bookmarks.isLoading) return <Loading />;
  if (bookmarks.error) return <ErrorText error={bookmarks.error} />;
  if (!bookmarks.data?.length) return <Empty>북마크한 콘텐츠가 없습니다.</Empty>;
  return (
    <div className={s.cards}>
      {bookmarks.data.map(({ content: c }) => (
        <ContentCard
          key={c.id}
          to={`/detail/${c.id}`}
          item={{
            id: c.id,
            title: c.title,
            image: contentImage(c.image) ?? '',
            type: c.type,
            author: c.author,
            duration: c.duration_label ?? `${c.duration_min}분`,
            aiSummary: c.ai_summary,
          }}
        />
      ))}
    </div>
  );
}

function StatsPanel({ my }: { my: MyState }) {
  const { stats } = my;
  if (stats.isLoading) return <Loading />;
  if (stats.error) return <ErrorText error={stats.error} />;
  const d = stats.data;
  if (!d) return null;
  const items = [
    { label: '누적 학습', value: `${d.minutes}분` },
    { label: `${d.month.number}월 학습`, value: `${d.month.minutes}분` },
    { label: '시작한 콘텐츠', value: `${d.started}개` },
    { label: '완료한 콘텐츠', value: `${d.completed}개` },
    { label: '노트', value: `${my.notes.data?.length ?? 0}개` },
    { label: '북마크', value: `${my.bookmarks.data?.length ?? 0}개` },
  ];
  return (
    <div className={s.stats}>
      {items.map((i) => (
        <div key={i.label} className={s.stat}>
          <span className={s.statLabel}>{i.label}</span>
          <strong className={s.statValue}>{i.value}</strong>
        </div>
      ))}
    </div>
  );
}

function TabBody({ my }: { my: MyState }) {
  switch (my.tab) {
    case 'notes':
      return <NoteList my={my} />;
    case 'bookmarks':
      return <BookmarkList my={my} />;
    case 'report':
      return <StatsPanel my={my} />;
    default:
      return <Empty>{TAB_LABEL[my.tab]} 기능은 준비 중입니다.</Empty>;
  }
}

function MonthlyReport({ my }: { my: MyState }) {
  const { stats } = my;
  const d = stats.data;
  const cats = d?.month.byCategory ?? [];
  const max = cats[0]?.minutes ?? 0;
  return (
    <div className={s.report}>
      <div className={s.reportTop}>
        <Eyebrow strong color="var(--color-primary-on-dark)">
          MONTHLY REPORT{d ? ` · ${d.month.short}` : ''}
        </Eyebrow>
        <span className={s.reportBadge}>{d ? `${d.month.minutes}분 학습` : '집계 중'}</span>
      </div>
      {stats.isLoading ? (
        <Loading />
      ) : stats.error ? (
        <ErrorText error={stats.error} />
      ) : d && cats.length ? (
        <>
          <h3 className={s.reportTitle}>
            {d.month.number}월, {my.name} 님은 <span>{cats[0].category}</span>에 가장 오래 머물렀습니다
          </h3>
          <div className={s.bars}>
            {cats.slice(0, 4).map((b, i) => (
              <div key={b.category} className={s.barRow}>
                <span className={s.barLabel}>{b.category}</span>
                <span className={s.barTrack}>
                  <span className={cx(s.barFill, i === 0 && s.barFillTop)} style={{ width: `${max ? Math.max(4, Math.round((b.minutes / max) * 100)) : 0}%` }} />
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <h3 className={s.reportTitle}>
          {d ? `${d.month.number}월` : '이번 달'} 학습 기록이 아직 없습니다. <span>콘텐츠를 시청</span>하면 리포트가 채워집니다
        </h3>
      )}
      {d && (
        <span className={s.reportStats}>
          누적 {d.minutes}분 · 완료 {d.completed}개 · 노트 {my.notes.data?.length ?? 0}개
        </span>
      )}
      <button type="button" className={s.reportLink} onClick={() => my.setTab('report')}>
        리포트 자세히 보기
        <Icon name="chevronRight" size={14} strokeWidth={2} color="var(--color-primary-on-dark)" />
      </button>
    </div>
  );
}

function AiOrganizedLabel() {
  return (
    <span className={s.aiLabel}>
      <Icon name="spark" size={16} strokeWidth={2} color="var(--color-primary)" />
      AI가 주제별로 정리했어요
    </span>
  );
}

/* ---------- PC ---------- */
function MyPc({ my }: { my: MyState }) {
  return (
    <Container className={cx(s.page, 'pc-only')}>
      <div className={s.profile}>
        <span className={s.profileAvatar}>{firstChar(my.name)}</span>
        <div className={s.profileText}>
          <h1>마이 인사이트</h1>
          <span>{[my.name, my.meta].filter(Boolean).join(' · ')}</span>
        </div>
      </div>

      <div className={s.layout}>
        <nav aria-label="마이 인사이트 메뉴" className={s.menu}>
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={cx(s.menuItem, my.tab === t && s.menuItemActive)}
              aria-current={my.tab === t ? 'page' : undefined}
              onClick={() => my.setTab(t)}
            >
              {TAB_LABEL[t]}
              <span className={s.menuCount}>{my.counts[t]}</span>
            </button>
          ))}
          <Link to="/settings" className={s.menuSettings}>
            <Icon name="user" size={16} color="var(--color-text-muted)" />
            설정
          </Link>
        </nav>

        <section className={s.notes} aria-label={TAB_LABEL[my.tab]}>
          {my.tab === 'notes' && (
            <div className={s.notesHead}>
              <AiOrganizedLabel />
              <TopicChips my={my} />
            </div>
          )}
          <TabBody my={my} />
        </section>

        <aside className={s.side}>
          <MonthlyReport my={my} />
        </aside>
      </div>
    </Container>
  );
}

/* ---------- Mobile ---------- */
function MyMobile({ my }: { my: MyState }) {
  return (
    <div className={cx(s.mPage, 'm-only')}>
      <div className={s.mProfile}>
        <span className={s.mProfileAvatar}>{firstChar(my.name)}</span>
        <div className={s.mProfileText}>
          <span className={s.mProfileName}>{my.name} 님</span>
          {my.meta && <span className={s.mProfileMeta}>{my.meta}</span>}
        </div>
      </div>

      <div className={s.quick}>
        {QUICK_LINKS.map((q) => (
          <Link key={q.to} to={q.to} className={s.quickItem}>
            <Icon name={q.icon} size={22} strokeWidth={2} color="var(--color-primary)" />
            {q.label}
          </Link>
        ))}
      </div>

      <section className={s.mSection}>
        <h2 className={s.mSectionTitle}>마이 인사이트</h2>
        <div className={s.tabs} role="tablist" aria-label="마이 인사이트 메뉴">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={my.tab === t ? 'true' : 'false'}
              className={cx(s.tab, my.tab === t && s.tabActive)}
              onClick={() => my.setTab(t)}
            >
              {TAB_LABEL[t]}
            </button>
          ))}
        </div>
        {my.tab === 'notes' && <TopicChips my={my} />}
        <TabBody my={my} />
      </section>

      <MonthlyReport my={my} />
    </div>
  );
}

export default function My() {
  const my = useMy();
  return (
    <>
      <MyPc my={my} />
      <MyMobile my={my} />
    </>
  );
}
