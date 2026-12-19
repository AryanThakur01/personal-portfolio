import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBodyScrollLock } from '../../hooks/use-body-scroll-lock';
import { sfx } from '../../utils/sfx';
import {
  ACHIEVEMENTS,
  resetAchievements,
  useAchievements,
} from './achievements';

const OPEN_EVENT = 'portfolio:open-achievements';

export function openAchievements() {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

/**
 * Modal listing every achievement. Mount once; open it with
 * `openAchievements()` or by passing `open`.
 */
export function AchievementsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const unlocked = useAchievements();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useBodyScrollLock(open);

  useEffect(() => {
    const onOpen = () => onOpenChange(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [onOpenChange]);

  // Focus in on open, back to the trigger on close; Esc closes; Tab stays inside.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onOpenChange(false);
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      setConfirmReset(false);
      previous?.focus?.();
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  const total = ACHIEVEMENTS.length;
  const done = unlocked.length;
  const pct = Math.round((done / total) * 100);

  return createPortal(
    <div
      className="fixed inset-0 z-[1000002] flex items-center justify-center p-4"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
      style={{
        background: 'rgba(5, 6, 8, 0.6)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
      }}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="achievements-title"
        className="glass animate-cmd-in w-full max-w-[640px] max-h-[calc(100vh-2rem)] overflow-y-auto no-scrollbar border border-border font-mono">
        {/* Title bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-bg-elev/40">
          <div className="flex items-center gap-2.5">
            <span className="text-amber">★</span>
            <h2
              id="achievements-title"
              className="m-0 text-[12px] font-medium tracking-[0.14em] uppercase text-text">
              achievements.log
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close achievements"
            className="font-mono text-[10px] tracking-[0.1em] uppercase text-text-3 hover:text-accent border border-border hover:border-accent-line bg-transparent px-2 py-1 cursor-pointer transition-colors">
            esc ✕
          </button>
        </div>

        {/* Progress */}
        <div className="px-5 pt-4 pb-3">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-[12px] text-text-2">
              <span className="text-text text-[20px] font-medium">{done}</span>
              <span className="text-text-3"> / {total} unlocked</span>
            </span>
            <span className="text-[12px] text-amber">{pct}%</span>
          </div>
          <div className="h-[3px] bg-border overflow-hidden">
            <div
              className="h-full bg-amber transition-all duration-700"
              style={{
                width: `${pct}%`,
                boxShadow: '0 0 10px rgba(245,158,11,0.6)',
              }}
            />
          </div>
          {done === total && (
            <p className="m-0 mt-3 text-[11px] text-amber">
              100% completion. You found everything. Respect.
            </p>
          )}
        </div>

        {/* Grid */}
        <ul className="list-none m-0 px-5 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ACHIEVEMENTS.map((a) => {
            const got = unlocked.includes(a.id);
            return (
              <li
                key={a.id}
                className={`flex gap-3 p-3 border transition-colors ${
                  got
                    ? 'border-amber/30 bg-amber/[0.05]'
                    : 'border-border bg-bg/30'
                }`}>
                <span
                  className={`text-[14px] leading-none mt-[1px] ${got ? 'text-amber' : 'text-text-4'}`}
                  style={
                    got
                      ? { textShadow: '0 0 10px rgba(245,158,11,0.6)' }
                      : undefined
                  }>
                  {got ? '★' : '☆'}
                </span>
                <span className="flex flex-col gap-1 min-w-0">
                  <span
                    className={`text-[12px] ${got ? 'text-text' : 'text-text-3'}`}>
                    {got ? a.title : '???'}
                  </span>
                  <span className="text-[11px] leading-snug text-text-3">
                    {a.hint}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-5 py-3 border-t border-border text-[10px] tracking-[0.06em] text-text-4">
          <span>progress is saved in this browser</span>
          {done > 0 && (
            <button
              type="button"
              onClick={() => {
                if (confirmReset) {
                  resetAchievements();
                  setConfirmReset(false);
                  sfx.keyClick();
                } else {
                  setConfirmReset(true);
                }
              }}
              className={`font-mono text-[10px] tracking-[0.08em] bg-transparent border px-2 py-1 cursor-pointer transition-colors ${
                confirmReset
                  ? 'text-red border-red/50'
                  : 'text-text-3 border-border hover:text-text-2'
              }`}>
              {confirmReset ? 'click again to reset' : 'reset progress'}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
