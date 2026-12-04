import { useEffect, useRef, useState } from 'react';
import { useInView } from '../../hooks/use-in-view';
import { useMotion } from '../../hooks/use-motion-context';
import { cn } from '../../utils';

export type RevealVariant = 'fade-up' | 'fade-left' | 'clip-up' | 'scale';

interface RevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  /** If provided, overrides IntersectionObserver and drives visibility directly */
  show?: boolean;
  className?: string;
}

const HIDDEN_STYLE: Record<RevealVariant, React.CSSProperties> = {
  'fade-up': {
    opacity: 0,
    transform: 'translate3d(0, 18px, 0)',
  },
  'fade-left': {
    opacity: 0,
    transform: 'translate3d(-16px, 0, 0)',
  },
  'clip-up': {
    opacity: 0,
    clipPath: 'inset(0 0 100% 0)',
    transform: 'translate3d(0, 10px, 0)',
  },
  scale: {
    opacity: 0,
    transform: 'scale(0.96) translate3d(0, 8px, 0)',
  },
};

const VISIBLE_STYLE: Record<RevealVariant, React.CSSProperties> = {
  'fade-up': {
    opacity: 1,
    transform: 'translate3d(0, 0, 0)',
  },
  'fade-left': {
    opacity: 1,
    transform: 'translate3d(0, 0, 0)',
  },
  'clip-up': {
    opacity: 1,
    clipPath: 'inset(0 0 0% 0)',
    transform: 'translate3d(0, 0, 0)',
  },
  scale: {
    opacity: 1,
    transform: 'scale(1) translate3d(0, 0, 0)',
  },
};

export function Reveal({
  children,
  variant = 'fade-up',
  delay = 0,
  duration = 520,
  show,
  className,
}: RevealProps) {
  const { ref, visible } = useInView<HTMLDivElement>();
  const { fxEnabled } = useMotion();

  const isShown = !fxEnabled || (show !== undefined ? show : visible);

  return (
    <div
      ref={show === undefined ? ref : undefined}
      className={cn(className)}
      style={{
        ...(isShown ? VISIBLE_STYLE[variant] : HIDDEN_STYLE[variant]),
        transition: fxEnabled
          ? `opacity ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, clip-path ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`
          : undefined,
        willChange: fxEnabled && !isShown ? 'transform, opacity' : undefined,
      }}>
      {children}
    </div>
  );
}

const GLYPHS = '01abcdefx_/<>[]#*';

interface TextScrambleProps {
  text: string;
  active?: boolean;
  duration?: number;
  delay?: number;
  className?: string;
  onHover?: boolean;
}

export function TextScramble({
  text,
  active = true,
  duration = 480,
  delay = 0,
  className,
  onHover = false,
}: TextScrambleProps) {
  const { fxEnabled } = useMotion();
  const [display, setDisplay] = useState(text);
  const [hoverTick, setHoverTick] = useState(0);
  const rafRef = useRef(0);

  useEffect(() => {
    if (!fxEnabled || !active) {
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let start = 0;

    const run = () => {
      const step = (now: number) => {
        if (!start) start = now;
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / duration);
        const settled = Math.floor(progress * text.length);

        let out = '';
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (ch === ' ' || ch === '\n') {
            out += ch;
          } else if (i < settled) {
            out += ch;
          } else {
            out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
        }
        setDisplay(out);

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          setDisplay(text);
        }
      };

      rafRef.current = requestAnimationFrame(step);
    };

    if (delay > 0) {
      timeoutId = setTimeout(run, delay);
    } else {
      run();
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [text, active, duration, delay, fxEnabled, hoverTick]);

  const rendered = fxEnabled && active ? display : text;

  return (
    <span
      className={className}
      onMouseEnter={onHover ? () => setHoverTick((t) => t + 1) : undefined}>
      {rendered}
    </span>
  );
}

interface TypewriterProps {
  text: string;
  active?: boolean;
  speedMs?: number;
  className?: string;
}

export function Typewriter({
  text,
  active = true,
  speedMs = 34,
  className,
}: TypewriterProps) {
  const { fxEnabled } = useMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!fxEnabled || !active) return;

    let timer: ReturnType<typeof setInterval> | undefined;
    const resetId = requestAnimationFrame(() => {
      setCount(0);
      let idx = 0;
      timer = setInterval(() => {
        idx += 1;
        setCount(idx);
        if (idx >= text.length && timer) {
          clearInterval(timer);
        }
      }, speedMs);
    });

    return () => {
      cancelAnimationFrame(resetId);
      if (timer) clearInterval(timer);
    };
  }, [text, active, speedMs, fxEnabled]);

  const output = fxEnabled ? text.slice(0, active ? count : 0) : text;
  const done = !fxEnabled || count >= text.length;

  return (
    <span className={cn('inline-grid align-top', className)}>
      {/* Ghost copy reserves exact multi-line width/height so typing never shifts surrounding UI */}
      <span
        aria-hidden="true"
        className="invisible select-none col-start-1 row-start-1 pointer-events-none">
        {text}
      </span>
      <span className="col-start-1 row-start-1">
        {output}
        {!done && (
          <span
            className="inline-block w-[0.55ch] h-[1em] bg-accent align-middle ml-0.5"
            style={{ animation: 'blink 0.8s step-end infinite' }}
          />
        )}
      </span>
    </span>
  );
}

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function SpotlightCard({
  children,
  className,
  onMouseMove,
  ...rest
}: SpotlightCardProps) {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
    onMouseMove?.(e);
  };

  return (
    <div
      className={cn('spotlight-card', className)}
      onMouseMove={handleMouseMove}
      {...rest}>
      {children}
    </div>
  );
}
