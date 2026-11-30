/**
 * One global pointer tracker drives every cursor-reactive surface.
 * It writes CSS custom properties on the single card under the cursor:
 *   --mx/--my  pointer position in px (spotlight)      --o   spotlight opacity
 *   --px/--py  normalised offset from centre (-0.5..0.5) for tilt and parallax layers
 * `.tilt` and `.parallax` elements get `is-active` while hovered. All effects live in CSS (index.css),
 * updates are batched with requestAnimationFrame, and nothing runs on touch-only or reduced-motion devices.
 */
let installed = false;

export function installPointerEffects() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  // Lighter glass on weaker devices: fewer cores / little memory get a smaller blur radius and no drifting light fields.
  const nav = navigator as Navigator & { deviceMemory?: number };
  if ((nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 4)) document.documentElement.classList.add('lite');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active: HTMLElement | null = null;
  let frame = 0;
  let lastEvent: PointerEvent | null = null;

  const release = (el: HTMLElement) => {
    el.style.setProperty('--o', '0');
    el.style.setProperty('--px', '0');
    el.style.setProperty('--py', '0');
    el.classList.remove('is-active');
  };

  const apply = () => {
    frame = 0;
    const e = lastEvent;
    if (!e) return;
    const target = (e.target as Element | null)?.closest?.('.spot, .parallax') as HTMLElement | null;
    if (target !== active) {
      if (active) release(active);
      active = target;
    }
    if (!active) return;
    const r = active.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    active.style.setProperty('--mx', `${x}px`);
    active.style.setProperty('--my', `${y}px`);
    active.style.setProperty('--o', '1');
    if (!reduced.matches && (active.classList.contains('tilt') || active.classList.contains('parallax'))) {
      active.style.setProperty('--px', (x / r.width - 0.5).toFixed(3));
      active.style.setProperty('--py', (y / r.height - 0.5).toFixed(3));
      active.classList.add('is-active');
    }
  };

  window.addEventListener('pointermove', (e) => {
    if (!fine.matches || e.pointerType !== 'mouse') return;
    lastEvent = e;
    if (!frame) frame = requestAnimationFrame(apply);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { if (active) release(active); active = null; });
  window.addEventListener('blur', () => { if (active) release(active); active = null; });
}
