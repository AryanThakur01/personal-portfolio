import { useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import { sfx } from '../../utils/sfx';

export const ACHIEVEMENTS = [
  {
    id: 'explorer',
    title: 'cd ./everywhere',
    hint: 'Visit every section of the page',
  },
  { id: 'eof', title: 'EOF reached', hint: 'Scroll all the way to the end' },
  {
    id: 'shockwave',
    title: 'kinetic energy',
    hint: 'Click empty space 10 times',
  },
  {
    id: 'scene',
    title: 'scene director',
    hint: 'Press [ or ] (or click ◂ ▸ bottom-left) to switch the 3D scene',
  },
  {
    id: 'singularity',
    title: 'event horizon',
    hint: 'Hold the mouse down on empty space… then let go',
  },
  { id: 'bigbang', title: 'big bang', hint: 'Find the ✦ button, or press B' },
  {
    id: 'palette',
    title: 'power user',
    hint: 'Open the command palette  (⌘K)',
  },
  {
    id: 'chaos',
    title: 'chaos engineer',
    hint: 'Break prod on purpose (⌘K knows how)',
  },
  { id: 'konami', title: '↑↑↓↓←→←→BA', hint: 'A very old cheat code' },
] as const;

export type AchievementId = (typeof ACHIEVEMENTS)[number]['id'];

const STORAGE_KEY = 'portfolio:achievements';

function load(): AchievementId[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const valid = new Set<string>(ACHIEVEMENTS.map((a) => a.id));
    return Array.isArray(parsed)
      ? (parsed.filter(
          (x) => typeof x === 'string' && valid.has(x),
        ) as AchievementId[])
      : [];
  } catch {
    return [];
  }
}

let unlocked: AchievementId[] = typeof window === 'undefined' ? [] : load();
const listeners = new Set<() => void>();
const counters: Partial<Record<string, number>> = {};

function emit() {
  listeners.forEach((l) => l());
}

export function unlock(id: AchievementId) {
  if (unlocked.includes(id)) return;
  unlocked = [...unlocked, id];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(unlocked));
  } catch {
    // Storage blocked: progress just won't survive a reload.
  }
  emit();
  const a = ACHIEVEMENTS.find((x) => x.id === id)!;
  sfx.navTick();
  toast.success(`achievement unlocked · ${a.title}`, {
    description: `${unlocked.length}/${ACHIEVEMENTS.length} found${unlocked.length === ACHIEVEMENTS.length ? ' — 100% completion. respect.' : ''}`,
  });
}

/** Increment a counter and unlock `id` once it reaches `threshold`. */
export function bump(key: string, threshold: number, id: AchievementId) {
  const n = (counters[key] ?? 0) + 1;
  counters[key] = n;
  if (n >= threshold) unlock(id);
}

export function resetAchievements() {
  unlocked = [];
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useAchievements() {
  return useSyncExternalStore(
    subscribe,
    () => unlocked,
    () => unlocked,
  );
}
