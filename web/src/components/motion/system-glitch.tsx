import { useCallback, useEffect, useState } from 'react';
import { Mail, Wrench, AlertTriangle } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/use-body-scroll-lock';
import { useMotion } from '../../hooks/use-motion-context';
import { sfx } from '../../utils/sfx';
import { buttonVariants } from '../ui/button';

const GLITCH_EVENT = 'portfolio:glitch';

export function triggerSystemGlitch() {
  window.dispatchEvent(new CustomEvent(GLITCH_EVENT));
}

type GlitchPhase = 'idle' | 'glitching' | 'modal';

const SLICES = [
  { top: '14%', height: '2px', bg: 'rgba(6, 182, 212, 0.45)', delay: '0ms' },
  { top: '31%', height: '3px', bg: 'rgba(239, 68, 68, 0.35)', delay: '40ms' },
  { top: '52%', height: '1.5px', bg: 'rgba(237, 237, 237, 0.35)', delay: '80ms' },
  { top: '68%', height: '4px', bg: 'rgba(6, 182, 212, 0.3)', delay: '20ms' },
  { top: '84%', height: '2px', bg: 'rgba(239, 68, 68, 0.4)', delay: '60ms' },
];

export function SystemGlitch() {
  const [phase, setPhase] = useState<GlitchPhase>('idle');
  const [triedSelfFix, setTriedSelfFix] = useState(false);
  const { reducedMotion } = useMotion();

  useBodyScrollLock(phase !== 'idle');

  const reset = useCallback(() => {
    setPhase('idle');
    setTriedSelfFix(false);
    delete document.documentElement.dataset.glitch;
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const onTrigger = () => {
      if (timer) clearTimeout(timer);
      setTriedSelfFix(false);
      sfx.glitchStatic();

      if (reducedMotion) {
        document.documentElement.dataset.glitch = 'crashed';
        setPhase('modal');
        return;
      }

      document.documentElement.dataset.glitch = 'active';
      setPhase('glitching');

      timer = setTimeout(() => {
        document.documentElement.dataset.glitch = 'crashed';
        setPhase('modal');
      }, 650);
    };

    window.addEventListener(GLITCH_EVENT, onTrigger);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener(GLITCH_EVENT, onTrigger);
      delete document.documentElement.dataset.glitch;
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (phase !== 'modal') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        reset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, reset]);

  if (phase === 'idle') return null;

  if (phase === 'glitching') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[9999999] pointer-events-none overflow-hidden">
        <div className="crt-scanlines absolute inset-0 opacity-75" />
        {SLICES.map((slice, idx) => (
          <div
            key={idx}
            className="absolute left-0 right-0"
            style={{
              top: slice.top,
              height: slice.height,
              background: slice.bg,
              mixBlendMode: 'screen',
              animation: `glitch-slice 180ms steps(2, end) ${slice.delay} infinite`,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="System glitch recovery"
      onClick={reset}
      className="fixed inset-0 z-[9999999] flex items-center justify-center px-4 overscroll-contain"
      style={{
        background: 'rgba(5, 6, 8, 0.82)',
        backdropFilter: 'blur(6px)',
      }}>
      <div className="crt-scanlines absolute inset-0 pointer-events-none opacity-30" />

      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-cmd-in relative z-10 w-full max-w-[500px] border border-red/40 bg-bg-card shadow-2xl overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-bg-elev font-mono text-[10px] tracking-[0.14em] uppercase">
          <span className="flex items-center gap-2 text-red">
            <span
              className="w-2 h-2 rounded-full bg-red"
              style={{ boxShadow: '0 0 8px rgba(239,68,68,0.85)' }}
            />
            ERR_SYSTEM_GLITCH · 0x0000DEAD
          </span>
          <span className="text-text-3">SUPPORT REQUIRED</span>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 p-2 border border-red/30 bg-red/10 text-red shrink-0">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h3 className="font-mono font-medium text-[20px] tracking-[-0.02em] text-text m-0">
                Your system glitched.
              </h3>
              <p className="font-mono text-[12px] text-text-2 leading-relaxed mt-2 mb-0">
                Runtime integrity check failed in sector{' '}
                <span className="text-red">0x7f</span>. Looks like you really
                need{' '}
                <span className="text-accent">
                  Aryan&apos;s support
                </span>{' '}
                to fix your technical problem.
              </p>
            </div>
          </div>

          {/* Terminal output revealed when clicking "Fix Myself" */}
          {triedSelfFix && (
            <div className="animate-drawer-in border border-amber/35 bg-[#050608] px-3.5 py-3 font-mono text-[12px] leading-relaxed">
              <div className="text-text-3">
                <span className="text-accent mr-2">$</span>
                sudo fix --self
              </div>
              <div className="text-amber mt-1">
                › just click outside this dialog, dummy.{' '}
                <span className="text-text-3">¯\_(ツ)_/¯</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-border">
            <button
              type="button"
              onClick={() => {
                sfx.errorBeep();
                setTriedSelfFix(true);
              }}
              className={buttonVariants({
                variant: 'secondary',
                size: 'sm',
                className: triedSelfFix
                  ? 'border-amber/40 text-amber'
                  : undefined,
              })}>
              <Wrench size={13} />
              Fix Myself
            </button>

            <a
              href="mailto:aryan197297@gmail.com?subject=Technical%20support%20needed%20-%20my%20system%20glitched&body=Hey%20Aryan%2C%20my%20system%20glitched%20and%20I%20need%20your%20technical%20support."
              className={buttonVariants({
                variant: 'primary',
                size: 'sm',
              })}>
              <Mail size={13} />
              Contact Aryan
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
