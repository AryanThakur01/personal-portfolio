import { useEffect, useState } from 'react';
import { useMotion } from '../../hooks/use-motion-context';
import { sfx } from '../../utils/sfx';
import { ACHIEVEMENTS, unlock, useAchievements } from './achievements';
import { universe } from './universe-bus';
import { AchievementsDialog } from './achievements-dialog';

const RAIL = [
  { id: 'top', label: 'identity' },
  { id: 'whoami', label: 'whoami' },
  { id: 'experience', label: 'experience' },
  { id: 'lab', label: 'systems lab' },
  { id: 'infra', label: 'architecture' },
  { id: 'cicd', label: 'ci/cd feed' },
  { id: 'contact', label: 'contact' },
] as const;

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

/**
 * Right-edge section minimap ("git log" of the page) + achievements tracker.
 * Desktop only. Also owns the Konami listener.
 */
export function SectionRail() {
  const { fxEnabled } = useMotion();
  const unlocked = useAchievements();
  const [active, setActive] = useState<string>('top');
  const [visited, setVisited] = useState<Set<string>>(() => new Set(['top']));
  const [open, setOpen] = useState(false);

  // Track the section crossing the viewport centre
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      for (const { id } of RAIL) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) {
          setActive(id);
          setVisited((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
          break;
        }
      }
      // Bottom of the document counts as the footer, however short it is
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4
      ) {
        setActive('contact');
        setVisited((prev) =>
          prev.has('contact') ? prev : new Set(prev).add('contact'),
        );
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useEffect(() => {
    if (visited.has('contact')) unlock('eof');
    if (RAIL.every(({ id }) => visited.has(id))) unlock('explorer');
  }, [visited]);

  // Konami code → rainbow overdrive
  useEffect(() => {
    let idx = 0;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      idx = key === KONAMI[idx] ? idx + 1 : key === KONAMI[0] ? 1 : 0;
      if (idx === KONAMI.length) {
        idx = 0;
        universe({ type: 'hyper', seconds: 10 });
        unlock('konami');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const jump = (id: string) => {
    sfx.navTick();
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: fxEnabled ? 'smooth' : 'auto' });
    universe({
      type: 'pulse',
      x: window.innerWidth - 40,
      y: window.innerHeight / 2,
    });
  };

  const total = ACHIEVEMENTS.length;
  const done = unlocked.length;

  return (
    <>
      <div className="hidden min-[1440px]:flex fixed right-5 top-1/2 -translate-y-1/2 flex-col items-end gap-1.5 z-[6]">
        <nav
          aria-label="Sections"
          className="flex flex-col items-end gap-[7px]">
          {RAIL.map(({ id, label }, i) => {
            const isActive = active === id;
            const seen = visited.has(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => jump(id)}
                aria-current={isActive ? 'true' : undefined}
                className="group flex items-center gap-2 bg-transparent border-0 p-0 cursor-pointer">
                <span
                  className={`font-mono text-[10px] tracking-[0.1em] uppercase whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? 'opacity-100 translate-x-0 text-accent'
                      : 'opacity-0 translate-x-1 text-text-2 group-hover:opacity-100 group-hover:translate-x-0'
                  } bg-bg/70 backdrop-blur-sm px-1.5 py-[1px]`}>
                  <span className="text-text-4">
                    0x{String(i + 1).padStart(2, '0')}
                  </span>{' '}
                  {label}
                </span>
                <span
                  className={`block h-[2px] transition-all duration-300 ${
                    isActive
                      ? 'w-7 bg-accent'
                      : seen
                        ? 'w-4 bg-text-3 group-hover:bg-text-2'
                        : 'w-2.5 bg-text-4 group-hover:bg-text-3'
                  }`}
                  style={
                    isActive
                      ? { boxShadow: '0 0 10px rgba(6,182,212,0.8)' }
                      : undefined
                  }
                />
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => {
            sfx.keyClick();
            setOpen(true);
          }}
          aria-haspopup="dialog"
          className="mt-3 font-mono text-[10px] tracking-[0.08em] text-text-3 hover:text-amber border border-border hover:border-amber/50 bg-bg/70 backdrop-blur-sm px-2 py-1 cursor-pointer transition-colors">
          ★ {done}/{total}
        </button>
      </div>
      <AchievementsDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
