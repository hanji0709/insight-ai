/**
 * Layer outside #smooth-wrapper for anything that must stay `position: fixed`
 * (ScrollSmoother transforms its content, which would otherwise break fixed elements).
 */
export function fixedRoot(): HTMLElement {
  let el = document.getElementById('fixed-root');
  if (!el) {
    el = document.createElement('div');
    el.id = 'fixed-root';
    document.body.appendChild(el);
  }
  return el;
}
