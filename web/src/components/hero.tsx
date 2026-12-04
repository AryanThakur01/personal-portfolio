import { useISTClock } from '../hooks/use-ist-clock';
import { useMotion } from '../hooks/use-motion-context';
import { useParallax } from '../hooks/use-parallax';
import { buttonVariants } from './ui/button';
import { sectionNum } from '../data/sections';
import { Reveal, TextScramble, Typewriter } from './motion/primitives';
import { openCommandPalette } from './motion/command-palette';

const PERIPHERAL_NODES = [
  {
    text: '0x7fff5fbff8a0 // stack_ptr',
    pos: 'top-[13%] left-[4%] hidden lg:block',
    depth: 0.45,
    mx: -10,
    my: -6,
  },
  {
    text: 'λ nodejs20.x · arm64 · 512MB',
    pos: 'top-[17%] right-[5%] hidden md:block',
    depth: 0.75,
    mx: 14,
    my: -10,
  },
  {
    text: 'p95: 118ms · uptime: 99.987%',
    pos: 'bottom-[22%] right-[6%] hidden lg:block',
    depth: -0.5,
    mx: 12,
    my: 8,
  },
  {
    text: 'oidc -> aws // zero static keys',
    pos: 'bottom-[15%] left-[5%] hidden lg:block',
    depth: -0.35,
    mx: -8,
    my: 10,
  },
];

function GridBackground() {
  return (
    <>
      <div
        className="absolute -inset-12 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(#222 1px, transparent 1px), linear-gradient(90deg, #222 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          opacity: 0.36,
          maskImage:
            'radial-gradient(ellipse at center, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 74%)',
          transform:
            'translate3d(calc(var(--mx, 0) * -6px), calc(var(--py, 0px) * -0.45), 0)',
          willChange: 'transform',
        }}
      />
      {/* Cursor-reactive cyan radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(620px circle at var(--px-pct, 50%) var(--py-pct, 45%), rgba(6, 182, 212, 0.085), transparent 65%)',
        }}
      />
    </>
  );
}

function ParallaxCodeFragments() {
  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden select-none"
      aria-hidden="true">
      {PERIPHERAL_NODES.map((node, idx) => (
        <div
          key={node.text}
          className={`absolute font-mono text-[10px] tracking-[0.12em] text-text-3/45 border border-border/50 bg-bg/50 px-2.5 py-1 ${node.pos}`}
          style={{
            transform: `translate3d(calc(var(--mx, 0) * ${node.mx}px), calc(var(--py, 0px) * ${node.depth} + var(--my, 0) * ${node.my}px), 0)`,
            animation: `float-code ${5.2 + idx * 0.9}s ease-in-out infinite`,
            willChange: 'transform',
          }}>
          <span className="text-accent/60 mr-1.5">::</span>
          {node.text}
        </div>
      ))}
    </div>
  );
}

function CircuitTraces({ active }: { active: boolean }) {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none opacity-55"
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{
        transform:
          'translate3d(calc(var(--mx, 0) * -10px), calc(var(--py, 0px) * -0.25), 0)',
        willChange: 'transform',
      }}>
      <defs>
        <linearGradient id="fade-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
          <stop offset="60%" stopColor="#06b6d4" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="fade-r" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
          <stop offset="60%" stopColor="#06b6d4" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Static dim traces */}
      <g stroke="#222" strokeWidth="1" fill="none">
        <path d="M 0 720 L 240 720 L 280 680 L 520 680 L 560 640 L 760 640" />
        <path d="M 1440 200 L 1200 200 L 1160 240 L 980 240 L 940 280 L 760 280" />
        <path d="M 0 120 L 120 120 L 140 140 L 360 140" />
        <path d="M 1440 820 L 1280 820 L 1240 780 L 1080 780" />
      </g>

      {/* Glowing accent traces with draw-in */}
      <g fill="none" strokeWidth="1.25">
        <path
          id="trace-l"
          d="M 0 720 L 240 720 L 280 680 L 520 680 L 560 640 L 760 640"
          stroke="url(#fade-l)"
          strokeDasharray="900"
          strokeDashoffset={active ? 0 : 900}
          style={{
            transition: 'stroke-dashoffset 1200ms cubic-bezier(0.22, 1, 0.36, 1) 120ms',
          }}
        />
        <path
          id="trace-r"
          d="M 1440 200 L 1200 200 L 1160 240 L 980 240 L 940 280 L 760 280"
          stroke="url(#fade-r)"
          strokeDasharray="900"
          strokeDashoffset={active ? 0 : 900}
          style={{
            transition: 'stroke-dashoffset 1200ms cubic-bezier(0.22, 1, 0.36, 1) 240ms',
          }}
        />
      </g>

      {/* Traveling data packets */}
      {active && (
        <g>
          <circle r="2.6" fill="#06b6d4" opacity="0.9">
            <animateMotion
              dur="4.4s"
              repeatCount="indefinite"
              path="M 0 720 L 240 720 L 280 680 L 520 680 L 560 640 L 760 640"
            />
          </circle>
          <circle r="2.4" fill="#22c55e" opacity="0.85">
            <animateMotion
              dur="5.2s"
              begin="1.1s"
              repeatCount="indefinite"
              path="M 1440 200 L 1200 200 L 1160 240 L 980 240 L 940 280 L 760 280"
            />
          </circle>
          <circle r="2" fill="#06b6d4" opacity="0.7">
            <animateMotion
              dur="3.6s"
              begin="0.5s"
              repeatCount="indefinite"
              path="M 0 120 L 120 120 L 140 140 L 360 140"
            />
          </circle>
        </g>
      )}

      {/* Terminal dots */}
      <g fill="#06b6d4">
        <circle cx="760" cy="640" r="2.5" />
        <circle cx="760" cy="280" r="2.5" />
        <circle cx="360" cy="140" r="2" opacity="0.6" />
        <circle cx="1080" cy="780" r="2" opacity="0.6" />
      </g>
    </svg>
  );
}

export function Hero() {
  const time = useISTClock();
  const { booted, replayBoot, fxEnabled } = useMotion();
  const parallaxRef = useParallax<HTMLElement>({
    pointer: true,
    trackProgress: true,
  });

  return (
    <section
      ref={parallaxRef}
      id="top"
      className="relative min-h-[calc(100vh-3rem)] flex flex-col justify-center overflow-hidden bg-bg">
      <GridBackground />
      <ParallaxCodeFragments />
      <CircuitTraces active={booted} />

      <div
        className="relative z-10 max-w-[1240px] w-full mx-auto px-4 sm:px-8 py-12 sm:py-20"
        style={{
          transform:
            'translate3d(0, calc(var(--py, 0px) * 0.16), 0)',
          willChange: 'transform',
        }}>
        {/* Meta row */}
        <Reveal show={booted} variant="fade-left" delay={40} duration={480}>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-2 mb-8 font-mono text-[11px] tracking-widest uppercase text-text-3">
            <span>
              <b className="text-text-2 font-medium">{sectionNum('hero')}</b> /
              IDENTITY
            </span>
            <span>
              LOC <b className="text-text-2 font-medium">DEHRADUN · IST</b>
            </span>
            <span>
              LOCAL <b className="text-text-2 font-medium">{time}</b>
            </span>
            {fxEnabled && (
              <button
                type="button"
                onClick={replayBoot}
                className="font-mono text-[10px] tracking-[0.14em] uppercase text-text-3 hover:text-accent border border-border hover:border-accent-line px-2 py-0.5 bg-bg-card/70 cursor-pointer transition-colors">
                ↻ replay boot
              </button>
            )}
          </div>
        </Reveal>

        {/* Name */}
        <Reveal show={booted} variant="clip-up" delay={110} duration={560}>
          <h1
            className="font-mono font-medium leading-[1.02] tracking-[-0.035em] mb-5 text-text"
            style={{ fontSize: 'clamp(48px, 7.5vw, 96px)' }}>
            <TextScramble text="Aryan" active={booted} duration={420} onHover />
            <br />
            <TextScramble
              text="Thakur"
              active={booted}
              duration={520}
              delay={90}
              onHover
            />
            <span
              className="inline-block w-[0.45ch] h-[0.85em] bg-accent align-middle ml-1 translate-y-[-0.05em]"
              style={{
                animation: 'blink 1.1s step-end infinite',
                boxShadow: '0 0 12px rgba(6, 182, 212, 0.5)',
              }}
            />
          </h1>
        </Reveal>

        {/* Programmer tagline */}
        <Reveal show={booted} variant="fade-up" delay={240} duration={520}>
          <p className="font-mono text-[13px] sm:text-[14px] text-text-2 mb-8 max-w-[600px] leading-relaxed">
            <span className="text-accent mr-2">//</span>
            <Typewriter
              text="Systems-first full stack engineer. Building software that degrades gracefully and survives prod."
              active={booted}
              speedMs={16}
            />
          </p>
        </Reveal>

        {/* CTAs */}
        <Reveal show={booted} variant="fade-up" delay={340} duration={520}>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#experience"
              className={buttonVariants({
                variant: 'primary',
                className: 'group',
              })}>
              View Experience{' '}
              <span className="transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </a>
            <a
              href="#infra"
              className={buttonVariants({
                variant: 'secondary',
                className: 'group',
              })}>
              View Infrastructure{' '}
              <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                ↗
              </span>
            </a>
            <button
              type="button"
              onClick={openCommandPalette}
              className="hidden sm:inline-flex items-center gap-2 font-mono text-[11px] text-text-3 hover:text-accent px-3 py-[10px] border border-dashed border-border hover:border-accent-line rounded-[4px] bg-transparent cursor-pointer transition-colors">
              <span>Press</span>
              <kbd className="text-text-2 bg-bg-elev px-1.5 py-0.5 border border-border rounded-[2px]">
                ⌘K
              </kbd>
              <span>for shell commands</span>
            </button>
          </div>
        </Reveal>
      </div>

      {/* Bottom scroll telemetry cue */}
      <div
        aria-hidden="true"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 font-mono text-[9px] tracking-[0.2em] uppercase text-text-3 pointer-events-none"
        style={{
          opacity: booted ? 0.7 : 0,
          transition: 'opacity 600ms ease 500ms',
        }}>
        <span>SCROLL // 0x02</span>
        <div className="w-px h-6 bg-border relative overflow-hidden">
          <div
            className="w-full h-3 bg-accent"
            style={{ animation: 'scanline-drift 1.8s ease-in-out infinite' }}
          />
        </div>
      </div>
    </section>
  );
}
