import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import s from './ui.module.css';

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');

/* ---------- Button ---------- */
type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'dark' | 'ghostDark';
type ButtonSize = 'lg' | 'md' | 'sm';

type ButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  /** Render as a router link instead of a <button>. */
  to?: string;
  block?: boolean;
  type?: 'button' | 'submit';
  className?: string;
  style?: CSSProperties;
  'aria-label'?: string;
  onClick?: () => void;
  disabled?: boolean;
  /** Shows a busy label and disables the button (e.g. while a mutation runs). */
  loading?: boolean;
};

const iconColor: Record<ButtonVariant, string> = {
  primary: '#FFFFFF',
  secondary: 'var(--color-text)',
  soft: 'var(--color-primary-strong)',
  dark: '#FFFFFF',
  ghostDark: '#FFFFFF',
};

export function Button({
  children,
  variant = 'primary',
  size = 'lg',
  icon,
  to,
  block,
  type = 'button',
  className,
  style,
  onClick,
  disabled,
  loading,
  ...rest
}: ButtonProps) {
  const cls = cx(s.btn, s[`btn-${variant}`], size !== 'lg' && s[`btn-${size}`], block && s['btn-block'], className);
  const content = (
    <>
      {icon && <Icon name={icon} size={18} strokeWidth={2} color={iconColor[variant]} />}
      <span>{children}</span>
    </>
  );
  if (to && !disabled) {
    return (
      <Link to={to} className={cls} style={style} onClick={onClick} {...rest}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} style={style} onClick={onClick} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  );
}

/* ---------- Chip ---------- */
type ChipVariant = 'outline' | 'soft' | 'glass' | 'dark';
export function Chip({ children, variant = 'outline', icon, style }: { children: ReactNode; variant?: ChipVariant; icon?: string; style?: CSSProperties }) {
  return (
    <span className={cx(s.chip, s[`chip-${variant}`])} style={style}>
      {icon && <Icon name={icon} size={12} strokeWidth={2.2} />}
      {children}
    </span>
  );
}

/** "AI 요약" style badge */
export function AiBadge({ label = 'AI 요약' }: { label?: string }) {
  return (
    <Chip variant="soft" icon="spark">
      {label}
    </Chip>
  );
}

/** Rounded suggestion button with a spark icon (AI prompts). */
export function SuggestChip({ children }: { children: ReactNode }) {
  return (
    <button type="button" className={s.suggest}>
      <Icon name="spark" size={14} strokeWidth={2} color="var(--color-primary)" />
      {children}
    </button>
  );
}

/* ---------- Eyebrow ---------- */
export function Eyebrow({ children, strong, color, style }: { children: ReactNode; strong?: boolean; color?: string; style?: CSSProperties }) {
  return (
    <span className={cx(s.eyebrow, strong && s['eyebrow-strong'])} style={{ ...(color ? { color } : null), ...style }}>
      {children}
    </span>
  );
}

/* ---------- Card ---------- */
export function Card({ children, className, style, as: Tag = 'section' }: { children: ReactNode; className?: string; style?: CSSProperties; as?: 'section' | 'div' | 'article' }) {
  return (
    <Tag className={cx(s.card, className)} style={style}>
      {children}
    </Tag>
  );
}

/* ---------- Section header ---------- */
export function SectionHeader({ title, desc, moreTo, moreLabel = '더보기' }: { title: ReactNode; desc?: ReactNode; moreTo?: string; moreLabel?: string }) {
  return (
    <div className={s.sectionHead}>
      <div className={s.sectionTitles}>
        <h2 className={s.sectionTitle}>{title}</h2>
        {desc && <span className={s.sectionDesc}>{desc}</span>}
      </div>
      {moreTo && (
        <Link to={moreTo} className={s.moreLink}>
          {moreLabel}
          <Icon name="chevronRight" size={16} color="var(--color-text-muted)" />
        </Link>
      )}
    </div>
  );
}

/* ---------- Progress ---------- */
export function ProgressBar({ value, height = 6, style }: { value: number; height?: number; style?: CSSProperties }) {
  return (
    <div className={s.progressTrack} style={{ height, ...style }}>
      <div className={s.progressFill} style={{ width: `${value}%`, height }} />
    </div>
  );
}

/** Step segments (e.g. course 3 / 8). */
export function SegmentProgress({ total, done }: { total: number; done: number }) {
  return (
    <div className={s.segments} style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cx(s.segment, i < done && s['segment-done'], i === done && s['segment-current'])} />
      ))}
    </div>
  );
}

/* ---------- Thumbnail ---------- */
type ThumbProps = {
  src: string;
  alt: string;
  type?: string;
  aiSummary?: boolean;
  duration?: string;
  progress?: number;
  radius?: number;
  className?: string;
};
export function Thumbnail({ src, alt, type, aiSummary, duration, progress, radius, className }: ThumbProps) {
  return (
    <div className={cx(s.thumb, className)} style={radius ? { borderRadius: radius } : undefined}>
      <img src={src} alt={alt} />
      {type && (
        <span className={s.thumbTL}>
          <Chip variant="glass">{type}</Chip>
        </span>
      )}
      {aiSummary && (
        <span className={s.thumbTR}>
          <AiBadge />
        </span>
      )}
      {duration && <span className={cx(s.thumbDuration, progress !== undefined && s.thumbDurationRaised)}>{duration}</span>}
      {progress !== undefined && (
        <div className={s.thumbProgress}>
          <div style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  );
}

export type ContentItem = {
  id: string;
  title: string;
  image: string;
  type: string;
  author: string;
  duration: string;
  aiSummary?: boolean;
};

/** Vertical content card: thumbnail + title + meta. */
export function ContentCard({ item, meta, to = '/detail' }: { item: ContentItem; meta?: string; to?: string }) {
  return (
    <article className={s.contentCard}>
      <Thumbnail src={item.image} alt={item.title} type={item.type} aiSummary={item.aiSummary} duration={item.duration} />
      <div className={s.contentMeta}>
        <Link to={to} className={s.contentTitle}>
          {item.title}
        </Link>
        <span className={s.contentSub}>{meta ?? `${item.author} · ${item.duration}`}</span>
      </div>
    </article>
  );
}

/* ---------- Waveform ---------- */
const WAVE = [10, 20, 26, 26, 21, 14, 11, 11, 12, 16, 17, 13, 15, 24, 29, 28, 21, 11, 17, 21, 20, 15, 11, 10, 14, 19, 23, 22, 15, 15, 24, 29, 27, 20, 12, 14, 15, 12, 12, 13, 10, 17, 24, 28, 25, 17, 13, 22];
export function Waveform({ bars = 48, played = 0, color, playedColor }: { bars?: number; played?: number; color?: string; playedColor?: string }) {
  return (
    <div className={s.wave} aria-hidden="true">
      {WAVE.slice(0, bars).map((h, i) => (
        <span
          key={i}
          className={i < played ? s.wavePlayed : undefined}
          style={{ height: h, background: i < played ? playedColor : color }}
        />
      ))}
    </div>
  );
}

/* ---------- Icon button ---------- */
export function IconButton({ icon, label, dot, size = 22, onClick }: { icon: string; label: string; dot?: boolean; size?: number; onClick?: () => void }) {
  return (
    <button type="button" aria-label={label} className={s.iconBtn} onClick={onClick}>
      <Icon name={icon} size={size} />
      {dot && <span className={s.dot} />}
    </button>
  );
}

export { cx };
