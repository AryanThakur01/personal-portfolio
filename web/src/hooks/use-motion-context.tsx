import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

interface MotionContextValue {
  booted: boolean;
  bootRun: number;
  fxEnabled: boolean;
  reducedMotion: boolean;
  finishBoot: () => void;
  replayBoot: () => void;
  toggleFx: () => void;
}

const MotionContext = createContext<MotionContextValue | null>(null);

function getSystemReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState<boolean>(
    getSystemReducedMotion,
  );
  const [fxOverride, setFxOverride] = useState<boolean | null>(null);
  const [booted, setBooted] = useState<boolean>(getSystemReducedMotion);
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

  return (
    <MotionContext.Provider
      value={{
        booted,
        bootRun,
        fxEnabled,
        reducedMotion,
        finishBoot,
        replayBoot,
        toggleFx,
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
