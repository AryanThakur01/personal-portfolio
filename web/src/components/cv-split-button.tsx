import { useEffect, useId, useRef, useState } from 'react';
import { assets } from '../assets';
import { sfx } from '../utils/sfx';
import { buttonVariants } from './ui/button';

/**
 * "View CV" split button: the main part opens the /resume viewer, the ▾ on
 * its right opens a menu with "Download CV".
 */
export function CvSplitButton() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const itemRef = useRef<HTMLAnchorElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    itemRef.current?.focus();

    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className="relative inline-flex transition-transform duration-150 hover:-translate-y-px">
      <a
        href="/resume"
        className={buttonVariants({
          variant: 'primary',
          className: 'group rounded-r-none hover:translate-y-0',
        })}>
        View CV{' '}
        <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          ↗
        </span>
      </a>
      <button
        ref={toggleRef}
        type="button"
        aria-label="More CV options"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => {
          sfx.keyClick();
          setOpen((o) => !o);
        }}
        className={buttonVariants({
          variant: 'primary',
          className:
            'rounded-l-none hover:translate-y-0 border-l border-[#001a1f]/25 px-3 justify-center',
        })}>
        <span
          aria-hidden="true"
          className={`inline-block transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
          ▾
        </span>
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className="glass animate-cmd-in absolute left-0 top-full mt-2 z-20 min-w-full w-max border border-border p-1 font-mono">
          <a
            ref={itemRef}
            role="menuitem"
            href={assets.resume}
            download="Aryan-Thakur-CV.pdf"
            onClick={() => {
              sfx.navTick();
              setOpen(false);
            }}
            className="flex items-center justify-between gap-6 px-3 py-2.5 text-[12px] text-text no-underline hover:bg-accent-soft hover:text-accent focus-visible:bg-accent-soft focus-visible:text-accent outline-none transition-colors">
            <span className="flex items-center gap-2.5">
              <span className="text-accent">↓</span>
              Download CV
            </span>
            <span className="text-[10px] tracking-[0.1em] text-text-3">
              PDF
            </span>
          </a>
        </div>
      )}
    </div>
  );
}
