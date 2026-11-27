import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Container } from '../../components/layout/AppLayout';
import { useMobileChrome } from '../../components/layout/chrome';
import { Icon } from '../../components/Icon';
import { Button, Chip, ContentCard, Eyebrow, IconButton, SectionHeader, Thumbnail, cx, type ContentItem } from '../../components/ui';
import { Empty, ErrorText, Loading } from '../../components/status';
import {
  contentImage,
  useAddNote,
  useContent,
  useContents,
  useContinueWatching,
  useDeleteNote,
  useIsBookmarked,
  useNotes,
  useProgress,
  useRelatedContents,
  useSaveProgress,
  useToggleBookmark,
} from '../../api/contents';
import type { Content } from '../../api/types';
import './icons';
import s from './Detail.module.css';

/* ---------- Helpers ---------- */
const SUMMARY_TABS = ['요약', '핵심 포인트', '챕터', '스크립트', '적용 질문'] as const;
type SummaryTab = (typeof SUMMARY_TABS)[number];

/** '08:12' / '1:02:03' → seconds. */
const parseTime = (t: string) => t.split(':').reduce((acc, n) => acc * 60 + (Number(n) || 0), 0);
const fmtTime = (sec: number) => {
  const v = Math.max(0, Math.floor(sec));
  const h = Math.floor(v / 3600);
  const m = Math.floor((v % 3600) / 60);
  const ss = String(v % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${String(m).padStart(2, '0')}:${ss}`;
};
/** Total length in seconds: 'mm:ss' labels are exact, otherwise fall back to duration_min. */
const totalSeconds = (c: Content) =>
  c.duration_label && /^\d+(:\d{1,2})+$/.test(c.duration_label) ? parseTime(c.duration_label) : Math.max(60, c.duration_min * 60);

type RelatedItem = ContentItem & { role?: string };
const toItem = (c: Content): RelatedItem => ({
  id: c.id,
  title: c.title,
  image: contentImage(c.image) ?? '',
  type: c.type,
  author: c.author,
  role: c.author_role ?? undefined,
  duration: c.duration_label ?? `${c.duration_min}분`,
  aiSummary: c.ai_summary,
});

const resetBtn = { border: 'none', background: 'none', padding: 0, cursor: 'pointer' } as const;

/* ---------- Player state (simulated playback, persisted via content_progress) ---------- */
type ChapterView = { time: string; title: string; start: number; weight: number; state: 'done' | 'current' | 'todo'; fill?: number };

function usePlayer(content: Content) {
  const total = totalSeconds(content);
  const progress = useProgress(content.id);
  const save = useSaveProgress();
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  const synced = useRef<string | null>(null);
  const posRef = useRef(0);
  posRef.current = pos;

  // Take the saved position once per content (afterwards local state is the source of truth).
  useEffect(() => {
    if (synced.current === content.id || progress.isLoading) return;
    synced.current = content.id;
    const p = progress.data;
    setPos(p ? (p.position_sec > 0 ? p.position_sec : Math.round((p.progress / 100) * total)) : 0);
  }, [content.id, progress.isLoading, progress.data, total]);

  const { mutate } = save;
  const persist = useCallback(
    (sec: number) => mutate({ contentId: content.id, progress: (sec / total) * 100, positionSec: Math.round(sec) }),
    [mutate, content.id, total],
  );

  // Tick while playing.
  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setPos((p) => Math.min(total, p + 1)), 1000);
    return () => window.clearInterval(t);
  }, [playing, total]);

  // Persist every 15 s of playback and when reaching the end.
  useEffect(() => {
    if (!playing) return;
    if (pos >= total) {
      setPlaying(false);
      persist(total);
    } else if (pos > 0 && Math.floor(pos) % 15 === 0) persist(pos);
  }, [pos, playing, total, persist]);

  // Persist when leaving the page mid-playback.
  const playingRef = useRef(playing);
  playingRef.current = playing;
  useEffect(
    () => () => {
      if (playingRef.current) persist(posRef.current);
    },
    [persist],
  );

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      persist(pos);
    } else {
      const start = pos >= total ? 0 : pos;
      setPos(start);
      setPlaying(true);
      persist(Math.max(start, 1)); // marks the content as started (이어보기)
    }
  };

  const seek = (sec: number) => {
    const v = Math.max(0, Math.min(total, sec));
    setPos(v);
    persist(v);
  };

  const chapters: ChapterView[] = content.chapters.map((c, i) => {
    const start = parseTime(c.time);
    const end = i + 1 < content.chapters.length ? parseTime(content.chapters[i + 1].time) : total;
    const len = Math.max(1, end - start);
    const state = pos >= end ? 'done' : pos >= start ? 'current' : 'todo';
    return {
      time: c.time,
      title: c.title,
      start,
      weight: len,
      state,
      fill: state === 'current' ? Math.round(((pos - start) / len) * 100) : undefined,
    };
  });

  return {
    total,
    pos,
    percent: Math.min(100, (pos / total) * 100),
    playing,
    togglePlay,
    seek,
    chapters,
    saveError: save.error,
  };
}
type Player = ReturnType<typeof usePlayer>;

/* ---------- Shared sections ---------- */
function VideoHero({ content, player }: { content: Content; player: Player }) {
  return (
    <div className={s.video}>
      <img src={contentImage(content.image)} alt={content.title} />
      <div className={s.videoCenter}>
        <button type="button" aria-label={player.playing ? '일시정지' : '재생'} className={s.videoPlay} onClick={player.togglePlay}>
          {player.playing ? (
            <Icon name="detail-pause" size={30} strokeWidth={3} color="#FFFFFF" />
          ) : (
            <Icon name="play" size={30} strokeWidth={1.5} color="#FFFFFF" filled />
          )}
        </button>
      </div>
      <span className={s.videoType}>
        <Chip variant="glass">{content.type}</Chip>
      </span>
      <span className={s.videoTime}>
        {fmtTime(player.pos)} / {fmtTime(player.total)}
      </span>
      <div className={s.videoProgress}>
        <div style={{ width: `${player.percent}%` }} />
      </div>
    </div>
  );
}

function ChapterBar({ player }: { player: Player }) {
  if (!player.chapters.length) return null;
  return (
    <div aria-label="챕터" className={s.chapters}>
      {player.chapters.map((c) => (
        <button
          key={c.time}
          type="button"
          className={cx(s.chapter, c.state === 'current' && s.chapterCurrent)}
          style={{ flex: `${c.weight} 1 0` }}
          onClick={() => player.seek(c.start)}
        >
          <span className={cx(s.chapterBar, s[`chapterBar-${c.state}`])}>{c.fill !== undefined && <span style={{ width: `${c.fill}%` }} />}</span>
          <span className={s.chapterText}>
            <span className={s.chapterTime}>{c.time}</span>
            <span className={s.chapterTitle}>{c.title}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function ViewToggle({ full, onChange }: { full: boolean; onChange: (full: boolean) => void }) {
  return (
    <div role="group" aria-label="보기 모드" className={s.toggle}>
      <button type="button" aria-pressed={!full} className={cx(s.toggleBtn, !full && s.toggleBtnOn)} onClick={() => onChange(false)}>
        <Icon name="spark" size={14} strokeWidth={2} color="var(--color-primary)" />
        3분 요약
      </button>
      <button type="button" aria-pressed={full} className={cx(s.toggleBtn, full && s.toggleBtnOn)} onClick={() => onChange(true)}>
        전체 보기
      </button>
    </div>
  );
}

function PointList({ items }: { items: string[] }) {
  return (
    <ol className={s.points}>
      {items.map((p, i) => (
        <li key={`${i}-${p}`}>
          <span className={s.pointNo}>{i + 1}</span>
          <span className={s.pointText}>{p}</span>
        </li>
      ))}
    </ol>
  );
}

function TabBody({ tab, content, player }: { tab: SummaryTab; content: Content; player: Player }) {
  const summaryLines = (content.summary ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
  switch (tab) {
    case '요약':
      return summaryLines.length ? <PointList items={summaryLines} /> : <Empty>AI 요약을 준비하고 있습니다.</Empty>;
    case '핵심 포인트':
      return content.key_points.length ? <PointList items={content.key_points} /> : <Empty>핵심 포인트가 아직 없습니다.</Empty>;
    case '챕터':
      return player.chapters.length ? (
        <ol className={s.points}>
          {player.chapters.map((c, i) => (
            <li key={c.time}>
              <span className={s.pointNo}>{i + 1}</span>
              <button type="button" className={s.pointText} style={{ ...resetBtn, textAlign: 'left' }} onClick={() => player.seek(c.start)}>
                <span className={s.hlTime}>{c.time}</span> {c.title}
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <Empty>챕터 정보가 없는 콘텐츠입니다.</Empty>
      );
    case '스크립트':
      return <Empty>스크립트는 준비 중입니다.</Empty>;
    case '적용 질문':
      return (
        <Empty
          action={
            <Button variant="soft" size="md" icon="spark" to="/ai">
              AI에게 질문하기
            </Button>
          }
        >
          이 콘텐츠를 우리 회사 상황에 적용해 보고 싶다면 AI에게 물어보세요.
        </Empty>
      );
  }
}

function SummaryCard({ content, player, mobile }: { content: Content; player: Player; mobile?: boolean }) {
  const [tab, setTab] = useState<SummaryTab>('요약');
  const [full, setFull] = useState(false);
  const toggle = <ViewToggle full={full} onChange={setFull} />;
  return (
    <section className={s.summary}>
      <div className={s.summaryHead}>
        <span className={s.summaryTitle}>
          <span className={s.summaryIcon}>
            <Icon name="spark" size={mobile ? 14 : 16} strokeWidth={2} color="#FFFFFF" />
          </span>
          <h2>AI 인사이트 요약</h2>
        </span>
        {!mobile && toggle}
      </div>
      {mobile && toggle}
      {full ? (
        <>
          <TabBody tab="요약" content={content} player={player} />
          {content.key_points.length > 0 && <TabBody tab="핵심 포인트" content={content} player={player} />}
          {player.chapters.length > 0 && <TabBody tab="챕터" content={content} player={player} />}
        </>
      ) : (
        <>
          <div role="tablist" aria-label="AI 요약" className={s.tabs}>
            {SUMMARY_TABS.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={t === tab} className={cx(s.tab, t === tab && s.tabActive)} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
          <TabBody tab={tab} content={content} player={player} />
        </>
      )}
    </section>
  );
}

function NotesPanel({ content, player }: { content: Content; player: Player }) {
  const navigate = useNavigate();
  const notes = useNotes(content.id);
  const addNote = useAddNote();
  const deleteNote = useDeleteNote();
  const [body, setBody] = useState('');

  const submit = () => {
    if (!body.trim()) return;
    addNote.mutate({ contentId: content.id, body, positionSec: Math.round(player.pos) }, { onSuccess: () => setBody('') });
  };

  const list = notes.data ?? [];
  return (
    <aside className={s.notes} id="detail-notes">
      <div role="tablist" aria-label="노트와 질문" className={s.segTabs}>
        <button type="button" role="tab" aria-selected="true" className={cx(s.segTab, s.segTabOn)}>
          <Icon name="note" size={16} color="var(--color-text)" />
          노트
        </button>
        <button type="button" role="tab" aria-selected="false" className={s.segTab} onClick={() => navigate('/ai')}>
          <Icon name="spark" size={16} color="var(--color-text-muted)" />
          질문하기
        </button>
      </div>
      <div className={s.between}>
        <Eyebrow strong style={{ color: 'var(--color-text-muted)' }}>
          MY NOTES
        </Eyebrow>
        <Eyebrow strong style={{ color: 'var(--color-text-muted)' }}>
          MEMO {list.length}
        </Eyebrow>
      </div>
      {notes.isLoading ? (
        <Loading minHeight={80} />
      ) : notes.error ? (
        <ErrorText error={notes.error} />
      ) : !list.length ? (
        <Empty>아직 남긴 메모가 없습니다.</Empty>
      ) : (
        <ul className={s.highlights}>
          {list.map((n) => (
            <li key={n.id}>
              <span className={s.between}>
                {n.position_sec !== null ? (
                  <button type="button" className={s.hlTime} style={resetBtn} onClick={() => player.seek(n.position_sec ?? 0)}>
                    <Icon name="play" size={10} strokeWidth={1.5} color="var(--color-primary-strong)" filled />
                    {fmtTime(n.position_sec)}
                  </button>
                ) : (
                  <span className={s.hlTime}>MEMO</span>
                )}
                <button
                  type="button"
                  className={s.hlLabel}
                  style={resetBtn}
                  disabled={deleteNote.isPending}
                  onClick={() => deleteNote.mutate(n.id)}
                >
                  삭제
                </button>
              </span>
              <span className={s.hlText}>{n.body}</span>
            </li>
          ))}
        </ul>
      )}
      <label className={s.memo}>
        <span className={s.memoLabel}>
          메모 남기기 <span className={s.memoAt}>@ {fmtTime(player.pos)}</span>
        </span>
        <textarea rows={4} placeholder="이 구간에 대한 생각을 기록하세요" value={body} onChange={(e) => setBody(e.target.value)} />
      </label>
      <ErrorText error={addNote.error ?? deleteNote.error} />
      <div className={s.memoActions}>
        <Button size="md" onClick={submit} disabled={!body.trim()} loading={addNote.isPending}>
          저장
        </Button>
      </div>
    </aside>
  );
}

function useBookmark(contentId: string) {
  const bookmarked = useIsBookmarked(contentId);
  const toggle = useToggleBookmark();
  return {
    bookmarked,
    pending: toggle.isPending,
    error: toggle.error,
    toggle: () => toggle.mutate({ contentId, bookmarked }),
  };
}

function useShare(content: Content) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: content.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* user cancelled */
    }
  };
  return { copied, share: () => void share() };
}

const metaLine = (c: Content, withType: boolean) =>
  [c.author_role, `${withType ? `${c.type} ` : ''}${c.duration_min}분`].filter(Boolean).join(' · ');

function Related({ content, mobile }: { content: Content; mobile?: boolean }) {
  const related = useRelatedContents(content, 3);
  const items = (related.data ?? []).map(toItem);
  const body = related.isLoading ? (
    <Loading />
  ) : related.error ? (
    <ErrorText error={related.error} />
  ) : !items.length ? (
    <Empty>관련 콘텐츠가 없습니다.</Empty>
  ) : null;

  if (mobile) {
    return (
      <section className={s.related}>
        <SectionHeader title="관련 콘텐츠" />
        {body ??
          items.slice(0, 2).map((r) => (
            <article key={r.id} className={s.mCard}>
              <div className={s.mCardThumb}>
                <Thumbnail src={r.image} alt={r.title} type={r.type} duration={r.duration} radius={12} />
              </div>
              <div className={s.mCardBody}>
                <Link to={`/detail/${r.id}`} className={s.mCardTitle}>
                  {r.title}
                </Link>
                <span className={s.muted}>{r.role ? `${r.author} · ${r.role}` : r.author}</span>
              </div>
            </article>
          ))}
      </section>
    );
  }
  return (
    <section className={s.related}>
      <SectionHeader title="관련 콘텐츠" moreTo="/library" />
      {body ?? (
        <div className={s.relatedGrid}>
          {items.map((r) => (
            <ContentCard
              key={r.id}
              item={r}
              to={`/detail/${r.id}`}
              meta={[r.author, r.role, r.duration].filter(Boolean).join(' · ')}
            />
          ))}
        </div>
      )}
    </section>
  );
}

const tagsOf = (c: Content) => (c.tags.length ? c.tags : [c.category]);

/* ---------- PC ---------- */
function DetailPc({ content, player }: { content: Content; player: Player }) {
  const bm = useBookmark(content.id);
  const sh = useShare(content);
  return (
    <Container className={cx(s.page, 'pc-only')}>
      <nav aria-label="현재 위치" className={s.crumbs}>
        <Link to="/library">라이브러리</Link>
        <Icon name="chevronRight" size={14} color="var(--color-text-muted)" />
        <Link to="/library">{content.category}</Link>
        <Icon name="chevronRight" size={14} color="var(--color-text-muted)" />
        <span aria-current="page">{content.type}</span>
      </nav>
      <div className={s.row}>
        <div className={s.main}>
          <VideoHero content={content} player={player} />
          <ChapterBar player={player} />
          <ErrorText error={player.saveError} />
          <div className={s.info}>
            <div className={s.tags}>
              {tagsOf(content).map((t) => (
                <Chip key={t}>{t}</Chip>
              ))}
            </div>
            <h1 className={s.title}>{content.title}</h1>
            <div className={s.authorRow}>
              <div className={s.author}>
                <span className={s.avatar}>{content.author.slice(0, 1)}</span>
                <div className={s.authorText}>
                  <span className={s.authorName}>{content.author}</span>
                  <span className={s.muted}>{metaLine(content, true)}</span>
                </div>
              </div>
              <div className={s.authorActions}>
                <Button variant={bm.bookmarked ? 'soft' : 'secondary'} size="md" icon="bookmark" onClick={bm.toggle} loading={bm.pending}>
                  {bm.bookmarked ? '북마크됨' : '북마크'}
                </Button>
                <Button variant="dark" size="md" icon="share" onClick={sh.share}>
                  {sh.copied ? '링크 복사됨' : '팀에 공유하기'}
                </Button>
              </div>
            </div>
            <ErrorText error={bm.error} />
          </div>
          <SummaryCard content={content} player={player} />
          <Related content={content} />
        </div>
        <NotesPanel content={content} player={player} />
      </div>
    </Container>
  );
}

/* ---------- Mobile ---------- */
function DetailMobile({ content, player }: { content: Content; player: Player }) {
  const navigate = useNavigate();
  const bm = useBookmark(content.id);
  const sh = useShare(content);
  const [notesOpen, setNotesOpen] = useState(false);
  const notesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (notesOpen) notesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [notesOpen]);

  return (
    <div className={cx(s.mWrap, 'm-only')}>
      <header className={s.mHeader}>
        <div className={s.mHeaderLeft}>
          <Link to="/" aria-label="뒤로" className={s.backBtn}>
            <Icon name="chevronLeft" size={22} color="var(--color-text)" />
          </Link>
          <span className={s.mHeaderTitle}>콘텐츠</span>
        </div>
        <div className={s.mHeaderActions}>
          <IconButton icon="search" label="검색" onClick={() => navigate('/library')} />
          <IconButton icon="bell" label="알림" dot />
        </div>
      </header>

      <div className={s.page}>
        <VideoHero content={content} player={player} />
        {player.chapters.length > 0 && (
          <div className={s.mChapters}>
            {player.chapters.map((c) => (
              <button
                key={c.time}
                type="button"
                className={cx(s.mChapter, c.state === 'current' && s.mChapterOn)}
                onClick={() => player.seek(c.start)}
              >
                <span className={s.mChapterTime}>{c.time}</span>
                {c.title}
              </button>
            ))}
          </div>
        )}

        <div className={s.info}>
          <div className={s.tags}>
            {tagsOf(content)
              .slice(0, 2)
              .map((t) => (
                <Chip key={t}>{t}</Chip>
              ))}
          </div>
          <h1 className={s.title}>{content.title}</h1>
          <div className={s.authorRow}>
            <div className={s.author}>
              <span className={s.avatar}>{content.author.slice(0, 1)}</span>
              <span className={s.authorText}>
                <span className={s.authorName}>{content.author}</span>
                <span className={s.muted}>{metaLine(content, false)}</span>
              </span>
            </div>
            <button
              type="button"
              aria-label={bm.bookmarked ? '북마크 해제' : '북마크'}
              aria-pressed={bm.bookmarked}
              className={s.bookmarkBtn}
              onClick={bm.toggle}
              disabled={bm.pending}
            >
              <Icon
                name="bookmark"
                size={20}
                color={bm.bookmarked ? 'var(--color-primary)' : 'var(--color-text)'}
                filled={bm.bookmarked}
              />
            </button>
          </div>
          <ErrorText error={bm.error ?? player.saveError} />
        </div>

        <SummaryCard content={content} player={player} mobile />

        {notesOpen && (
          <div ref={notesRef}>
            <NotesPanel content={content} player={player} />
          </div>
        )}

        <Related content={content} mobile />
      </div>

      <div className={s.mActionBar}>
        <Button variant={notesOpen ? 'soft' : 'secondary'} size="md" icon="note" block onClick={() => setNotesOpen((v) => !v)}>
          노트
        </Button>
        <Button variant="soft" size="md" icon="spark" to="/ai" block>
          질문하기
        </Button>
        <Button variant="dark" size="md" icon="share" block onClick={sh.share}>
          {sh.copied ? '복사됨' : '공유'}
        </Button>
      </div>
    </div>
  );
}

/* ---------- Page states ---------- */
function StateFrame({ children }: { children: ReactNode }) {
  return <Container className={s.page}>{children}</Container>;
}

/** /detail without an id → most recent 이어보기 item, else the newest content. */
function DetailRedirect() {
  const cont = useContinueWatching(1);
  const latest = useContents({ limit: 1 });
  if (cont.isLoading || latest.isLoading) return <Loading />;
  const target = cont.data?.[0]?.content_id ?? latest.data?.[0]?.id;
  if (target) return <Navigate to={`/detail/${target}`} replace />;
  if (latest.error) return <StateFrame><ErrorText error={latest.error} /></StateFrame>;
  return (
    <StateFrame>
      <Empty action={<Button to="/library" size="md">라이브러리로</Button>}>아직 등록된 콘텐츠가 없습니다.</Empty>
    </StateFrame>
  );
}

function DetailLoaded({ content }: { content: Content }) {
  const player = usePlayer(content);
  return (
    <>
      <DetailPc content={content} player={player} />
      <DetailMobile content={content} player={player} />
    </>
  );
}

export default function Detail() {
  useMobileChrome({ mobileHeader: false, bottomNav: false });
  const { id } = useParams();
  const content = useContent(id);

  if (!id) return <DetailRedirect />;
  if (content.isLoading) return <Loading minHeight={320} />;
  if (content.error)
    return (
      <StateFrame>
        <ErrorText error={content.error} />
      </StateFrame>
    );
  if (!content.data)
    return (
      <StateFrame>
        <Empty action={<Button to="/library" size="md">라이브러리로</Button>}>콘텐츠를 찾을 수 없습니다.</Empty>
      </StateFrame>
    );
  // key: reset player/notes state when navigating between contents.
  return <DetailLoaded key={content.data.id} content={content.data} />;
}
