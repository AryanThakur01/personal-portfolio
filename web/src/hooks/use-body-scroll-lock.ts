import { useEffect } from 'react';

/**
 * Locks background page scrolling while a modal/overlay is open and
 * compensates for scrollbar width to avoid horizontal layout shift.
 */
export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;

    const root = document.documentElement;
    const scrollbarW = window.innerWidth - root.clientWidth;
    const prevOverflow = root.style.overflow;
    const prevPad = root.style.paddingRight;

    root.style.overflow = 'hidden';
    if (scrollbarW > 0) {
      root.style.paddingRight = `${scrollbarW}px`;
    }

    return () => {
      root.style.overflow = prevOverflow;
      root.style.paddingRight = prevPad;
    };
  }, [locked]);
}
