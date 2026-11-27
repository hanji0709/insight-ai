import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '../../components/layout/AppLayout';
import { Icon } from '../../components/Icon';
import { AiBadge, Chip, ContentCard, Eyebrow, SectionHeader, Thumbnail, cx, type ContentItem } from '../../components/ui';
import { Empty, ErrorText, Loading } from '../../components/status';
import { contentImage, useContents, usePopularContents } from '../../api/contents';
import type { Content } from '../../api/types';
import './icons';
import s from './Library.module.css';

/* ---------- Filter model ---------- */
const CATEGORIES = ['경영전략', '리더십', 'AI·디지털 전환', '경제·산업 트렌드', '인문학·교양'];
const TYPES = ['영상', '오디오', '리포트'];
const LENGTHS = [
  { label: '10분 이하', test: (m: number) => m <= 10 },
  { label: '10~20분', test: (m: number) => m > 10 && m <= 20 },
  { label: '20분 이상', test: (m: number) => m > 20 },
];
const AI_LABEL = 'AI 요약 제공';

const M_CHIPS: { label: string; category?: string }[] = [
  { label: '전체' },
  { label: 'AI·디지털 전환', category: 'AI·디지털 전환' },
  { label: '경제·산업', category: '경제·산업 트렌드' },
  { label: '리더십', category: '리더십' },
  { label: '인문학', category: '인문학·교양' },
];

const PC_PAGE_SIZE = 12;
const M_PAGE_SIZE = 8;

type Sort = 'latest' | 'popular';
const SORT_LABEL: Record<Sort, string> = { latest: '최신순', popular: '인기순' };

type Filters = { categories: string[]; types: string[]; lengths: string[]; aiOnly: boolean };
const EMPTY_FILTERS: Filters = { categories: [], types: [], lengths: [], aiOnly: false };

type LibraryItem = ContentItem & { role?: string };

const toItem = (c: Content): LibraryItem => ({
  id: c.id,
  title: c.title,
  image: contentImage(c.image) ?? '',
  type: c.type,
  author: c.author,
  role: c.author_role ?? undefined,
  duration: c.duration_label ?? `${c.duration_min}분`,
  aiSummary: c.ai_summary,
});

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

const chipButton = { border: 'none', background: 'none', padding: 0, cursor: 'pointer' } as const;

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setV(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return v;
}

/* ---------- Library state (shared by PC + mobile trees) ---------- */
function useLibrary() {
  const [query, setQuery] = useState('');
  const search = useDebounced(query);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<Sort>('latest');

  const contents = useContents({
    search,
    categories: filters.categories,
    types: filters.types,
    aiSummaryOnly: filters.aiOnly,
    sort,
  });

  const items = useMemo(() => {
    const rows = contents.data ?? [];
    const lengthTests = LENGTHS.filter((l) => filters.lengths.includes(l.label));
    const filtered = lengthTests.length ? rows.filter((c) => lengthTests.some((l) => l.test(c.duration_min))) : rows;
    return filtered.map(toItem);
  }, [contents.data, filters.lengths]);

  const active: { label: string; remove: () => void }[] = [
    ...filters.categories.map((v) => ({ label: v, remove: () => setFilters((f) => ({ ...f, categories: toggle(f.categories, v) })) })),
    ...filters.types.map((v) => ({ label: v, remove: () => setFilters((f) => ({ ...f, types: toggle(f.types, v) })) })),
    ...filters.lengths.map((v) => ({ label: v, remove: () => setFilters((f) => ({ ...f, lengths: toggle(f.lengths, v) })) })),
    ...(filters.aiOnly ? [{ label: AI_LABEL, remove: () => setFilters((f) => ({ ...f, aiOnly: false })) }] : []),
  ];

  return {
    query,
    setQuery,
    filters,
    setFilters,
    reset: () => setFilters(EMPTY_FILTERS),
    sort,
    setSort,
    contents,
    items,
    active,
  };
}
type LibraryState = ReturnType<typeof useLibrary>;

/* ---------- Shared sections ---------- */
function SearchBox({ lib, aiChip }: { lib: LibraryState; aiChip?: boolean }) {
  return (
    <label className={s.search}>
      <Icon name="search" size={22} strokeWidth={2} color="var(--color-primary)" />
      <input
        aria-label="라이브러리 검색"
        placeholder="주제, 연사, 키워드로 찾기"
        value={lib.query}
        onChange={(e) => lib.setQuery(e.target.value)}
      />
      {aiChip && <AiBadge label="AI 검색" />}
    </label>
  );
}

function ResultCount({ count }: { count: number }) {
  return (
    <span className={s.count}>
      <strong>{count}</strong>개 콘텐츠
    </span>
  );
}

function ResultsState({ lib }: { lib: LibraryState }) {
  if (lib.contents.isLoading) return <Loading />;
  if (lib.contents.error) return <ErrorText error={lib.contents.error} />;
  return <Empty>조건에 맞는 콘텐츠가 없습니다.</Empty>;
}

/* ---------- PC-only sections ---------- */
function PopularRow() {
  const popular = usePopularContents(3);
  return (
    <section className={s.section}>
      <SectionHeader title="이번 주 많이 본 콘텐츠" />
      {popular.isLoading ? (
        <Loading />
      ) : popular.error ? (
        <ErrorText error={popular.error} />
      ) : !popular.data?.length ? (
        <Empty>아직 집계된 콘텐츠가 없습니다.</Empty>
      ) : (
        <div className={s.popular}>
          {popular.data.map((p, i) => (
            <div key={p.id} className={s.popularCard}>
              <span className={s.rank}>{i + 1}</span>
              <img src={contentImage(p.image)} alt="" className={s.popularImg} />
              <div className={s.popularText}>
                <Link to={`/detail/${p.id}`} className={s.popularTitle}>
                  {p.title}
                </Link>
                <span className={s.sub}>{p.author}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function CheckOption({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className={s.check}>
      <span className={cx(s.box, checked && s.boxOn)}>{checked && <Icon name="library-check" size={14} strokeWidth={2.6} color="#FFFFFF" />}</span>
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      {label}
    </label>
  );
}

function FilterPanel({ lib }: { lib: LibraryState }) {
  const { filters, setFilters } = lib;
  const groups: { title: string; options: { label: string; checked: boolean; onChange: () => void }[] }[] = [
    {
      title: '분야',
      options: CATEGORIES.map((v) => ({
        label: v,
        checked: filters.categories.includes(v),
        onChange: () => setFilters((f) => ({ ...f, categories: toggle(f.categories, v) })),
      })),
    },
    {
      title: '형식',
      options: TYPES.map((v) => ({
        label: v,
        checked: filters.types.includes(v),
        onChange: () => setFilters((f) => ({ ...f, types: toggle(f.types, v) })),
      })),
    },
    {
      title: '길이',
      options: LENGTHS.map(({ label }) => ({
        label,
        checked: filters.lengths.includes(label),
        onChange: () => setFilters((f) => ({ ...f, lengths: toggle(f.lengths, label) })),
      })),
    },
    {
      title: 'AI',
      options: [{ label: AI_LABEL, checked: filters.aiOnly, onChange: () => setFilters((f) => ({ ...f, aiOnly: !f.aiOnly })) }],
    },
  ];
  return (
    <aside aria-label="필터" className={s.filters}>
      <div className={s.filtersHead}>
        <span className={s.filtersTitle}>
          <Icon name="library-filter" size={18} strokeWidth={2} color="var(--color-primary)" />
          필터
        </span>
        <button type="button" className={s.reset} style={chipButton} onClick={lib.reset}>
          초기화
        </button>
      </div>
      {groups.map((g) => (
        <div key={g.title} className={s.group}>
          <span className={s.groupTitle}>{g.title}</span>
          {g.options.map((o) => (
            <CheckOption key={o.label} {...o} />
          ))}
        </div>
      ))}
    </aside>
  );
}

function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (n: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="페이지" className={s.pager}>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onPage(n)}
          aria-current={n === page ? 'page' : undefined}
          className={cx(s.pageLink, n === page && s.pageActive)}
          style={{ border: 'none', background: n === page ? undefined : 'transparent', cursor: 'pointer' }}
        >
          {n}
        </button>
      ))}
    </nav>
  );
}

/* ---------- Mobile-only pieces ---------- */
function ListCard({ item }: { item: LibraryItem }) {
  return (
    <article className={s.listCard}>
      <div className={s.listThumb}>
        <Thumbnail src={item.image} alt={item.title} type={item.type} duration={item.duration} radius={12} />
      </div>
      <div className={s.listBody}>
        <Link to={`/detail/${item.id}`} className={s.listTitle}>
          {item.title}
        </Link>
        <span className={s.sub}>{item.role ? `${item.author} · ${item.role}` : item.author}</span>
      </div>
    </article>
  );
}

/* ---------- PC ---------- */
function LibraryPc({ lib }: { lib: LibraryState }) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(lib.items.length / PC_PAGE_SIZE));
  // Back to page 1 whenever the result set changes.
  useEffect(() => setPage(1), [lib.items]);
  const current = Math.min(page, pages);
  const pageItems = lib.items.slice((current - 1) * PC_PAGE_SIZE, current * PC_PAGE_SIZE);

  return (
    <Container className={cx(s.page, 'pc-only')}>
      <div className={s.intro}>
        <Eyebrow strong style={{ fontSize: 12 }}>
          LIBRARY
        </Eyebrow>
        <h1 className={s.title}>무엇을 배워 볼까요?</h1>
        <SearchBox lib={lib} aiChip />
      </div>

      <PopularRow />

      <div className={s.body}>
        <FilterPanel lib={lib} />
        <section aria-label="검색 결과" className={s.results}>
          <div className={s.toolbar}>
            <div className={s.activeFilters}>
              {lib.active.map((f) => (
                <button key={f.label} type="button" style={chipButton} aria-label={`${f.label} 필터 해제`} onClick={f.remove}>
                  <Chip variant="soft">{f.label} ✕</Chip>
                </button>
              ))}
              <ResultCount count={lib.items.length} />
            </div>
            <span className={s.sort}>
              <select aria-label="정렬" value={lib.sort} onChange={(e) => lib.setSort(e.target.value as Sort)}>
                <option value="latest">{SORT_LABEL.latest}</option>
                <option value="popular">{SORT_LABEL.popular}</option>
              </select>
              <span className={s.sortIcon}>
                <Icon name="chevronRight" size={18} color="var(--color-text-muted)" />
              </span>
            </span>
          </div>
          {pageItems.length ? (
            <div className={s.grid}>
              {pageItems.map((item) => (
                <ContentCard key={item.id} item={item} meta={`${item.author} · ${item.duration}`} to={`/detail/${item.id}`} />
              ))}
            </div>
          ) : (
            <ResultsState lib={lib} />
          )}
          <Pagination page={current} pages={pages} onPage={setPage} />
        </section>
      </div>
    </Container>
  );
}

/* ---------- Mobile ---------- */
function LibraryMobile({ lib }: { lib: LibraryState }) {
  const [shown, setShown] = useState(M_PAGE_SIZE);
  const [showFilters, setShowFilters] = useState(false);
  const moreRef = useRef<HTMLSpanElement>(null);
  const hasMore = lib.items.length > shown;

  useEffect(() => setShown(M_PAGE_SIZE), [lib.items]);

  // Infinite scroll: reveal the next batch when the sentinel enters the viewport.
  useEffect(() => {
    const el = moreRef.current;
    if (!el || !hasMore) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setShown((n) => n + M_PAGE_SIZE);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore]);

  const { categories } = lib.filters;

  return (
    <div className={cx(s.page, 'm-only')}>
      <div className={s.intro}>
        <h1 className={s.title}>라이브러리</h1>
        <SearchBox lib={lib} />
      </div>

      <div className={s.mFilters}>
        <button
          type="button"
          aria-label="상세 필터"
          aria-expanded={showFilters}
          className={s.mFilterBtn}
          onClick={() => setShowFilters((v) => !v)}
        >
          <Icon name="library-filter" size={18} strokeWidth={2} color="#FFFFFF" />
        </button>
        <div className={s.mChips}>
          {M_CHIPS.map((c) => {
            const active = c.category ? categories.includes(c.category) : categories.length === 0;
            return (
              <button
                key={c.label}
                type="button"
                aria-pressed={active}
                className={cx(s.mChip, active && s.mChipActive)}
                onClick={() =>
                  lib.setFilters((f) => ({ ...f, categories: c.category ? toggle(f.categories, c.category) : [] }))
                }
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {showFilters && <FilterPanel lib={lib} />}

      <div className={s.mToolbar}>
        <ResultCount count={lib.items.length} />
        <button type="button" className={s.mSort} onClick={() => lib.setSort(lib.sort === 'latest' ? 'popular' : 'latest')}>
          {SORT_LABEL[lib.sort]}
          <Icon name="chevronRight" size={14} color="var(--color-text-muted)" />
        </button>
      </div>

      {lib.items.length ? (
        <div className={s.mList}>
          {lib.items.slice(0, shown).map((item) => (
            <ListCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <ResultsState lib={lib} />
      )}
      {hasMore && (
        <span ref={moreRef} className={s.mMore}>
          스크롤하면 더 불러옵니다
        </span>
      )}
    </div>
  );
}

export default function Library() {
  const lib = useLibrary();
  return (
    <>
      <LibraryPc lib={lib} />
      <LibraryMobile lib={lib} />
    </>
  );
}
