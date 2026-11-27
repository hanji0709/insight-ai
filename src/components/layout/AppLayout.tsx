import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ScrollTrigger } from '../../lib/gsap';
import { fixedRoot } from '../motion/fixedRoot';
import { useAuth } from '../../auth/AuthProvider';
import { firstChar } from '../../api/profile';
import { ChromeContext, DEFAULT_CHROME, type ChromeOptions } from './chrome';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Icon } from '../Icon';
import { IconButton, cx } from '../ui';
import s from './AppLayout.module.css';

const NAV = [
  { to: '/', label: '홈', end: true },
  { to: '/briefing', label: '브리핑' },
  { to: '/library', label: '라이브러리' },
  { to: '/course', label: '학습 경로' },
  { to: '/ai', label: 'AI 어시스턴트', dot: true },
  { to: '/live', label: '라이브' },
  { to: '/community', label: '커뮤니티' },
];

const TABS = [
  { to: '/', label: '홈', icon: 'home', end: true },
  { to: '/briefing', label: '브리핑', icon: 'headphones' },
  { to: '/library', label: '라이브러리', icon: 'book' },
  { to: '/ai', label: 'AI', icon: 'spark', ai: true },
  { to: '/my', label: '마이', icon: 'user' },
];

export function Logo() {
  return (
    <Link to="/" className={s.logo}>
      <span className={s.logoMark}>
        <Icon name="spark" size={16} strokeWidth={2} color="#FFFFFF" />
      </span>
      <span className={s.logoText}>Insight AI</span>
    </Link>
  );
}

/**
 * PC header: fixed, portalled outside the smooth-scroll content. It slides away while
 * scrolling down and comes back on scroll up; its height is published as --pc-header-h.
 */
function PcHeader() {
  const { profile } = useAuth();
  const ref = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--pc-header-h', `${el.offsetHeight}px`);
    });
    ro.observe(el);
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => setHidden(self.direction === 1 && self.scroll() > 160),
    });
    return () => {
      ro.disconnect();
      st.kill();
    };
  }, []);

  return createPortal(
    <header ref={ref} className={cx(s.header, hidden && s.headerHidden, 'pc-only')}>
      <div className={s.headerInner}>
        <Logo />
        <nav aria-label="주 메뉴" className={s.nav}>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => cx(s.navLink, isActive && s.navLinkActive)}>
              {n.dot && <span className={s.navDot} />}
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className={s.headerActions}>
          <label className={s.search}>
            <Icon name="search" size={18} color="var(--color-text-muted)" />
            <input aria-label="통합 검색" placeholder="콘텐츠, 연사, 주제" />
            <span className={s.kbd}>/</span>
          </label>
          <IconButton icon="bell" label="알림" dot />
          <Link to="/my" aria-label="마이 인사이트" className={s.avatar}>
            {firstChar(profile?.name)}
          </Link>
        </div>
      </div>
    </header>,
    fixedRoot(),
  );
}

function MobileHeader() {
  return (
    <header className={cx(s.mHeader, 'm-only')}>
      <Logo />
      <div className={s.mActions}>
        <IconButton icon="search" label="검색" />
        <IconButton icon="bell" label="알림" dot />
      </div>
    </header>
  );
}

function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="하단 메뉴" className={cx(s.bottomNav, 'm-only')}>
      {TABS.map((t) => {
        const active = t.end ? pathname === t.to : pathname.startsWith(t.to);
        return (
          <Link key={t.to} to={t.to} aria-label={t.ai ? 'AI' : undefined} className={cx(s.tab, t.ai ? s.tabAi : active && s.tabActive)}>
            <span className={s.tabIcon}>
              <Icon
                name={t.icon}
                size={t.ai ? 20 : 22}
                strokeWidth={t.ai ? 2 : 1.75}
                color={t.ai ? '#FFFFFF' : active ? 'var(--color-primary)' : 'var(--color-text-muted)'}
              />
            </span>
            <span>{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Signed-in app shell: PC top nav, mobile header + bottom tab bar. */
export function AppLayout() {
  const [chrome, setChrome] = useState<ChromeOptions>(DEFAULT_CHROME);
  const update = useCallback((o: Partial<ChromeOptions>) => {
    setChrome({
      mobileHeader: o.mobileHeader ?? DEFAULT_CHROME.mobileHeader,
      bottomNav: o.bottomNav ?? DEFAULT_CHROME.bottomNav,
    });
  }, []);
  return (
    <ChromeContext.Provider value={update}>
      <div className={s.shell}>
        <PcHeader />
        <div className={cx(s.headerSpacer, 'pc-only')} aria-hidden="true" />
        {chrome.mobileHeader && <MobileHeader />}
        <main className={s.main} data-page-root>
          <Outlet />
        </main>
        {chrome.bottomNav && <BottomNav />}
      </div>
    </ChromeContext.Provider>
  );
}

/** Centered page container matching the header width. */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx(s.container, className)}>{children}</div>;
}
