import { useEffect, useRef } from 'react';
import { SectionHeader } from './ui/section-header';
import { ROLES } from '../data/experience';
import { sectionEyebrow } from '../data/sections';
import { useInView } from '../hooks/use-in-view';
import { useMotion } from '../hooks/use-motion-context';
import { Reveal } from './motion/primitives';

const DOT_TOP = 36;
const DOT_SIZE = 10;

function ExperienceRow({
  role,
  index,
}: {
  role: (typeof ROLES)[number];
  index: number;
}) {
  const { ref, visible } = useInView<HTMLDivElement>(0.12);

  return (
    <div
      ref={ref}
      data-exp-row
      className={`group relative grid grid-cols-1 sm:grid-cols-[220px_1fr_auto] transition-colors duration-200 hover:bg-white/[0.03] ${
        index !== 0 ? 'border-t border-border' : ''
      }`}>
      {/* Subtle left accent bar on hover */}
      <span
        aria-hidden="true"
        className="hidden sm:block absolute left-0 top-0 bottom-0 w-[2px] bg-accent scale-y-0 group-hover:scale-y-100 origin-top transition-transform duration-250"
      />

      {/* Date column */}
      <div className="hidden sm:flex flex-col justify-center px-6 py-6">
        <Reveal show={visible} variant="fade-left" delay={40} duration={440}>
          <span className="block font-mono text-[12px] text-text-2 tracking-[-0.01em] leading-[1.5]">
            {role.period}
          </span>
          <span className="block font-mono text-[10px] text-text-3 mt-[5px] tracking-[0.06em]">
            {role.duration}
          </span>
          <span className="block font-mono text-[10px] text-text-3 mt-[4px] tracking-[0.04em]">
            {role.location}
          </span>
        </Reveal>
      </div>

      {/* Content — timeline track + text, no separator between them */}
      <div className="flex min-w-0">
        {/* Timeline track */}
        <div
          className="hidden sm:flex self-stretch relative flex-shrink-0"
          style={{ width: 52 }}>
          <div
            className="absolute"
            style={{
              left: '50%',
              transform: 'translateX(-50%)',
              top: DOT_TOP + DOT_SIZE / 2,
              bottom: 0,
              width: 1,
              background: '#2a2a2a',
            }}
          />
          <div
            className="absolute transition-all duration-300 group-hover:scale-125"
            style={{
              left: '50%',
              top: DOT_TOP - DOT_SIZE / 2,
              transform: 'translateX(-50%)',
              width: DOT_SIZE,
              height: DOT_SIZE,
              borderRadius: '50%',
              zIndex: 2,
              ...(role.badge === 'CURRENT'
                ? {
                    background: '#22c55e',
                    boxShadow: '0 0 0 4px rgba(34,197,94,0.18)',
                    animation: 'pulse-dot 2.4s ease-in-out infinite',
                  }
                : {
                    background: visible ? '#06b6d4' : '#111',
                    border: visible
                      ? '1.5px solid #06b6d4'
                      : '1.5px solid #3a3a3a',
                    boxShadow: visible
                      ? '0 0 10px rgba(6,182,212,0.4)'
                      : 'none',
                  }),
            }}
          />
        </div>

        {/* Text content */}
        <div className="flex-1 py-5 sm:py-6 px-5 sm:pl-2 sm:pr-7 flex flex-col gap-[10px] min-w-0">
          <Reveal show={visible} variant="fade-up" delay={70} duration={480}>
            {/* Mobile: dot + date */}
            <div className="flex items-center gap-2 sm:hidden mb-2">
              <span
                className={`w-[7px] h-[7px] rounded-full flex-shrink-0 ${
                  role.badge === 'CURRENT' ? 'bg-green' : 'bg-accent/60'
                }`}
              />
              <span className="font-mono text-[11px] text-text-3 tracking-[0.06em]">
                {role.period} · {role.duration}
              </span>
            </div>

            {/* Company + badge */}
            <div className="flex items-center gap-[10px] flex-wrap">
              <h3 className="font-mono font-medium text-[17px] tracking-[-0.01em] text-text m-0 group-hover:text-accent transition-colors duration-200">
                {role.company}
              </h3>
              {role.badge && (
                <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-green border border-green/30 px-[7px] py-[3px]">
                  {role.badge}
                </span>
              )}
            </div>

            <p className="font-mono text-[12px] text-text-3 tracking-[0.04em] m-0 mt-[10px]">
              {role.role}
            </p>

            <ul className="m-0 p-0 list-none flex flex-col gap-[8px] mt-[10px]">
              {role.bullets.map((b, j) => (
                <li
                  key={j}
                  className="text-[13px] text-text-2 leading-[1.6] pl-[16px] relative">
                  <span className="absolute left-0 top-[1px] text-text-4 font-mono text-[10px] group-hover:text-accent transition-colors">
                    ◦
                  </span>
                  {b}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-[6px] pt-[12px]">
              {role.stack.map((tag) => (
                <span
                  key={tag}
                  className="font-mono text-[10px] tracking-[0.1em] uppercase text-text-3 border border-border px-[8px] py-[4px] hover:border-accent-line hover:text-accent transition-colors duration-150 cursor-default">
                  {tag}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      {/* Case study button */}
      {role.caseStudy && (
        <div className="hidden sm:flex items-center justify-end px-6 border-l border-border">
          <a
            href="#work"
            className="font-mono text-[11px] tracking-[0.1em] uppercase text-text-3 border border-border px-[10px] py-[6px] whitespace-nowrap hover:border-border-hover hover:text-text-2 transition-colors">
            ↑ case study
          </a>
        </div>
      )}
    </div>
  );
}

export function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { fxEnabled } = useMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (!fxEnabled) {
      el.style.setProperty('--exp-p', '1');
      el.querySelectorAll<HTMLElement>('[data-exp-row]').forEach((row) => {
        row.style.transform = '';
      });
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const anchor = vh * 0.58;
      const p =
        rect.height > 0
          ? Math.min(1, Math.max(0, (anchor - rect.top) / rect.height))
          : 0;
      el.style.setProperty('--exp-p', p.toFixed(4));

      // 3D "drum": rows tilt away as they leave the viewport centre,
      // and sit perfectly flat (fully readable) in the middle.
      el.querySelectorAll<HTMLElement>('[data-exp-row]').forEach((row) => {
        const r = row.getBoundingClientRect();
        const n = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh * 0.75)));
        const eased = Math.sign(n) * n * n;
        row.style.transform = `perspective(1400px) rotateX(${(-eased * 10).toFixed(2)}deg) translateZ(${(-Math.abs(eased) * 30).toFixed(1)}px)`;
      });
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [fxEnabled]);

  return (
    <section id="experience" className="border-t border-border py-16 sm:py-24">
      <div className="max-w-[1240px] mx-auto px-[22px] sm:px-8">
        <SectionHeader
          eyebrow={sectionEyebrow('experience')}
          title="The full track record."
        />

        <div ref={containerRef} className="glass relative border border-border">
          {/* Continuous scroll-drawn cyan spine aligned with the 52px timeline track */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute top-0 bottom-0 pointer-events-none origin-top"
            style={{
              left: 220 + 26,
              width: 1,
              background:
                'linear-gradient(to bottom, #06b6d4, rgba(6,182,212,0.5))',
              transform: 'scaleY(var(--exp-p, 0))',
              boxShadow: '0 0 8px rgba(6,182,212,0.55)',
              zIndex: 1,
            }}
          />
          {ROLES.map((r, i) => (
            <ExperienceRow key={i} role={r} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
