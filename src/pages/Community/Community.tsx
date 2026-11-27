import { useState, type KeyboardEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Container } from '../../components/layout/AppLayout';
import { useMobileChrome } from '../../components/layout/chrome';
import { Icon } from '../../components/Icon';
import { Button, Chip, Eyebrow, IconButton, cx } from '../../components/ui';
import { Empty, ErrorText, Loading } from '../../components/status';
import { formatPostTime, useCreatePost, useDeletePost, usePosts, useRooms } from '../../api/community';
import type { CommunityPost, CommunityRoom } from '../../api/types';
import { useAuth } from '../../auth/AuthProvider';
import './icons';
import s from './Community.module.css';

/** Below this many posts the summary panel only shows activity stats. */
const SUMMARY_MIN_POSTS = 5;
const SUMMARY_ID = 'community-summary';

/* ---------- State shared by the PC and mobile layouts ---------- */
type PostsState = ReturnType<typeof usePosts>;

type Composer = {
  draft: string;
  setDraft: (v: string) => void;
  submit: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) => void;
  canSend: boolean;
  pending: boolean;
  error: unknown;
};

type ViewProps = {
  rooms: ReturnType<typeof useRooms>;
  room: CommunityRoom | undefined;
  posts: PostsState;
  composer: Composer;
};

function useComposer(roomId: string | undefined): Composer {
  const [draft, setDraft] = useState('');
  const create = useCreatePost();
  const canSend = !!roomId && draft.trim().length > 0 && !create.isPending;
  const submit = () => {
    if (!canSend || !roomId) return;
    create.mutate({ roomId, body: draft }, { onSuccess: () => setDraft('') });
  };
  return {
    draft,
    setDraft: (v) => {
      setDraft(v);
      if (create.isError) create.reset();
    },
    submit,
    onKeyDown: (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
        e.preventDefault();
        submit();
      }
    },
    canSend,
    pending: create.isPending,
    error: create.error,
  };
}

const roleLine = (p: CommunityPost) => [p.author_title, p.author_industry].filter(Boolean).join(' · ');

function postStats(posts: CommunityPost[]) {
  const participants = new Set(posts.map((p) => p.user_id)).size;
  const last = posts.length ? posts[posts.length - 1].created_at : null;
  return { count: posts.length, participants, last };
}

/* ---------- Shared sections ---------- */
function PostList({ posts, roomId }: { posts: PostsState; roomId: string }) {
  const { user, isAdmin } = useAuth();
  const del = useDeletePost();

  if (posts.isLoading) return <Loading />;
  if (posts.isError) return <ErrorText error={posts.error} />;
  const list = posts.data ?? [];
  if (!list.length) return <Empty>첫 글을 남겨 보세요</Empty>;

  return (
    <div>
      {list.map((p) => {
        const canDelete = isAdmin || p.user_id === user?.id;
        const role = roleLine(p);
        return (
          <article key={p.id} className={s.post}>
            <span className={s.avatar}>{p.author_name.trim().charAt(0) || '?'}</span>
            <div className={s.postBody}>
              <span className={s.postHead}>
                <span className={s.postAuthor}>{p.author_name}</span>
                {role && <span className={s.postRole}>{role}</span>}
                <Eyebrow style={{ fontSize: 11 }}>{formatPostTime(p.created_at)}</Eyebrow>
              </span>
              <p className={s.postText}>{p.body}</p>
              {canDelete && (
                <span className={s.postMeta}>
                  <button
                    type="button"
                    className={s.postDelete}
                    disabled={del.isPending && del.variables?.id === p.id}
                    onClick={() => {
                      if (window.confirm('이 글을 삭제할까요?')) del.mutate({ id: p.id, roomId });
                    }}
                  >
                    삭제
                  </button>
                </span>
              )}
            </div>
          </article>
        );
      })}
      <ErrorText error={del.error} />
    </div>
  );
}

function SummaryContent({ posts }: { posts: CommunityPost[] }) {
  const { count, participants, last } = postStats(posts);
  const stats = [`게시글 ${count}개`, `참여 ${participants}명`, `최근 활동 ${last ? formatPostTime(last) : '–'}`];
  return (
    <>
      <div className={s.summaryBlock}>
        <span className={s.summaryLabel}>주요 논점</span>
        <p className={s.summaryText}>
          {count < SUMMARY_MIN_POSTS
            ? `대화가 ${SUMMARY_MIN_POSTS}개 이상 쌓이면 AI가 주요 논점과 의견을 정리해 드립니다.`
            : 'AI 토론 요약은 준비 중입니다. 곧 이 자리에서 주요 논점과 의견 정리를 볼 수 있습니다.'}
        </p>
      </div>
      <div className={s.summaryBlock} style={{ gap: 8 }}>
        <span className={s.summaryLabel}>토론 현황</span>
        {stats.map((o, i) => (
          <div key={o} className={s.opinion}>
            <span className={s.opinionNo}>{i + 1}</span>
            <span className={s.opinionText}>{o}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function SendButton({ composer }: { composer: Composer }) {
  return (
    <button type="button" aria-label="등록" className={s.sendBtn} onClick={composer.submit} disabled={!composer.canSend} aria-busy={composer.pending || undefined}>
      <Icon name="send" size={18} strokeWidth={2} color="#FFFFFF" />
    </button>
  );
}

/* ---------- PC ---------- */
function CommunityPc({ rooms, room, posts, composer }: ViewProps) {
  const list = posts.data ?? [];
  const { count, participants } = postStats(list);
  return (
    <Container className={cx(s.page, 'pc-only')}>
      <aside className={s.rooms} aria-label="내 라운지">
        <div className={s.roomsHead}>
          <Eyebrow strong style={{ color: 'var(--color-text-muted)' }}>
            MY ROOMS
          </Eyebrow>
        </div>
        {rooms.isLoading ? (
          <Loading />
        ) : rooms.isError ? (
          <ErrorText error={rooms.error} />
        ) : (
          <ul className={s.roomList}>
            {(rooms.data ?? []).map((r) => {
              const active = r.id === room?.id;
              return (
                <li key={r.id}>
                  <Link to={`/community/${r.id}`} className={cx(s.room, active && s.roomActive)} aria-current={active ? 'page' : undefined}>
                    <span className={s.roomIcon}>
                      <Icon name="community-users" size={18} strokeWidth={2} color={active ? '#FFFFFF' : 'var(--color-text-muted)'} />
                    </span>
                    <span className={s.roomText}>
                      <span className={s.roomName}>{r.name}</span>
                      {r.description && <span className={s.roomMeta}>{r.description}</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </aside>

      <section className={s.thread}>
        {room ? (
          <>
            <div className={s.threadHead}>
              <div className={s.threadTitles}>
                <div className={s.chips}>
                  <Chip>비공개</Chip>
                </div>
                <h1 className={s.threadTitle}>{room.name}</h1>
                <span className={s.muted}>
                  {room.description ? `${room.description} · ` : ''}글 {count}개 · 참여 {participants}명
                </span>
              </div>
              <Button variant="soft" size="md" icon="spark" onClick={() => document.getElementById(SUMMARY_ID)?.scrollIntoView({ behavior: 'smooth' })}>
                AI 토론 요약
              </Button>
            </div>
            <PostList posts={posts} roomId={room.id} />
            <label className={s.composer}>
              <span className="sr-only">의견 입력</span>
              <textarea
                rows={2}
                placeholder="의견을 남겨 주세요"
                value={composer.draft}
                onChange={(e) => composer.setDraft(e.target.value)}
                onKeyDown={composer.onKeyDown}
                maxLength={2000}
              />
              <SendButton composer={composer} />
            </label>
            <ErrorText error={composer.error} />
          </>
        ) : rooms.isLoading ? (
          <Loading />
        ) : (
          <Empty>참여할 수 있는 라운지가 없습니다.</Empty>
        )}
      </section>

      <aside id={SUMMARY_ID} className={s.summary} aria-label="AI 토론 요약">
        <div className={s.summaryHead}>
          <span className={s.summaryTitle}>
            <span className={s.summaryMark}>
              <Icon name="spark" size={14} strokeWidth={2} color="#FFFFFF" />
            </span>
            <h2>AI 토론 요약</h2>
          </span>
          <Eyebrow style={{ fontSize: 11 }}>POSTS {count}</Eyebrow>
        </div>
        <SummaryContent posts={list} />
      </aside>
    </Container>
  );
}

/* ---------- Mobile ---------- */
function CommunityMobile({ rooms, room, posts, composer }: ViewProps) {
  return (
    <div className={cx(s.mWrap, 'm-only')}>
      <header className={s.mHeader}>
        <div className={s.mHeaderTitle}>
          <Link to="/" aria-label="뒤로" className={s.backBtn}>
            <Icon name="chevronLeft" size={22} />
          </Link>
          <span>{room?.name ?? '커뮤니티'}</span>
        </div>
        <div className={s.mHeaderActions}>
          <IconButton icon="search" label="검색" />
          <IconButton icon="bell" label="알림" dot />
        </div>
      </header>

      <div className={s.mPage}>
        {rooms.isLoading ? (
          <Loading />
        ) : rooms.isError ? (
          <ErrorText error={rooms.error} />
        ) : room ? (
          <>
            {(rooms.data?.length ?? 0) > 1 && (
              <nav className={s.mRoomTabs} aria-label="라운지 선택">
                {rooms.data!.map((r) => (
                  <Link
                    key={r.id}
                    to={`/community/${r.id}`}
                    className={cx(s.mRoomTab, r.id === room.id && s.mRoomTabActive)}
                    aria-current={r.id === room.id ? 'page' : undefined}
                  >
                    {r.name}
                  </Link>
                ))}
              </nav>
            )}
            <details className={s.mSummary}>
              <summary>
                <span className={s.mSummaryLabel}>
                  <Icon name="spark" size={18} strokeWidth={2} color="var(--color-primary)" />
                  AI 토론 요약 보기
                </span>
                <Icon name="chevronRight" size={16} strokeWidth={2} color="var(--color-primary-strong)" className={s.mSummaryChevron} />
              </summary>
              <div className={s.mSummaryBody}>
                <SummaryContent posts={posts.data ?? []} />
              </div>
            </details>
            {room.description && <span className={s.muted}>{room.description}</span>}
            <PostList posts={posts} roomId={room.id} />
          </>
        ) : (
          <Empty>참여할 수 있는 라운지가 없습니다.</Empty>
        )}
      </div>

      {room && (
        <div className={s.mComposerBar}>
          <label className={s.mComposer}>
            <span className="sr-only">의견 입력</span>
            <input
              placeholder="의견 남기기"
              value={composer.draft}
              onChange={(e) => composer.setDraft(e.target.value)}
              onKeyDown={composer.onKeyDown}
              maxLength={2000}
            />
            <SendButton composer={composer} />
          </label>
          <ErrorText error={composer.error} />
        </div>
      )}
    </div>
  );
}

export default function Community() {
  useMobileChrome({ mobileHeader: false });
  const { roomId } = useParams();
  const rooms = useRooms();
  const room = rooms.data?.find((r) => r.id === roomId) ?? rooms.data?.[0];
  const posts = usePosts(room?.id);
  const composer = useComposer(room?.id);
  const props: ViewProps = { rooms, room, posts, composer };
  return (
    <>
      <CommunityPc {...props} />
      <CommunityMobile {...props} />
    </>
  );
}
