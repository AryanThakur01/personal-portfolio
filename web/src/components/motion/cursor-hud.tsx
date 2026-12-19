import { useEffect, useRef, useState } from 'react';
import { useMotion } from '../../hooks/use-motion-context';

const INTERACTIVE =
  'a, button, [role="button"], input, textarea, select, summary, label';

function describe(el: Element): string {
  const tag = el.tagName.toLowerCase();
  if (tag === 'a') {
    const href = el.getAttribute('href') ?? '';
    const short = href.length > 22 ? `${href.slice(0, 21)}…` : href;
    return `<a href="${short}">`;
  }
  if (tag === 'input' || tag === 'textarea') return `<${tag} />`;
  const label = (el.getAttribute('aria-label') || el.textContent || '').trim();
  const short = label.length > 16 ? `${label.slice(0, 15)}…` : label;
  return short ? `<${tag}>${short}` : `<${tag}>`;
}

/**
 * Terminal-style reticle that trails the native cursor. Shows live
 * coordinates, and the element tag when hovering something clickable.
 * Fine pointers only; the native cursor stays visible.
 */
export function CursorHud() {
  const { fxEnabled } = useMotion();
  const [finePointer] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: fine)').matches,
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const active = fxEnabled && finePointer;

  useEffect(() => {
    if (!active) return;
    const root = rootRef.current;
    const box = boxRef.current;
    const label = labelRef.current;
    if (!root || !box || !label) return;

    let tx = -100;
    let ty = -100;
    let x = tx;
    let y = ty;
    let size = 26;
    let targetSize = 26;
    let hoverText = '';
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        x = tx;
        y = ty;
        root.style.opacity = '1';
      }
      const target = (e.target as Element | null)?.closest?.(INTERACTIVE);
      targetSize = target ? 40 : 26;
      hoverText = target ? describe(target) : '';
      box.dataset.hot = target ? '1' : '0';
    };
    const onLeave = () => {
      visible = false;
      root.style.opacity = '0';
    };
    const onDown = () => {
      targetSize = 18;
    };
    const onUp = () => {
      targetSize = hoverText ? 40 : 26;
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      x += (tx - x) * 0.25;
      y += (ty - y) * 0.25;
      size += (targetSize - size) * 0.2;
      root.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      box.style.width = `${size}px`;
      box.style.height = `${size}px`;
      label.textContent =
        hoverText ||
        `x:${String(Math.round(tx)).padStart(4, '0')} y:${String(Math.round(ty)).padStart(4, '0')}`;
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[2000000] pointer-events-none"
      style={{
        opacity: 0,
        transition: 'opacity 200ms ease',
        willChange: 'transform',
      }}>
      <div
        ref={boxRef}
        className="cursor-reticle absolute -translate-x-1/2 -translate-y-1/2"
        style={{ width: 26, height: 26 }}>
        <span className="absolute top-0 left-0 w-2 h-2 border-t border-l" />
        <span className="absolute top-0 right-0 w-2 h-2 border-t border-r" />
        <span className="absolute bottom-0 left-0 w-2 h-2 border-b border-l" />
        <span className="absolute bottom-0 right-0 w-2 h-2 border-b border-r" />
      </div>
      <span
        ref={labelRef}
        className="absolute left-4 top-4 font-mono text-[9px] tracking-[0.08em] text-accent/80 whitespace-pre bg-bg/70 px-1 py-[1px]"
      />
    </div>
  );
}
