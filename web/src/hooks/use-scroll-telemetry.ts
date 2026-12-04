import { useEffect, useState } from 'react';

export interface ActiveSection {
  id: string;
  addr: string;
  label: string;
}

const SECTION_MAP: { id: string; addr: string; label: string }[] = [
  { id: 'top', addr: '0x01', label: 'IDENTITY' },
  { id: 'status', addr: '0x01', label: 'TELEMETRY' },
  { id: 'whoami', addr: '0x02', label: 'WHOAMI' },
  { id: 'experience', addr: '0x03', label: 'EXPERIENCE' },
  { id: 'lab', addr: '0x04', label: 'SYSTEMS_LAB' },
  { id: 'infra', addr: '0x05', label: 'ARCH_GRAPH' },
  { id: 'cicd', addr: '0x06', label: 'CICD_FEED' },
  { id: 'contact', addr: '0x07', label: 'CONTACT' },
];

export function useScrollTelemetry() {
  const [percent, setPercent] = useState(0);
  const [active, setActive] = useState<ActiveSection>(SECTION_MAP[0]);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;

      // Update CSS variables directly for 60fps zero-rerender progress bar
      document.documentElement.style.setProperty('--scroll-p', p.toFixed(4));
      document.documentElement.style.setProperty(
        '--scroll-y',
        `${Math.round(scrollY)}px`,
      );

      const nextPct = Math.round(p * 100);
      setPercent((prev) => (prev === nextPct ? prev : nextPct));

      // Determine active section by viewport midpoint
      const probe = scrollY + window.innerHeight * 0.35;
      let current = SECTION_MAP[0];
      for (const s of SECTION_MAP) {
        const el = document.getElementById(s.id);
        if (el && el.offsetTop <= probe) {
          current = s;
        }
      }
      setActive((prev) => (prev.id === current.id ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    rafId = requestAnimationFrame(update);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return { percent, active };
}
