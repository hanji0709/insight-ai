import { useEffect, useRef, type ReactNode } from 'react';
import { DESKTOP_MQ, REDUCED_MQ, ScrollSmoother, gsap, useGSAP } from '../../lib/gsap';

/**
 * Wraps the whole app in ScrollSmoother's wrapper/content pair.
 * Anything that must stay `position: fixed` on PC (e.g. the app header) is portalled
 * into #fixed-root, outside this wrapper — transformed ancestors break fixed/sticky.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({ desktop: DESKTOP_MQ, reduce: REDUCED_MQ }, (ctx) => {
      const { desktop, reduce } = ctx.conditions as { desktop: boolean; reduce: boolean };
      if (!desktop || reduce) return;
      const smoother = ScrollSmoother.create({
        wrapper: wrapper.current!,
        content: content.current!,
        smooth: 1.2,
        effects: true,
        smoothTouch: false,
      });
      return () => smoother.kill();
    });
    return () => mm.revert();
  });

  // In-page anchors (#features …) scroll smoothly; bare "#" placeholders do nothing.
  useEffect(() => {
    const el = content.current;
    if (!el) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a');
      const href = a?.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();
      if (href.length < 2) return;
      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;
      const smoother = ScrollSmoother.get();
      if (smoother) smoother.scrollTo(target, true, 'top 96px');
      else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    el.addEventListener('click', onClick);
    return () => el.removeEventListener('click', onClick);
  }, []);

  return (
    <div id="smooth-wrapper" ref={wrapper}>
      <div id="smooth-content" ref={content}>
        {children}
      </div>
    </div>
  );
}
