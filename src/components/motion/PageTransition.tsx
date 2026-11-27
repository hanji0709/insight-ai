import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, type Location } from 'react-router-dom';
import { fixedRoot } from './fixedRoot';
import { ScrollTrigger, gsap, prefersReducedMotion, scrollToTop, useGSAP } from '../../lib/gsap';
import { setupScrollMotion } from './scrollMotion';
import s from './PageTransition.module.css';

/**
 * SPA route transitions. The router keeps rendering the *displayed* location while the
 * current page animates out; then the new location mounts, the page scrolls to top and
 * animates in, and scroll-driven motion is rebuilt for the new page.
 *
 * Inside AppLayout only <main data-page-root> animates, so the header and tab bar stay put.
 */
export function PageTransition({ children }: { children: (location: Location) => ReactNode }) {
  const location = useLocation();
  const [display, setDisplay] = useState<Location>(location);
  const root = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);

  const target = () => root.current?.querySelector<HTMLElement>('[data-page-root]') ?? root.current;

  // Leave: fade the current page up and out, then swap routes.
  useEffect(() => {
    if (location.pathname === display.pathname) {
      if (location !== display) setDisplay(location);
      return;
    }
    const el = target();
    // Hidden tabs pause requestAnimationFrame, so a timeline would never finish: swap right away.
    if (!el || prefersReducedMotion() || document.hidden) {
      setDisplay(location);
      return;
    }
    // Safety net: if animation frames are throttled the timeline may stall, so swap anyway.
    const fallback = window.setTimeout(() => {
      tl.kill();
      setDisplay(location);
    }, 900);
    const tl = gsap.timeline({
      onComplete: () => {
        window.clearTimeout(fallback);
        setDisplay(location);
      },
    });
    tl.to(el, { autoAlpha: 0, y: -28, duration: 0.32, ease: 'power2.in' }, 0);
    tl.fromTo(curtain.current, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.32, ease: 'power2.in' }, 0.04);
    return () => {
      window.clearTimeout(fallback);
      tl.kill();
    };
  }, [location]);

  // Enter: runs before paint, so the new page never flashes in its final state.
  useLayoutEffect(() => {
    scrollToTop();
    const el = target();
    // Leaving a standalone page fades the whole root; make sure it is visible again.
    if (root.current && el !== root.current) gsap.set(root.current, { clearProps: 'transform,opacity,visibility' });
    if (!el || prefersReducedMotion()) return;
    if (document.hidden) {
      gsap.set([el, curtain.current], { clearProps: 'transform,opacity,visibility' });
      return;
    }
    // Same safety net for the entrance: never leave the page faded out.
    const fallback = window.setTimeout(() => {
      tl.progress(1);
    }, 1600);
    const tl = gsap.timeline({
      onComplete: () => {
        window.clearTimeout(fallback);
        ScrollTrigger.refresh();
      },
    });
    tl.to(curtain.current, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.45, ease: 'power3.inOut' }, 0);
    tl.fromTo(
      el,
      { autoAlpha: 0, y: 40 },
      { autoAlpha: 1, y: 0, duration: 0.75, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
      0.12,
    );
    return () => {
      window.clearTimeout(fallback);
      tl.kill();
    };
  }, [display.pathname]);

  // Scroll-driven parallax + reveals, rebuilt per page and per breakpoint.
  useGSAP(
    () => {
      const scope = root.current;
      if (!scope || prefersReducedMotion()) return;
      const mm = gsap.matchMedia();
      mm.add({ desktop: '(min-width: 769px)', mobile: '(max-width: 768px)' }, () => {
        const stop = setupScrollMotion(scope);
        ScrollTrigger.refresh();
        return stop;
      });
    },
    { scope: root, dependencies: [display.pathname], revertOnUpdate: true },
  );

  return (
    <>
      <div ref={root}>{children(display)}</div>
      {createPortal(<div ref={curtain} className={s.curtain} aria-hidden="true" />, fixedRoot())}
    </>
  );
}
