import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, useGSAP);

/** ScrollSmoother runs only at PC widths; mobile keeps native scrolling (sticky bars stay intact). */
export const DESKTOP_MQ = '(min-width: 769px)';
export const MOBILE_MQ = '(max-width: 768px)';
export const REDUCED_MQ = '(prefers-reduced-motion: reduce)';

export const prefersReducedMotion = () => window.matchMedia(REDUCED_MQ).matches;

/** Scroll the page to the top, through the smoother when it is active. */
export function scrollToTop() {
  const smoother = ScrollSmoother.get();
  if (smoother) smoother.scrollTo(0, false);
  window.scrollTo(0, 0);
}

export { gsap, ScrollTrigger, ScrollSmoother, useGSAP };
