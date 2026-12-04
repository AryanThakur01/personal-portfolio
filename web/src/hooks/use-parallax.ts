import { useEffect, useRef } from 'react';
import { useMotion } from './use-motion-context';

interface ParallaxOptions {
  /** Enable mouse pointer tracking relative to element center (-1..1) */
  pointer?: boolean;
  /** Clamp scroll progress between 0..1 relative to element visibility */
  trackProgress?: boolean;
}

/**
 * Lightweight GPU-only parallax driver.
 * Writes `--py` (px offset from viewport center), `--p` (0..1 progress through viewport),
 * and `--mx` / `--my` (-1..1 normalized pointer offset) directly to the element's style.
 * Zero React re-renders on scroll or pointer move.
 */
export function useParallax<T extends HTMLElement = HTMLElement>({
  pointer = false,
  trackProgress = true,
}: ParallaxOptions = {}) {
  const ref = useRef<T>(null);
  const { fxEnabled } = useMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!fxEnabled) {
      el.style.setProperty('--py', '0px');
      el.style.setProperty('--p', '0');
      el.style.setProperty('--mx', '0');
      el.style.setProperty('--my', '0');
      el.style.setProperty('--px-pct', '50%');
      el.style.setProperty('--py-pct', '50%');
      return;
    }

    let rafId = 0;
    let targetMx = 0;
    let targetMy = 0;
    let curMx = 0;
    let curMy = 0;
    let pctX = 50;
    let pctY = 50;

    const tick = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      if (trackProgress) {
        // 0 when top enters bottom of viewport, 1 when bottom leaves top
        const total = vh + rect.height;
        const p = total > 0 ? Math.min(1, Math.max(0, (vh - rect.top) / total)) : 0;
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        el.style.setProperty('--p', p.toFixed(4));
        el.style.setProperty('--py', `${(-centerOffset * 0.15).toFixed(2)}px`);
      }

      if (pointer) {
        curMx += (targetMx - curMx) * 0.12;
        curMy += (targetMy - curMy) * 0.12;
        el.style.setProperty('--mx', curMx.toFixed(4));
        el.style.setProperty('--my', curMy.toFixed(4));
        el.style.setProperty('--px-pct', `${pctX.toFixed(1)}%`);
        el.style.setProperty('--py-pct', `${pctY.toFixed(1)}%`);

        if (
          Math.abs(targetMx - curMx) > 0.002 ||
          Math.abs(targetMy - curMy) > 0.002
        ) {
          rafId = requestAnimationFrame(tick);
        }
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetMx = Math.max(-1, Math.min(1, nx));
      targetMy = Math.max(-1, Math.min(1, ny));
      pctX = ((e.clientX - rect.left) / rect.width) * 100;
      pctY = ((e.clientY - rect.top) / rect.height) * 100;
      schedule();
    };

    const onMouseLeave = () => {
      targetMx = 0;
      targetMy = 0;
      schedule();
    };

    schedule();
    if (trackProgress) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule, { passive: true });
    }
    if (pointer) {
      el.addEventListener('mousemove', onMouseMove, { passive: true });
      el.addEventListener('mouseleave', onMouseLeave, { passive: true });
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (trackProgress) {
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
      }
      if (pointer) {
        el.removeEventListener('mousemove', onMouseMove);
        el.removeEventListener('mouseleave', onMouseLeave);
      }
    };
  }, [fxEnabled, pointer, trackProgress]);

  return ref;
}
