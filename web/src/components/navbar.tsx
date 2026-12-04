import { useState } from 'react';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import { buttonVariants } from './ui/button';
import { Logo } from '../assets/logo';
import { useMotion } from '../hooks/use-motion-context';
import { useScrollTelemetry } from '../hooks/use-scroll-telemetry';
import { sfx } from '../utils/sfx';
import { openCommandPalette } from './motion/command-palette';

interface INavbarProps {
  navLinks: { label: string; href: string }[];
}
export function Navbar({ navLinks }: INavbarProps) {
  const [open, setOpen] = useState(false);
  const { percent, active } = useScrollTelemetry();
  const { sfxEnabled, toggleSfx } = useMotion();

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 h-12 z-999999 bg-bg/75 backdrop-blur-md border-b border-border">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
          {/* Logo + Live section address telemetry */}
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="/"
              className="font-mono font-semibold text-sm tracking-wide flex items-center gap-2 text-text no-underline shrink-0 group"
              onClick={() => setOpen(false)}>
              <span className="inline-flex transition-transform duration-300 group-hover:rotate-12">
                <Logo width={20} height={20} />
              </span>
              AT_
            </a>

            <div className="hidden lg:flex items-center gap-2 pl-3 border-l border-border font-mono text-[10px] tracking-[0.12em] uppercase text-text-3">
              <span className="text-accent">{active.addr}</span>
              <span className="text-text-4">:</span>
              <span className="text-text-2">{active.label}</span>
              <span className="text-text-4 ml-1 tabular-nums">
                [{String(percent).padStart(2, '0')}%]
              </span>
            </div>
          </div>

          {/* Desktop nav links */}
          <div className="hidden md:flex gap-1">
            {navLinks.map(({ label, href }) => {
              const target = href.replace('#', '');
              const isActive = active.id === target;
              return (
                <a
                  key={label}
                  href={href}
                  className={`relative no-underline font-mono text-[12px] px-[10px] py-[6px] rounded-[4px] transition-colors duration-150 hover:text-text hover:bg-bg-elev ${
                    isActive ? 'text-accent bg-bg-elev/70' : 'text-text-2'
                  }`}>
                  {label}
                  <span
                    className="absolute left-2 right-2 bottom-[2px] h-[1px] bg-accent transition-transform duration-200 origin-left"
                    style={{
                      transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                    }}
                  />
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            {/* Opt-in terminal SFX toggle */}
            <button
              type="button"
              onClick={toggleSfx}
              aria-pressed={sfxEnabled}
              title={
                sfxEnabled
                  ? 'Disable terminal audio SFX'
                  : 'Enable terminal audio SFX'
              }
              className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.08em] uppercase border px-2 py-[5px] rounded-[4px] transition-colors cursor-pointer ${
                sfxEnabled
                  ? 'text-accent border-accent-line bg-accent-soft'
                  : 'text-text-3 hover:text-text-2 border-border hover:border-border-hover bg-bg-elev/60'
              }`}>
              {sfxEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
              <span className="hidden sm:inline">
                {sfxEnabled ? 'sfx:on' : 'sfx:off'}
              </span>
            </button>

            {/* Command palette trigger */}
            <button
              type="button"
              onClick={() => {
                sfx.navTick();
                openCommandPalette();
              }}
              title="Open command palette (⌘K)"
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] text-text-3 hover:text-accent border border-border hover:border-accent-line bg-bg-elev/60 px-2 py-[4px] rounded-[4px] transition-colors cursor-pointer">
              <span className="text-accent">›</span>
              <span>cmd</span>
              <kbd className="font-mono text-[10px] text-text-2 bg-bg px-1 border border-border rounded-[2px]">
                ⌘K
              </kbd>
            </button>

            {/* Desktop CTA */}
            <a
              href="/#contact"
              className={buttonVariants({
                variant: 'accent',
                size: 'sm',
                className: 'hidden md:inline-flex gap-2',
              })}>
              <span className="w-[6px] h-[6px] rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" />
              Contact Me
            </a>

            {/* Mobile hamburger */}
            <button
              className="md:hidden text-text-2 hover:text-text transition-colors p-1"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? 'Close menu' : 'Open menu'}>
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* GPU-composited scroll progress rail */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] pointer-events-none origin-left bg-accent"
          style={{
            transform: 'scaleX(var(--scroll-p, 0))',
            boxShadow: '0 0 10px rgba(6, 182, 212, 0.65)',
          }}
        />
      </nav>

      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-99 bg-bg flex flex-col pt-12 md:hidden">
          <div className="flex flex-col flex-1 px-6 py-10 gap-1">
            {navLinks.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                onClick={() => setOpen(false)}
                className="no-underline font-mono text-[15px] text-text-2 px-3 py-4 border-b border-border hover:text-text transition-colors">
                {label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                sfx.navTick();
                openCommandPalette();
              }}
              className="text-left font-mono text-[15px] text-accent px-3 py-4 border-b border-border bg-transparent border-x-0 border-t-0 cursor-pointer">
              › Command Palette (⌘K)
            </button>
            <button
              type="button"
              onClick={toggleSfx}
              className="text-left font-mono text-[15px] text-text-2 px-3 py-4 border-b border-border bg-transparent border-x-0 border-t-0 cursor-pointer">
              › Terminal Audio: {sfxEnabled ? 'ON' : 'OFF'}
            </button>
            <a
              href="/#contact"
              onClick={() => setOpen(false)}
              className={buttonVariants({
                variant: 'accent',
                size: 'sm',
                className: 'mt-4 gap-2',
              })}>
              <span className="w-[6px] h-[6px] rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" />
              Contact Me
            </a>
          </div>
        </div>
      )}
    </>
  );
}
