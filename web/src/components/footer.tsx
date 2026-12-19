import { useState } from 'react';
import { sectionEyebrow } from '../data/sections';
import { relTime, useEdgeInfo } from './system-health/hooks';
import { Skeleton } from './system-health/primitives';
import { buttonVariants } from './ui/button';
import { useInView } from '../hooks/use-in-view';
import { useParallax } from '../hooks/use-parallax';
import { useMotion } from '../hooks/use-motion-context';
import { useNow } from '../hooks/use-tick';
import { Reveal, TextScramble } from './motion/primitives';
import { openCommandPalette } from './motion/command-palette';
import { triggerSystemGlitch } from './motion/system-glitch';
import { sfx } from '../utils/sfx';

export function Footer() {
  const { ref, visible } = useInView<HTMLElement>(0.15);
  const bgRef = useParallax<HTMLDivElement>({ pointer: false, trackProgress: true });
  const { fxEnabled } = useMotion();
  const { pop, loading: edgeLoading, isLocal } = useEdgeInfo();
  const now = useNow(60000);
  const [fallbackDeployedAt] = useState(() => Date.now() - 1000 * 60 * 27);
  const year = new Date().getFullYear();
  const popSegment = isLocal ? (
    'local'
  ) : edgeLoading ? (
    <Skeleton w="w-8" h="h-[9px]" inline />
  ) : (
    (pop ?? '—')
  );
  const gitSha = import.meta.env.VITE_GIT_SHA?.slice(0, 7) ?? '---';
  const buildTime = import.meta.env.VITE_BUILD_TIME;
  const deployedAt = buildTime
    ? new Date(buildTime).getTime()
    : fallbackDeployedAt;
  const deployAgo = relTime(Math.max(0, now - deployedAt));

  return (
    <footer
      ref={ref}
      id="contact"
      className="relative border-t border-border overflow-hidden"
      style={{
        // Bottom padding clears the fixed Ask Aryan launcher and scene HUD
        padding: '60px 0 calc(128px + env(safe-area-inset-bottom, 0px))',
        background: 'rgba(10,10,10,0.55)',
      }}>
      {/* Subtle parallax horizon glow */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(600px circle at 25% 80%, rgba(6,182,212,0.06), transparent 65%)',
          transform: 'translate3d(0, calc(var(--py, 0px) * -0.3), 0)',
        }}
      />

      <div className="relative z-10 max-w-[1240px] mx-auto px-[22px] sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-10 items-end">
          {/* Left */}
          <div>
            <Reveal show={visible} variant="fade-left" duration={420}>
              <div className="eyebrow mb-4">{sectionEyebrow('contact')}</div>
            </Reveal>
            <Reveal show={visible} variant="clip-up" delay={70} duration={520}>
              <h2
                className="font-mono font-medium text-text m-0 mb-[14px]"
                style={{ fontSize: 'clamp(30px, 4vw, 40px)', letterSpacing: '-0.02em' }}>
                Let's build something
                <br />
                <span className="text-accent">
                  <TextScramble
                    text="that survives prod."
                    active={visible}
                    duration={520}
                    delay={140}
                  />
                </span>
              </h2>
            </Reveal>
            <Reveal show={visible} variant="fade-up" delay={180} duration={480}>
              <div className="flex flex-wrap gap-2">
                {[
                  {
                    label: '✉ aryantechstack@gmail.com',
                    href: 'mailto:aryantechstack@gmail.com',
                  },
                  {
                    label: '↗ github.com/AryanThakur01',
                    href: 'https://github.com/AryanThakur01',
                  },
                  {
                    label: '↗ linkedin.com/in/aryanthakur010',
                    href: 'https://linkedin.com/in/aryanthakur010',
                  },
                  { label: '↗ /resume', href: '/resume' },
                  { label: '↗ /services', href: '/services' },
                ].map(({ label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: 'secondary',
                      size: 'sm',
                      className: 'px-[14px] py-[9px] hover:-translate-y-0.5',
                    })}>
                    {label}
                  </a>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Right: build meta */}
          <Reveal show={visible} variant="fade-up" delay={200} duration={460}>
            <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-text-3 flex flex-col gap-1 lg:text-right lg:items-end">
              <span>
                COMMIT <span className="text-accent">{gitSha}</span>
              </span>
              <span>
                DEPLOYED <b className="text-text-2 font-medium">{deployAgo}</b>
              </span>
              <span>
                REGION <b className="text-text-2 font-medium">{popSegment}</b>
              </span>
            </div>
          </Reveal>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-5 border-t border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 font-mono text-[10px] tracking-[0.12em] uppercase text-text-4">
          <span>
            © {year} Aryan Thakur · This site is open source —
            <a
              href="https://github.com/AryanThakur01/personal-portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline ml-2">
              view the repo
            </a>
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={triggerSystemGlitch}
              title="Trigger special system glitch"
              className="font-mono text-[10px] tracking-[0.12em] text-text-4 hover:text-red bg-transparent border border-border/60 hover:border-red/40 px-2 py-1 rounded-[3px] cursor-pointer transition-colors">
              ~ 0xDEAD
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.navTick();
                openCommandPalette();
              }}
              className="font-mono text-[10px] tracking-[0.12em] uppercase text-text-3 hover:text-accent bg-transparent border border-border hover:border-accent-line px-2 py-1 rounded-[3px] cursor-pointer transition-colors">
              ⌘K shell
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.keyClick();
                window.scrollTo({
                  top: 0,
                  behavior: fxEnabled ? 'smooth' : 'auto',
                });
              }}
              className="font-mono text-[10px] tracking-[0.12em] uppercase text-text-3 hover:text-accent bg-transparent border border-border hover:border-accent-line px-2 py-1 rounded-[3px] cursor-pointer transition-colors">
              ↑ cd ~
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
