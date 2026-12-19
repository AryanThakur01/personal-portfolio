/**
 * Tiny event bus so regular DOM components can poke the lazy-loaded WebGL
 * backdrop without importing three. If the backdrop is not mounted (FX off,
 * no WebGL) the events simply go nowhere.
 */

export type UniverseCommand =
  /** Shockwave at a viewport position (CSS px). */
  | { type: 'pulse'; x: number; y: number }
  /** Step through formations manually; resets when the next section scrolls in. */
  | { type: 'cycle'; dir: 1 | -1 }
  /** Blow the cloud apart and let it re-assemble. */
  | { type: 'explode' }
  /** Rainbow overdrive for a few seconds. */
  | { type: 'hyper'; seconds: number };

export const UNIVERSE_EVENT = 'portfolio:universe';

export function universe(cmd: UniverseCommand) {
  window.dispatchEvent(
    new CustomEvent<UniverseCommand>(UNIVERSE_EVENT, { detail: cmd }),
  );
}

/** Shockwave from the centre of an element. */
export function pulseFrom(el: Element) {
  const r = el.getBoundingClientRect();
  universe({ type: 'pulse', x: r.left + r.width / 2, y: r.top + r.height / 2 });
}
