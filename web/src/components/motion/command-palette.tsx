import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { useMotion } from '../../hooks/use-motion-context';
import { useBodyScrollLock } from '../../hooks/use-body-scroll-lock';
import { sfx } from '../../utils/sfx';
import { openAskAryan } from '../ask-aryan/open';
import { triggerSystemGlitch } from './system-glitch';
import { unlock } from './achievements';
import { openAchievements } from './achievements-dialog';
import { universe } from './universe-bus';

const OPEN_EVENT = 'portfolio:open-cmd';

export function openCommandPalette() {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

interface CommandItem {
  id: string;
  cmd: string;
  desc: string;
  group: 'NAVIGATE' | 'SYSTEM' | 'ROUTES';
  shortcut?: string;
  run: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { fxEnabled, sfxEnabled, toggleFx, toggleSfx, replayBoot } =
    useMotion();

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setSelectedIdx(0);
  }, []);

  const scrollTo = useCallback(
    (hash: string) => {
      close();
      const targetId = hash.replace('#', '');
      requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: fxEnabled ? 'smooth' : 'auto' });
        } else {
          navigate({ to: '/' }).then(() => {
            setTimeout(() => {
              document
                .getElementById(targetId)
                ?.scrollIntoView({ behavior: fxEnabled ? 'smooth' : 'auto' });
            }, 80);
          });
        }
      });
    },
    [close, fxEnabled, navigate],
  );

  const commands: CommandItem[] = useMemo(
    () => [
      {
        id: 'top',
        cmd: 'cd /identity',
        desc: 'Jump to Hero section',
        group: 'NAVIGATE',
        run: () => scrollTo('#top'),
      },
      {
        id: 'whoami',
        cmd: 'cd /whoami',
        desc: 'Jump to About & Telemetry stats',
        group: 'NAVIGATE',
        run: () => scrollTo('#whoami'),
      },
      {
        id: 'experience',
        cmd: 'cd /experience',
        desc: 'Jump to Experience timeline',
        group: 'NAVIGATE',
        run: () => scrollTo('#experience'),
      },
      {
        id: 'lab',
        cmd: 'cd /systems-lab',
        desc: 'Jump to Deployed mini-systems',
        group: 'NAVIGATE',
        run: () => scrollTo('#lab'),
      },
      {
        id: 'infra',
        cmd: 'cd /infra',
        desc: 'Jump to Interactive architecture graph',
        group: 'NAVIGATE',
        run: () => scrollTo('#infra'),
      },
      {
        id: 'cicd',
        cmd: 'cd /cicd',
        desc: 'Jump to Live CI/CD deploy feed',
        group: 'NAVIGATE',
        run: () => scrollTo('#cicd'),
      },
      {
        id: 'contact',
        cmd: 'cd /contact',
        desc: 'Jump to Footer & links',
        group: 'NAVIGATE',
        run: () => scrollTo('#contact'),
      },
      {
        id: 'ask',
        cmd: 'ask --aryan',
        desc: 'Launch AI assistant about Aryan & systems',
        group: 'SYSTEM',
        run: () => {
          close();
          openAskAryan();
        },
      },
      {
        id: 'boot',
        cmd: 'replay --boot',
        desc: 'Replay kernel POST loading sequence',
        group: 'SYSTEM',
        run: () => {
          close();
          window.scrollTo({ top: 0, behavior: 'auto' });
          replayBoot();
        },
      },
      {
        id: 'glitch',
        cmd: 'fault --glitch',
        desc: 'Trigger full-page system glitch & recovery prompt',
        group: 'SYSTEM',
        run: () => {
          close();
          unlock('chaos');
          triggerSystemGlitch();
        },
      },
      {
        id: 'scene-next',
        cmd: 'scene --next',
        desc: 'Re-assemble the 3D backdrop into the next structure',
        group: 'SYSTEM',
        shortcut: ']',
        run: () => {
          close();
          universe({ type: 'cycle', dir: 1 });
        },
      },
      {
        id: 'bigbang',
        cmd: 'scene --big-bang',
        desc: 'Blow the glyph universe apart and watch it rebuild',
        group: 'SYSTEM',
        shortcut: 'B',
        run: () => {
          close();
          universe({ type: 'explode' });
        },
      },
      {
        id: 'achievements',
        cmd: 'cat achievements.log',
        desc: 'See which hidden achievements you have unlocked',
        group: 'SYSTEM',
        run: () => {
          close();
          openAchievements();
        },
      },
      {
        id: 'overdrive',
        cmd: 'sudo scene --overdrive',
        desc: 'Rainbow hyperspace for 10 seconds (no cheat code required)',
        group: 'SYSTEM',
        run: () => {
          close();
          universe({ type: 'hyper', seconds: 10 });
        },
      },
      {
        id: 'fx',
        cmd: `fx --${fxEnabled ? 'disable' : 'enable'}`,
        desc: fxEnabled
          ? 'Disable parallax & ambient animations'
          : 'Enable parallax & ambient animations',
        group: 'SYSTEM',
        run: () => {
          toggleFx();
          toast.success(
            fxEnabled
              ? 'Motion FX paused (reduced mode)'
              : 'Motion FX enabled',
          );
          close();
        },
      },
      {
        id: 'sfx',
        cmd: `audio --${sfxEnabled ? 'mute' : 'enable'}`,
        desc: sfxEnabled
          ? 'Mute synthesized terminal audio SFX'
          : 'Enable Web Audio terminal SFX',
        group: 'SYSTEM',
        run: () => {
          toggleSfx();
          toast.success(
            sfxEnabled ? 'Terminal SFX muted' : 'Terminal SFX enabled',
          );
          close();
        },
      },
      {
        id: 'email',
        cmd: 'copy --email',
        desc: 'Copy aryan197297@gmail.com to clipboard',
        group: 'SYSTEM',
        run: () => {
          navigator.clipboard?.writeText('aryan197297@gmail.com');
          toast.success('Copied aryan197297@gmail.com');
          close();
        },
      },
      {
        id: 'notif',
        cmd: 'open /notification-fan-out-engine',
        desc: 'Live fan-out engine demo route',
        group: 'ROUTES',
        run: () => {
          close();
          navigate({ to: '/notification-fan-out-engine' });
        },
      },
      {
        id: 'fitness',
        cmd: 'open /fitness-routine',
        desc: 'Calisthenics & progressive overload tracker',
        group: 'ROUTES',
        run: () => {
          close();
          navigate({ to: '/fitness-routine' });
        },
      },
    ],
    [
      close,
      fxEnabled,
      navigate,
      replayBoot,
      scrollTo,
      sfxEnabled,
      toggleFx,
      toggleSfx,
    ],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.cmd.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q),
    );
  }, [commands, query]);

  const safeIdx = filtered.length > 0 ? Math.min(selectedIdx, filtered.length - 1) : 0;

  useEffect(() => {
    if (open) unlock('palette');
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        sfx.navTick();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        sfx.keyClick();
        close();
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(OPEN_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(OPEN_EVENT, onOpenEvent);
    };
  }, [open, close]);

  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const activeEl = listRef.current?.querySelector<HTMLElement>(
      '[data-cmd-active="true"]',
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [open, safeIdx]);

  if (!open) return null;

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      sfx.keyClick();
      setSelectedIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      sfx.keyClick();
      setSelectedIdx((i) =>
        filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter' && filtered[safeIdx]) {
      e.preventDefault();
      sfx.navTick();
      filtered[safeIdx].run();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={close}
      className="fixed inset-0 z-[9999998] flex items-start justify-center pt-[14vh] px-4 overscroll-contain"
      style={{
        background: 'rgba(5, 6, 8, 0.78)',
        backdropFilter: 'blur(6px)',
      }}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-cmd-in w-full max-w-[560px] border border-border-hover bg-bg-card shadow-2xl overflow-hidden">
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-bg-elev">
          <span className="font-mono text-[13px] text-accent">›</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              sfx.keyClick();
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            onKeyDown={onInputKeyDown}
            placeholder="type a command or section (e.g. lab, boot, ask)..."
            spellCheck={false}
            autoComplete="off"
            className="flex-1 bg-transparent border-0 outline-none font-mono text-[13px] text-text placeholder:text-text-4"
          />
          <span className="font-mono text-[10px] text-text-3 border border-border px-1.5 py-0.5 rounded-[2px]">
            ESC
          </span>
        </div>

        {/* Results */}
        <div
          ref={listRef}
          className="max-h-[340px] overflow-y-auto overscroll-contain terminal-scroll divide-y divide-border/50">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center font-mono text-[12px] text-text-3">
              command not found: `{query}`
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-cmd-active={active ? 'true' : undefined}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={item.run}
                  className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-4 border-0 cursor-pointer transition-colors duration-100 ${
                    active ? 'bg-bg-elev' : 'bg-transparent'
                  }`}>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-mono text-[12px]">
                      <span
                        className={
                          active ? 'text-accent' : 'text-text-4'
                        }>
                        $
                      </span>
                      <span
                        className={
                          active ? 'text-accent font-medium' : 'text-text'
                        }>
                        {item.cmd}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-text-3 truncate pl-4 mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                  <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-text-4 border border-border px-1.5 py-0.5 shrink-0">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-border bg-bg-elev flex items-center justify-between font-mono text-[10px] tracking-[0.08em] text-text-3 uppercase">
          <span>↑↓ navigate · ↵ exec</span>
          <span>⌘K toggle</span>
        </div>
      </div>
    </div>
  );
}
