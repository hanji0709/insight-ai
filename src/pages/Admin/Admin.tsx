import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { Button, Chip, Eyebrow, cx } from '../../components/ui';
import { Empty, ErrorText, Loading } from '../../components/status';
import { downloadMembersCsv, useAdminDashboard, useSetMemberRole } from '../../api/admin';
import { contentImage } from '../../api/contents';
import type { AdminDashboard } from '../../api/types';
import { useAuth } from '../../auth/AuthProvider';
import './icons';
import s from './Admin.module.css';

/* ---------- Navigation (local sections) ---------- */
type Section = 'dashboard' | 'members' | 'contents' | 'report';

const MENU: { id: Section; label: string; icon: string }[] = [
  { id: 'dashboard', label: '대시보드', icon: 'admin-grid' },
  { id: 'members', label: '계정 관리', icon: 'admin-users' },
  { id: 'contents', label: '수강 콘텐츠', icon: 'book' },
  { id: 'report', label: '리포트', icon: 'admin-download' },
];

const TITLES: Record<Section, string> = {
  dashboard: '이용 현황 대시보드',
  members: '계정 관리',
  contents: '수강 콘텐츠',
  report: '이용결과 리포트',
};

/* ---------- Formatting ---------- */
const num = (n: number) => n.toLocaleString('ko-KR');
const hours = (min: number) => {
  const h = min / 60;
  return h < 10 ? (Math.round(h * 10) / 10).toLocaleString('ko-KR') : num(Math.round(h));
};
/** '오늘' / '어제' / 'N일 전' / '11.24', '–' when never active. */
function lastActive(iso: string | null) {
  if (!iso) return '–';
  const d = new Date(iso);
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86_400_000);
  if (days <= 0) return '오늘';
  if (days === 1) return '어제';
  if (days < 7) return `${days}일 전`;
  return `${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

/* ---------- Shared sections ---------- */
function KpiCards({ data }: { data: AdminDashboard }) {
  const kpis = [
    { label: '총 계정', value: num(data.total_members), unit: '명', dark: true },
    { label: '주간 활성 이용자', value: num(data.weekly_active), unit: '명' },
    { label: '누적 학습 시간', value: hours(data.learning_minutes), unit: '시간' },
    { label: '브리핑 청취', value: num(data.briefing_listens), unit: '회' },
  ];
  return (
    <div className={s.kpis}>
      {kpis.map((k) => (
        <div key={k.label} className={cx(s.kpi, k.dark && s.kpiDark)}>
          <span className={s.kpiLabel}>{k.label}</span>
          <span className={s.kpiValueRow}>
            <span className={s.kpiValue}>{k.value}</span>
            <span className={s.kpiLabel}>{k.unit}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/** Weekly active users bar chart. `max` is the tallest bar height in px. */
function WeeklyChart({ series, max }: { series: AdminDashboard['weekly_series']; max: number }) {
  if (!series.length) return <Empty>아직 집계된 주간 데이터가 없습니다.</Empty>;
  const peak = Math.max(1, ...series.map((w) => w.active));
  const weeks = series.map((w) => ({ ...w, label: `W${Number(w.week)}` }));
  return (
    <div className={s.chart} role="img" aria-label={`주간 활성 이용자: ${weeks.map((w) => `${w.label} ${w.active}명`).join(', ')}`}>
      {weeks.map((w, i) => {
        const current = i === weeks.length - 1;
        return (
          <div key={w.start} className={s.barCol}>
            <span className={cx(s.barValue, current && s.barValueCurrent)}>{w.active}</span>
            <span className={cx(s.bar, current && s.barCurrent)} style={{ height: Math.max(4, Math.round((w.active / peak) * max)) }} />
            <span className={s.barWeek}>{w.label}</span>
          </div>
        );
      })}
    </div>
  );
}

function PopularCard({ items }: { items: AdminDashboard['popular_contents'] }) {
  return (
    <section className={cx(s.card, s.popularCard)}>
      <h2 className={cx(s.cardTitle, s.popularTitle)}>임원진 인기 콘텐츠</h2>
      {items.length ? (
        <ol className={s.popular}>
          {items.map((p, i) => (
            <li key={p.id}>
              <span className={s.rank}>{i + 1}</span>
              {contentImage(p.image) ? <img src={contentImage(p.image)} alt="" className={s.popularThumb} /> : <span className={s.popularThumb} />}
              <Link to={`/detail/${p.id}`} className={s.popularName}>
                {p.title}
              </Link>
              <Eyebrow style={{ fontSize: 11 }}>
                {num(p.learners)}명 · {num(p.view_count)}회
              </Eyebrow>
            </li>
          ))}
        </ol>
      ) : (
        <Empty>아직 집계된 콘텐츠가 없습니다.</Empty>
      )}
    </section>
  );
}

function MembersCard({ members }: { members: AdminDashboard['members'] }) {
  const { user } = useAuth();
  const setRole = useSetMemberRole();
  return (
    <section className={cx(s.card, s.accounts)}>
      <div className={s.accountsHead}>
        <h2 className={s.cardTitle}>계정 관리</h2>
        <div className={s.headActions}>
          <Button variant="secondary" size="md" icon="admin-download" onClick={() => downloadMembersCsv(members)} disabled={!members.length}>
            명단 내려받기(CSV)
          </Button>
        </div>
      </div>
      <ErrorText error={setRole.error} />
      {members.length ? (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">이름</th>
                <th scope="col">직급</th>
                <th scope="col">산업</th>
                <th scope="col">상태</th>
                <th scope="col">권한</th>
                <th scope="col">최근 이용</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const self = m.id === user?.id;
                const busy = setRole.isPending && setRole.variables?.userId === m.id;
                return (
                  <tr key={m.id}>
                    <td className={s.cellName}>
                      {m.name}
                      {m.email && <span className={s.cellEmail}>{m.email}</span>}
                    </td>
                    <td className={s.cellRole}>{m.title ?? '–'}</td>
                    <td className={s.cellRole}>{m.industry ?? '–'}</td>
                    <td>{m.last_active ? <Chip variant="soft">활성</Chip> : <Chip>미이용</Chip>}</td>
                    <td>
                      <select
                        className={s.roleSelect}
                        aria-label={`${m.name} 권한`}
                        value={m.role}
                        disabled={self || busy}
                        title={self ? '본인 권한은 변경할 수 없습니다' : undefined}
                        onChange={(e) => setRole.mutate({ userId: m.id, role: e.target.value as 'member' | 'admin' })}
                      >
                        <option value="member">회원</option>
                        <option value="admin">관리자</option>
                      </select>
                    </td>
                    <td className={s.cellLast}>{lastActive(m.last_active)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>등록된 계정이 없습니다.</Empty>
      )}
    </section>
  );
}

type DashboardQuery = ReturnType<typeof useAdminDashboard>;

/** Loading / error wrapper so each layout only renders with data. */
function WithData({ query, children }: { query: DashboardQuery; children: (d: AdminDashboard) => ReactNode }) {
  if (query.isLoading) return <Loading minHeight={240} />;
  if (query.isError || !query.data) return <ErrorText error={query.error ?? new Error('대시보드를 불러오지 못했습니다.')} />;
  return <>{children(query.data)}</>;
}

/* ---------- PC ---------- */
function AdminPc({ query, company, onSignOut }: { query: DashboardQuery; company: string; onSignOut: () => void }) {
  const { profile } = useAuth();
  const [section, setSection] = useState<Section>('dashboard');
  const show = (...ids: Section[]) => section === 'dashboard' || ids.includes(section);

  return (
    <div className={cx(s.shell, 'pc-only')}>
      <aside className={s.sidebar}>
        <div className={s.brand}>
          <span className={s.brandMark}>
            <Icon name="spark" size={16} strokeWidth={2} color="#FFFFFF" />
          </span>
          <span className={s.brandText}>
            <span className={s.brandName}>Insight AI</span>
            <span className={s.brandSub}>ADMIN CONSOLE</span>
          </span>
        </div>
        <nav aria-label="관리자 메뉴" className={s.nav}>
          {MENU.map((m) => {
            const active = m.id === section;
            return (
              <button
                key={m.id}
                type="button"
                className={cx(s.navItem, active && s.navItemActive)}
                aria-current={active ? 'page' : undefined}
                onClick={() => setSection(m.id)}
              >
                <Icon name={m.icon} size={18} strokeWidth={2} color={active ? 'var(--color-primary-on-dark)' : 'var(--color-text-on-dark-muted)'} />
                {m.label}
              </button>
            );
          })}
        </nav>
        <div className={s.client}>
          <span className={s.clientName}>{company}</span>
          <span className={s.clientRole}>{profile?.name ? `${profile.name} · 관리자` : 'HRD 담당자 · 관리자'}</span>
        </div>
        <div className={s.footLinks}>
          <Link to="/" className={s.footLink}>
            <Icon name="chevronLeft" size={16} strokeWidth={2} color="var(--color-text-on-dark-muted)" />
            서비스로 돌아가기
          </Link>
          <button type="button" className={s.footLink} onClick={onSignOut}>
            로그아웃
          </button>
        </div>
      </aside>

      <main className={s.main}>
        <div className={s.head}>
          <div className={s.headTitles}>
            <h1 className={s.title}>{TITLES[section]}</h1>
          </div>
          <div className={s.headActions}>
            <span className={s.select}>
              <select defaultValue="최근 8주" aria-label="기간">
                <option>최근 8주</option>
              </select>
              <span className={s.selectChevron}>
                <Icon name="chevronRight" size={18} color="var(--color-text-muted)" />
              </span>
            </span>
            <Button variant="dark" size="md" icon="admin-download" onClick={() => query.data && downloadMembersCsv(query.data.members)} disabled={!query.data}>
              이용결과 리포트
            </Button>
          </div>
        </div>

        <WithData query={query}>
          {(d) => (
            <>
              {show('report') && <KpiCards data={d} />}

              {show('report', 'contents') && (
                <div className={s.row}>
                  {show('report') && (
                    <section className={cx(s.card, s.chartCard)}>
                      <div className={s.cardHead}>
                        <h2 className={s.cardTitle}>주간 활성 이용자</h2>
                        <Eyebrow style={{ fontSize: 11 }}>명 / 주</Eyebrow>
                      </div>
                      <WeeklyChart series={d.weekly_series} max={130} />
                    </section>
                  )}
                  {show('contents') && <PopularCard items={d.popular_contents} />}
                </div>
              )}

              {show('members') && <MembersCard members={d.members} />}
            </>
          )}
        </WithData>
      </main>
    </div>
  );
}

/* ---------- Mobile ---------- */
function AdminMobile({ query, company, onSignOut }: { query: DashboardQuery; company: string; onSignOut: () => void }) {
  return (
    <div className={cx(s.mShell, 'm-only')}>
      <header className={s.mHeader}>
        <Link to="/" className={s.mBrand} aria-label="서비스로 돌아가기">
          <span className={s.brandMark}>
            <Icon name="spark" size={16} strokeWidth={2} color="#FFFFFF" />
          </span>
          <span className={s.mBrandText}>ADMIN</span>
        </Link>
        <span className={s.mHeaderRight}>
          <span className={s.mClient}>{company}</span>
          <button type="button" className={s.mLogout} onClick={onSignOut}>
            로그아웃
          </button>
        </span>
      </header>

      <main className={s.mMain}>
        <div className={s.mHead}>
          <h1 className={s.mTitle}>이용 현황</h1>
        </div>

        <WithData query={query}>
          {(d) => (
            <>
              <KpiCards data={d} />

              <section className={cx(s.card, s.mChartCard)}>
                <h2 className={s.cardTitle}>주간 활성 이용자</h2>
                <WeeklyChart series={d.weekly_series} max={100} />
              </section>

              <Button variant="dark" icon="admin-download" block onClick={() => downloadMembersCsv(d.members)}>
                이용결과 리포트 다운로드
              </Button>
            </>
          )}
        </WithData>

        <div className={s.mNotice}>
          <Icon name="admin-shield" size={18} strokeWidth={2} color="var(--color-primary)" />
          <span>계정 권한 관리와 콘텐츠 현황은 PC에서 이용할 수 있습니다.</span>
        </div>
      </main>
    </div>
  );
}

export default function Admin() {
  const query = useAdminDashboard();
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const company = profile?.company || '[고객사명]';
  const onSignOut = () => {
    void signOut().then(() => navigate('/login', { replace: true }));
  };
  return (
    <>
      <AdminPc query={query} company={company} onSignOut={onSignOut} />
      <AdminMobile query={query} company={company} onSignOut={onSignOut} />
    </>
  );
}
