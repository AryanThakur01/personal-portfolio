import { useEffect, useState } from 'react';
import { useISTClock } from '../hooks/use-ist-clock';
import { useInView } from '../hooks/use-in-view';
import { useParallax } from '../hooks/use-parallax';
import { useNow } from '../hooks/use-tick';
import { SectionHeader } from './ui/section-header';
import { sectionEyebrow } from '../data/sections';
import { assets } from '../assets';
import { Reveal, Typewriter } from './motion/primitives';

const START_DATE = new Date('2023-06-01T00:00:00Z').getTime();
const TAGS = ['SYSTEMS', 'INFRA', 'DISTRIBUTED', 'DX'];

function useUptime() {
  const now = useNow(60000);
  const years = (now - START_DATE) / (1000 * 60 * 60 * 24 * 365.25);
  return years.toFixed(2) + ' yrs';
}

function Lightbox({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
      aria-modal="true"
      role="dialog">
      <img
        src={assets.profilePicture}
        alt="Portrait — Aryan Thakur"
        className="max-h-[90vh] max-w-[90vw] object-contain shadow-2xl animate-drawer-in"
        style={{ borderRadius: 2 }}
        onClick={(e) => e.stopPropagation()}
      />
      <button
        onClick={onClose}
        className="absolute top-5 right-5 font-mono text-[11px] tracking-widest uppercase text-text-3 hover:text-text transition-colors"
        aria-label="Close">
        ✕ ESC
      </button>
    </div>
  );
}

function Portrait({ onOpen }: { onOpen: () => void }) {
  const portraitRef = useParallax<HTMLDivElement>({
    pointer: true,
    trackProgress: true,
  });

  return (
    <div
      ref={portraitRef}
      className="group relative w-full overflow-hidden cursor-pointer"
      style={{ aspectRatio: '3 / 4', background: '#0d0d0d' }}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onOpen()}
      aria-label="View portrait fullscreen">
      <img
        src={assets.profilePicture}
        alt="Portrait — Aryan Thakur"
        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.09]"
        style={{
          transform:
            'scale(1.06) translate3d(calc(var(--mx, 0) * -4px), calc(var(--py, 0px) * 0.24 + var(--my, 0) * -4px), 0)',
          willChange: 'transform',
        }}
        draggable={false}
      />

      {/* Subtle CRT scanline + hover cyan vignette */}
      <div className="crt-scanlines absolute inset-0 pointer-events-none opacity-20 group-hover:opacity-30 transition-opacity duration-200" />
      <div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        style={{
          background:
            'radial-gradient(300px circle at var(--px-pct, 50%) var(--py-pct, 50%), rgba(6,182,212,0.14), transparent 70%)',
        }}
      />

      {/* HUD Corner Reticles */}
      <span className="pointer-events-none absolute top-3 left-3 w-3 h-3 border-t border-l border-accent/40 group-hover:border-accent transition-all duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
      <span className="pointer-events-none absolute top-3 right-3 w-3 h-3 border-t border-r border-accent/40 group-hover:border-accent transition-all duration-200 group-hover:-translate-x-0.5 group-hover:translate-y-0.5" />
      <span className="pointer-events-none absolute bottom-3 right-3 w-3 h-3 border-b border-r border-accent/40 group-hover:border-accent transition-all duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />

      {/* Top coordinate tag */}
      <div className="absolute top-3 left-7 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
        <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-accent bg-bg/85 px-2 py-0.5 border border-accent-line">
          30.3165° N · 78.0322° E
        </span>
      </div>

      <div className="absolute bottom-0 left-0 px-3 py-2 bg-bg/85 backdrop-blur-sm border-t border-r border-border">
        <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-text-3 group-hover:text-accent transition-colors">
          PORTRAIT.WEBP
        </span>
      </div>
    </div>
  );
}

function StatGrid({ visible }: { visible: boolean }) {
  const clock = useISTClock();
  const uptime = useUptime();

  const stats = [
    { label: 'UPTIME', value: uptime, accent: true },
    { label: 'LOCATION', value: 'Dehradun, IN' },
    { label: 'LOCAL TIME (IST)', value: clock },
    { label: 'TIMEZONE', value: 'IST · UTC+5:30' },
    { label: 'PREF', value: 'remote-first' },
  ];

  const total = stats.length;

  return (
    <div className="border border-border">
      {/* Desktop 3-col grid */}
      <div className="hidden sm:grid grid-cols-3">
        {stats.map((s, i) => {
          const col = i % 3;
          const isLastRow = i >= total - (total % 3 || 3);
          const loneInRow = total % 3 !== 0 && i === total - 1;
          const colSpan = loneInRow ? `col-span-${3 - (total % 3) + 1}` : '';
          return (
            <div
              key={s.label}
              className={[
                'px-5 py-4 transition-colors duration-150 hover:bg-bg-elev/40',
                colSpan,
                col !== 2 && !loneInRow ? 'border-r border-border' : '',
                !isLastRow ? 'border-b border-border' : '',
              ].join(' ')}>
              <Reveal show={visible} variant="fade-up" delay={140 + i * 55} duration={420}>
                <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-text-3 mb-[6px]">
                  {s.label}
                </div>
                <div
                  className={`font-mono text-[15px] tracking-[-0.01em] ${s.accent ? 'text-accent' : 'text-text'}`}>
                  {s.value}
                </div>
              </Reveal>
            </div>
          );
        })}
      </div>

      {/* Mobile 2-col grid */}
      <div className="sm:hidden grid grid-cols-2">
        {stats.map((s, i) => {
          const col = i % 2;
          const isLastRow = i >= total - (total % 2 || 2);
          const loneInRow = total % 2 !== 0 && i === total - 1;
          return (
            <div
              key={s.label}
              className={[
                'px-4 py-4',
                loneInRow ? 'col-span-2' : '',
                col === 0 && !loneInRow ? 'border-r border-border' : '',
                !isLastRow ? 'border-b border-border' : '',
              ].join(' ')}>
              <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-text-3 mb-[6px]">
                {s.label}
              </div>
              <div
                className={`font-mono text-[14px] tracking-[-0.01em] ${s.accent ? 'text-accent' : 'text-text'}`}>
                {s.value}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Whoami() {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const { ref, visible } = useInView<HTMLDivElement>(0.15);

  return (
    <section id="whoami" className="border-t border-border py-16 sm:py-24">
      {lightboxOpen && <Lightbox onClose={() => setLightboxOpen(false)} />}
      <div className="max-w-[1240px] mx-auto px-[22px] sm:px-8">
        <SectionHeader
          eyebrow={sectionEyebrow('whoami')}
          title="The human behind the system."
        />

        {/* Main card */}
        <Reveal show={visible} variant="fade-up" duration={560}>
          <div
            ref={ref}
            className="border border-border overflow-hidden"
            style={{ background: '#0d0d0d' }}>
            <div className="grid grid-cols-1 md:grid-cols-[minmax(260px,_380px)_1fr]">
              {/* Left: portrait */}
              <div className="border-b border-border md:border-b-0 md:border-r">
                <Portrait onOpen={() => setLightboxOpen(true)} />
              </div>

              {/* Right: bio + stats */}
              <div className="p-6 sm:p-8 flex flex-col gap-6">
                {/* Terminal command */}
                <div className="font-mono text-[13px] text-text-3">
                  <span className="text-accent mr-2">$</span>
                  <Typewriter
                    text="whoami --verbose"
                    active={visible}
                    speedMs={38}
                  />
                </div>

                {/* Name */}
                <Reveal show={visible} variant="fade-up" delay={120} duration={480}>
                  <div>
                    <h3
                      className="font-mono font-medium text-text m-0 mb-4"
                      style={{
                        fontSize: 'clamp(22px, 2.8vw, 30px)',
                        letterSpacing: '-0.02em',
                      }}>
                      Aryan Thakur
                    </h3>
                    <p className="font-mono text-[13px] text-text-2 leading-relaxed m-0 max-w-[560px]">
                      Full stack engineer who thinks in systems before screens. I
                      like the part of the job where a clean abstraction makes an
                      entire class of bugs impossible.
                    </p>
                  </div>
                </Reveal>

                {/* Stats */}
                <StatGrid visible={visible} />

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {TAGS.map((tag, i) => (
                    <Reveal
                      key={tag}
                      show={visible}
                      variant="scale"
                      delay={320 + i * 50}
                      duration={380}>
                      <span className="inline-block font-mono text-[10px] tracking-[0.12em] uppercase text-text-3 px-[10px] py-[6px] border border-border-hover hover:border-accent-line hover:text-accent hover:-translate-y-0.5 transition-all duration-150 cursor-default">
                        {tag}
                      </span>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
