import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { sfx } from '../utils/sfx';

interface MotionContextValue {
  booted: boolean;
  bootRun: number;
  fxEnabled: boolean;
  sfxEnabled: boolean;
  reducedMotion: boolean;
  finishBoot: () => void;
  replayBoot: () => void;
  toggleFx: () => void;
  toggleSfx: () => void;
}

const MotionContext = createContext<MotionContextValue | null>(null);
const SFX_STORAGE_KEY = 'portfolio:sfx';

function getSystemReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const NO_BOOT_PATHS = new Set(['/resume', '/services']);

/**
 * The boot loader plays on a first visit or a reload only. Moving between
 * pages of this site (full-page <a href> loads included) skips it.
 */
function shouldSkipBoot(): boolean {
  if (getSystemReducedMotion()) return true;
  if (typeof window === 'undefined') return false;
  // Full-screen document pages cover the loader, so it would only be heard.
  const path = window.location.pathname.replace(/\/+$/, '');
  if (NO_BOOT_PATHS.has(path)) return true;
  try {
    const nav = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (nav?.type === 'reload') return false;
    if (!document.referrer) return false;
    return new URL(document.referrer).origin === window.location.origin;
  } catch {
    return false;
  }
}

function getInitialSfx(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SFX_STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState<boolean>(
    getSystemReducedMotion,
  );
  const [fxOverride, setFxOverride] = useState<boolean | null>(null);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(getInitialSfx);
  const [booted, setBooted] = useState<boolean>(shouldSkipBoot);
  const [bootRun, setBootRun] = useState(0);

  const fxEnabled = fxOverride !== null ? fxOverride : !reducedMotion;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.fx = fxEnabled ? 'on' : 'off';
  }, [fxEnabled]);

  useEffect(() => {
    sfx.setEnabled(sfxEnabled);
    try {
      window.localStorage.setItem(SFX_STORAGE_KEY, sfxEnabled ? 'on' : 'off');
    } catch {
      // Ignore storage failures in restricted contexts
    }

    if (!sfxEnabled || typeof window === 'undefined') return;

    const unlockOnce = () => {
      sfx.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, {
      once: true,
      passive: true,
    });
    window.addEventListener('keydown', unlockOnce, {
      once: true,
      passive: true,
    });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, [sfxEnabled]);

  const finishBoot = useCallback(() => {
    setBooted(true);
  }, []);

  const replayBoot = useCallback(() => {
    setBooted(false);
    setBootRun((n) => n + 1);
  }, []);

  const toggleFx = useCallback(() => {
    setFxOverride((prev) => {
      const current = prev !== null ? prev : !reducedMotion;
      return !current;
    });
  }, [reducedMotion]);

  const toggleSfx = useCallback(() => {
    const next = !sfxEnabled;
    sfx.setEnabled(next);
    if (next) {
      sfx.unlock();
      sfx.navTick();
    }
    setSfxEnabled(next);
  }, [sfxEnabled]);

  return (
    <MotionContext.Provider
      value={{
        booted,
        bootRun,
        fxEnabled,
        sfxEnabled,
        reducedMotion,
        finishBoot,
        replayBoot,
        toggleFx,
        toggleSfx,
      }}>
      {children}
    </MotionContext.Provider>
  );
}

export function useMotion() {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    throw new Error('useMotion must be used within MotionProvider');
  }
  return ctx;
}
