import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotion } from '../../hooks/use-motion-context';
import { useBodyScrollLock } from '../../hooks/use-body-scroll-lock';
import { sfx } from '../../utils/sfx';

interface BootLine {
  ts: string;
  sub: string;
  msg: string;
  status: 'OK' | 'INIT' | 'READY';
  delay: number;
}

const BOOT_LINES: BootLine[] = [
  {
    ts: '0.004',
    sub: 'EFI/BIOS',
    msg: 'aryanthakur.dev runtime v2.14.0 (arm64)',
    status: 'INIT',
    delay: 60,
  },
  {
    ts: '0.019',
    sub: 'EDGE/CDN',
    msg: 'resolving cloudfront PoP · tls 1.3 handshake',
    status: 'OK',
    delay: 190,
  },
  {
    ts: '0.041',
    sub: 'HYDRATE',
    msg: 'mounting react@19 + tanstack router tree',
    status: 'OK',
    delay: 340,
  },
  {
    ts: '0.068',
    sub: 'TELEMETRY',
    msg: 'attaching scroll parallax & rAF pointer hooks',
    status: 'OK',
    delay: 500,
  },
  {
    ts: '0.094',
    sub: 'EXEC',
    msg: '/usr/bin/aryanthakur --interactive',
    status: 'READY',
    delay: 670,
  },
];

export function BootLoader() {
  const { booted, bootRun, fxEnabled, finishBoot } = useMotion();
  const [visibleLines, setVisibleLines] = useState(0);
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const finishedRef = useRef(false);

  useBodyScrollLock(!booted && fxEnabled);

  const dismiss = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setProgress(100);
    setVisibleLines(BOOT_LINES.length);
    setExiting(true);
    if (bootRun > 0) {
      sfx.bootBeep();
    }
    setTimeout(() => {
      finishBoot();
    }, 340);
  }, [bootRun, finishBoot]);

  useEffect(() => {
    if (booted) return;
    if (!fxEnabled) {
      const id = requestAnimationFrame(() => finishBoot());
      return () => cancelAnimationFrame(id);
    }

    finishedRef.current = false;

    const initId = requestAnimationFrame(() => {
      setVisibleLines(0);
      setProgress(0);
      setExiting(false);
    });

    const timers: ReturnType<typeof setTimeout>[] = [];

    BOOT_LINES.forEach((line, idx) => {
      timers.push(
        setTimeout(() => {
          setVisibleLines(idx + 1);
          setProgress(Math.round(((idx + 1) / BOOT_LINES.length) * 100));
          if (bootRun > 0) {
            sfx.keyClick();
          }
        }, line.delay),
      );
    });

    // Auto-complete cleanly right after last line
    timers.push(setTimeout(dismiss, 980));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(initId);
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [booted, bootRun, fxEnabled, dismiss, finishBoot]);

  if (booted || !fxEnabled) return null;

  return (
    <div
      role="status"
      aria-label="Loading portfolio runtime"
      onClick={dismiss}
      className="fixed inset-0 z-[9999999] bg-bg flex items-center justify-center px-5 cursor-pointer select-none overflow-hidden"
      style={{
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'translate3d(0, -14px, 0) scale(1.01)' : 'none',
        clipPath: exiting ? 'inset(0 0 100% 0)' : 'inset(0 0 0% 0)',
        transition:
          'opacity 320ms cubic-bezier(0.22, 1, 0.36, 1), transform 340ms cubic-bezier(0.22, 1, 0.36, 1), clip-path 340ms cubic-bezier(0.77, 0, 0.175, 1)',
      }}>
      {/* Subtle grid + scanlines */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(#222 1px, transparent 1px), linear-gradient(90deg, #222 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="crt-scanlines absolute inset-0 pointer-events-none opacity-35" />

      <div className="relative z-10 w-full max-w-[600px] border border-border bg-bg-card/95 backdrop-blur-sm shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-bg-elev font-mono text-[10px] tracking-[0.14em] uppercase text-text-3">
          <span className="flex items-center gap-2 text-text-2">
            <span
              className="w-2 h-2 rounded-full bg-accent"
              style={{ boxShadow: '0 0 8px rgba(6,182,212,0.8)' }}
            />
            KERNEL INIT · /DEV/CONSOLE
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dismiss();
            }}
            className="font-mono text-[10px] tracking-[0.12em] uppercase text-text-3 hover:text-accent transition-colors bg-transparent border-0 cursor-pointer p-0">
            [SKIP · ESC]
          </button>
        </div>

        {/* POST log */}
        <div className="p-5 font-mono text-[12px] leading-[1.7] min-h-[168px]">
          {BOOT_LINES.slice(0, visibleLines).map((line) => (
            <div
              key={line.ts}
              className="flex items-baseline justify-between gap-3">
              <div className="min-w-0 truncate">
                <span className="text-text-4 mr-2">[{line.ts}s]</span>
                <span className="text-accent mr-2">{line.sub.padEnd(9, ' ')}</span>
                <span className="text-text-2">{line.msg}</span>
              </div>
              <span
                className={
                  line.status === 'READY'
                    ? 'text-accent shrink-0'
                    : line.status === 'OK'
                      ? 'text-green shrink-0'
                      : 'text-text-3 shrink-0'
                }>
                [{line.status}]
              </span>
            </div>
          ))}
          {visibleLines < BOOT_LINES.length && (
            <div className="mt-1 flex items-center gap-2 text-text-3">
              <span className="text-accent">›</span>
              <span
                className="inline-block w-[7px] h-[14px] bg-accent"
                style={{ animation: 'blink 0.7s step-end infinite' }}
              />
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="px-5 pb-4 pt-1">
          <div className="flex justify-between font-mono text-[10px] tracking-[0.12em] uppercase text-text-3 mb-1.5">
            <span>MOUNTING SYSTEMS PORTFOLIO</span>
            <span className="text-accent">{progress}%</span>
          </div>
          <div className="h-[3px] w-full bg-bg-elev overflow-hidden">
            <div
              className="h-full bg-accent"
              style={{
                width: `${progress}%`,
                boxShadow: '0 0 12px rgba(6,182,212,0.75)',
                transition: 'width 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
