import type { CSSProperties, ReactNode } from 'react';

/**
 * Stroke icons used across the design (24×24 viewBox).
 * Add new icons to `paths` by name; never use emoji.
 */
const paths: Record<string, ReactNode> = {
  spark: (
    <>
      <path d="M12 3v4" />
      <path d="M12 17v4" />
      <path d="M3 12h4" />
      <path d="M17 12h4" />
      <path d="M6 6l2.5 2.5" />
      <path d="M15.5 15.5L18 18" />
      <path d="M18 6l-2.5 2.5" />
      <path d="M8.5 15.5L6 18" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </>
  ),
  play: <path d="M8 5l11 7-11 7z" />,
  headphones: (
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="14" width="4" height="6" rx="1" />
      <rect x="17" y="14" width="4" height="6" rx="1" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </>
  ),
  chevronRight: <path d="M9 5l7 7-7 7" />,
  chevronLeft: <path d="M15 5l-7 7 7 7" />,
  send: <path d="M4 12l16-8-6 16-3-7z" />,
  home: (
    <>
      <path d="M4 11l8-7 8 7" />
      <path d="M6 10v10h12V10" />
    </>
  ),
  book: (
    <>
      <path d="M4 5h7a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H4z" />
      <path d="M20 5h-4a2 2 0 0 0-2 2" />
      <path d="M20 5v12h-6" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
};

export type IconName = keyof typeof paths | string;

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  /** Fill the shape with the stroke colour (e.g. solid play button). */
  filled?: boolean;
  style?: CSSProperties;
  className?: string;
};

export function Icon({ name, size = 20, color = 'currentColor', strokeWidth = 1.75, filled = false, style, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? color : 'none'}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0, ...style }}
      className={className}
    >
      {paths[name] ?? null}
    </svg>
  );
}

/** Register additional icons from page modules without editing this file. */
export function registerIcons(extra: Record<string, ReactNode>) {
  Object.assign(paths, extra);
}
