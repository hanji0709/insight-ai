import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { IconButton, cx } from '../../components/ui';
import './icons';
import s from './AiTools.module.css';

/*
 * Pieces shared by the AI tool screens (/ai, /toolkit, /message):
 * PC tool tabs, mobile header + segmented tabs, AI mark, source link,
 * panel heading and the mobile sticky action bar.
 */

export type ToolKey = 'ai' | 'toolkit' | 'message';

const TOOLS: { key: ToolKey; to: string; label: string; short: string; icon: string }[] = [
  { key: 'ai', to: '/ai', label: 'AI 어시스턴트', short: '어시스턴트', icon: 'spark' },
  { key: 'toolkit', to: '/toolkit', label: '의사결정 툴킷', short: '의사결정 툴킷', icon: 'ai-grid' },
  { key: 'message', to: '/message', label: '메시지 작성 도우미', short: '메시지 도우미', icon: 'ai-note' },
];

/** PC: tool switcher shown under the top nav. */
export function ToolTabs({ active }: { active: ToolKey }) {
  return (
    <nav aria-label="AI 도구" className={s.tabs}>
      {TOOLS.map((t) => {
        const on = t.key === active;
        return (
          <Link key={t.key} to={t.to} aria-current={on ? 'page' : undefined} className={cx(s.tab, on && s.tabActive)}>
            <Icon name={t.icon} size={16} strokeWidth={2} color={on ? '#FFFFFF' : 'var(--color-text-muted)'} />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Mobile: "AI 인사이트" header with actions + segmented tool tabs. */
export function ToolMobileHeader({ active, actions }: { active: ToolKey; actions: { icon: string; label: string }[] }) {
  return (
    <div className={s.mTop}>
      <header className={s.mHeader}>
        <span className={s.mBrand}>
          <AiMark />
          <span className={s.mBrandText}>AI 인사이트</span>
        </span>
        <div className={s.mActions}>
          {actions.map((a) => (
            <IconButton key={a.label} icon={a.icon} label={a.label} />
          ))}
        </div>
      </header>
      <div className={s.segmentWrap}>
        <div role="group" aria-label="AI 도구" className={s.segment}>
          {TOOLS.map((t) => {
            const on = t.key === active;
            return (
              <Link key={t.key} to={t.to} aria-current={on ? 'page' : undefined} className={cx(s.segItem, on && s.segItemActive)}>
                {t.short}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Blue rounded square with the spark icon. */
export function AiMark({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span className={cx(s.mark, size === 'lg' && s.markLg)} aria-hidden="true">
      <Icon name="spark" size={size === 'lg' ? 16 : 15} strokeWidth={2} color="#FFFFFF" />
    </span>
  );
}

type SourceLinkProps = {
  image: string;
  title: string;
  label: string;
  meta?: string;
  /** 'cite' = numbered citation ([1]); 'tag' = small category label. */
  variant?: 'cite' | 'tag';
  highlighted?: boolean;
  to?: string;
};

/** Compact link card to a source content (thumbnail + label + title). */
export function SourceLink({ image, title, label, meta, variant = 'cite', highlighted, to = '/detail' }: SourceLinkProps) {
  return (
    <Link to={to} className={cx(s.source, highlighted && s.sourceOn)}>
      <img src={image} alt="" className={cx(s.sourceImg, variant === 'tag' && s.sourceImgLg)} />
      <span className={s.sourceBody}>
        <span className={s.sourceTop}>
          <span className={variant === 'tag' ? s.sourceTag : s.sourceCite}>{label}</span>
          {meta && <span className={s.sourceMeta}>{meta}</span>}
        </span>
        <span className={s.sourceTitle}>{title}</span>
      </span>
    </Link>
  );
}

/** Panel heading: optional AI mark + title, with a right-hand aside. */
export function PanelHead({
  title,
  aside,
  as: Tag = 'h2',
  mark = true,
  small,
}: {
  title: ReactNode;
  aside?: ReactNode;
  as?: 'h1' | 'h2';
  mark?: boolean;
  small?: boolean;
}) {
  return (
    <div className={s.panelHead}>
      <span className={s.panelTitle}>
        {mark && <AiMark size="lg" />}
        <Tag className={cx(s.panelHeading, small && s.panelHeadingSm)}>{title}</Tag>
      </span>
      {aside}
    </div>
  );
}

/** Mobile: sticky bottom action bar (replaces the tab bar). */
export function MobileActionBar({ children }: { children: ReactNode }) {
  return <div className={s.actionBar}>{children}</div>;
}
