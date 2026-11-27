import { ScrollSmoother, ScrollTrigger, gsap } from '../../lib/gsap';

const BLOCKS = 'section, article, [data-reveal]';
const isVisible = (el: Element) => el.getClientRects().length > 0;

/**
 * Picks reveal targets automatically so every page animates without per-page code:
 * the innermost section/article blocks (cards, panels), plus h1/h2 headings that
 * are not already inside one of those blocks. Opt out with data-no-reveal.
 */
function revealTargets(scope: HTMLElement) {
  const blocks = Array.from(scope.querySelectorAll<HTMLElement>(BLOCKS)).filter(
    (el) => isVisible(el) && !el.closest('[data-no-reveal]'),
  );
  const leaves = blocks.filter((el) => !blocks.some((o) => o !== el && el.contains(o)));
  const headings = Array.from(scope.querySelectorAll<HTMLElement>('h1, h2')).filter(
    (h) => isVisible(h) && !h.closest('[data-no-reveal]') && !leaves.some((l) => l.contains(h)),
  );
  return [...leaves, ...headings].sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  );
}

/** Fade-and-rise reveal, batched so items entering together stagger. */
function setupReveal(scope: HTMLElement) {
  const targets = revealTargets(scope);
  if (!targets.length) return;
  gsap.set(targets, { autoAlpha: 0, y: 56 });
  ScrollTrigger.batch(targets, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        autoAlpha: 1,
        y: 0,
        duration: 0.95,
        ease: 'power3.out',
        stagger: 0.08,
        overwrite: true,
        clearProps: 'transform,opacity,visibility',
      }),
  });
}

/** Image parallax: cover images drift inside their clipped frames while scrolling. */
function setupImageParallax(scope: HTMLElement) {
  scope.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
    const frame = img.parentElement;
    if (!frame || !isVisible(img) || img.closest('[data-no-parallax]')) return;
    if (frame.getBoundingClientRect().height < 120) return;
    if (getComputedStyle(frame).overflow !== 'hidden') return;
    gsap.fromTo(
      img,
      { yPercent: -7, scale: 1.16 },
      {
        yPercent: 7,
        scale: 1.16,
        ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });
}

/** Decorative layers (rings, glows: aria-hidden absolute divs) move at a different depth. */
function setupDecorParallax(scope: HTMLElement) {
  scope.querySelectorAll<HTMLElement>('div[aria-hidden="true"]').forEach((el) => {
    if (!isVisible(el) || getComputedStyle(el).position !== 'absolute') return;
    const host = el.parentElement ?? el;
    gsap.fromTo(
      el,
      { y: -70 },
      { y: 70, ease: 'none', scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  });
}

/**
 * Explicit depth layers: data-depth="0.15" moves an element against the scroll
 * (works on PC and mobile). On PC ScrollSmoother's data-speed / data-lag are applied too.
 */
function setupDepth(scope: HTMLElement) {
  scope.querySelectorAll<HTMLElement>('[data-depth]').forEach((el) => {
    if (!isVisible(el)) return;
    const depth = parseFloat(el.dataset.depth || '0.1');
    // clamp() keeps above-the-fold elements at rest (progress 0) on first paint.
    gsap.fromTo(
      el,
      { yPercent: 0 },
      {
        yPercent: -depth * 100,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'clamp(top bottom)', end: 'bottom top', scrub: true },
      },
    );
  });
  // data-drift="-220": horizontal drift in px across the element's pass through the viewport.
  scope.querySelectorAll<HTMLElement>('[data-drift]').forEach((el) => {
    if (!isVisible(el)) return;
    const dist = parseFloat(el.dataset.drift || '-160');
    gsap.fromTo(
      el.children,
      { x: 0 },
      { x: dist, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  });
  const smoother = ScrollSmoother.get();
  const fx = scope.querySelectorAll<HTMLElement>('[data-speed], [data-lag]');
  if (smoother && fx.length) smoother.effects(fx);
}

/** Refresh trigger positions once late images change the layout. */
function refreshOnImages(scope: HTMLElement) {
  let t = 0;
  const refresh = () => {
    window.clearTimeout(t);
    t = window.setTimeout(() => ScrollTrigger.refresh(), 120);
  };
  scope.querySelectorAll('img').forEach((img) => {
    if (!img.complete) img.addEventListener('load', refresh, { once: true });
  });
  return () => window.clearTimeout(t);
}

/** Build all scroll-driven motion for the current page. Call inside a gsap context. */
export function setupScrollMotion(scope: HTMLElement) {
  setupDepth(scope);
  setupDecorParallax(scope);
  setupImageParallax(scope);
  setupReveal(scope);
  return refreshOnImages(scope);
}
