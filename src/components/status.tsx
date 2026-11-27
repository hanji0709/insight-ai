import type { ReactNode } from 'react';
import s from './status.module.css';

/** Full-page spinner while auth/profile load. */
export function LoadingScreen() {
  return (
    <div className={s.screen} role="status" aria-live="polite">
      <span className={s.spinner} aria-hidden="true" />
      <span className="sr-only">불러오는 중</span>
    </div>
  );
}

/** Inline loading placeholder for a section. */
export function Loading({ label = '불러오는 중…', minHeight = 120 }: { label?: string; minHeight?: number }) {
  return (
    <div className={s.inline} style={{ minHeight }} role="status" aria-live="polite">
      <span className={s.spinnerSm} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

/** Empty state for a list. */
export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className={s.empty}>
      <p>{children}</p>
      {action}
    </div>
  );
}

/** Error message for a failed query or mutation. */
export function ErrorText({ error }: { error: unknown }) {
  if (!error) return null;
  const message = error instanceof Error ? error.message : '문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  return (
    <p className={s.error} role="alert">
      {message}
    </p>
  );
}
