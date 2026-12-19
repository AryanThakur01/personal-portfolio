/**
 * Point-cloud formations for the background "code universe".
 * Every formation returns exactly `n` xyz triples so the shader can morph
 * between any two of them point-for-point.
 */

export type FormationId =
  | 'core'
  | 'vitruvian'
  | 'helix'
  | 'gitgraph'
  | 'lattice'
  | 'mesh'
  | 'pipeline'
  | 'galaxy';

/** DOM section id -> formation shown while that section is centred. */
export const SECTION_FORMATION: [string, FormationId][] = [
  ['top', 'core'],
  ['status', 'core'],
  ['whoami', 'vitruvian'],
  ['experience', 'gitgraph'],
  ['lab', 'lattice'],
  ['infra', 'mesh'],
  ['cicd', 'pipeline'],
  ['contact', 'galaxy'],
];

export const FORMATION_LABEL: Record<FormationId, string> = {
  core: 'core.sphere',
  vitruvian: 'codex.vitruvian · ϕ',
  helix: 'whoami.helix',
  gitgraph: 'git log --graph',
  lattice: 'lab.voxels',
  mesh: 'infra.mesh',
  pipeline: 'ci.pipeline',
  galaxy: 'contact.galaxy',
};

type Rng = () => number;

function mulberry32(seed: number): Rng {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Cheap approximately-normal sample in roughly [-1, 1]. */
function gauss(r: Rng) {
  return (r() + r() + r() - 1.5) / 1.5;
}

function randomUnit(r: Rng): [number, number, number] {
  const u = r() * 2 - 1;
  const th = r() * Math.PI * 2;
  const s = Math.sqrt(1 - u * u);
  return [s * Math.cos(th), u, s * Math.sin(th)];
}

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function core(n: number, r: Rng) {
  const out = new Float32Array(n * 3);
  const shell = Math.floor(n * 0.72);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    let x: number, y: number, z: number;
    if (i < shell) {
      y = 1 - ((i + 0.5) / shell) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = i * golden;
      x = Math.cos(th) * rad * 2.5;
      z = Math.sin(th) * rad * 2.5;
      y *= 2.5;
    } else {
      // Octahedral core: points on |x|+|y|+|z| = 1.1
      const [dx, dy, dz] = randomUnit(r);
      const l1 = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
      x = (dx / l1) * 1.15;
      y = (dy / l1) * 1.15;
      z = (dz / l1) * 1.15;
    }
    out.set([x, y, z], i * 3);
  }
  return out;
}

function helix(n: number, r: Rng) {
  const out = new Float32Array(n * 3);
  const strandN = Math.floor(n * 0.78);
  const turns = Math.PI * 7;
  const height = 7.5;
  const rad = 1.35;
  const rungs = 36;
  const tilt = 0.38;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  for (let i = 0; i < n; i++) {
    let x: number, y: number, z: number;
    if (i < strandN) {
      const s = i % 2;
      const t = Math.floor(i / 2) / (strandN / 2);
      const a = t * turns + s * Math.PI;
      y = (t - 0.5) * height;
      x = Math.cos(a) * rad + gauss(r) * 0.06;
      z = Math.sin(a) * rad + gauss(r) * 0.06;
    } else {
      const j = (i - strandN) % rungs;
      const t = (j + 0.5) / rungs;
      const a = t * turns;
      const u = 1 - 2 * r();
      y = (t - 0.5) * height;
      x = Math.cos(a) * rad * u;
      z = Math.sin(a) * rad * u;
    }
    // Lean the helix diagonally
    out.set([x * ct - y * st, x * st + y * ct, z], i * 3);
  }
  return out;
}

function gitgraph(n: number, r: Rng) {
  const out = new Float32Array(n * 3);
  const minX = -6.5;
  const maxX = 6.5;
  const branches = [
    { from: -5.2, to: -1.4, y: 1.15, z: 0.6 },
    { from: -3.2, to: 2.4, y: -1.25, z: -0.5 },
    { from: -0.2, to: 4.6, y: 2.1, z: -0.9 },
    { from: 1.6, to: 5.9, y: -2.2, z: 0.7 },
  ];
  const branchAt = (b: (typeof branches)[number], x: number) => {
    const s =
      smoothstep(b.from, b.from + 0.9, x) *
      (1 - smoothstep(b.to - 0.9, b.to, x));
    return [x, b.y * s, b.z * s] as const;
  };

  const commits: (readonly [number, number, number])[] = [];
  for (let x = minX + 0.3; x <= maxX; x += 0.75) commits.push([x, 0, 0]);
  for (const b of branches) {
    for (let x = b.from + 1.0; x <= b.to - 1.0; x += 0.75)
      commits.push(branchAt(b, x));
  }

  const lineN = Math.floor(n * 0.55);
  for (let i = 0; i < n; i++) {
    let p: readonly [number, number, number];
    if (i < lineN) {
      const pick = r();
      if (pick < 0.4) {
        p = [minX + r() * (maxX - minX), 0, 0];
      } else {
        const b = branches[Math.floor(r() * branches.length)];
        p = branchAt(b, b.from + r() * (b.to - b.from));
      }
      out.set([p[0], p[1] + gauss(r) * 0.03, p[2] + gauss(r) * 0.03], i * 3);
    } else {
      const c = commits[i % commits.length];
      const [dx, dy, dz] = randomUnit(r);
      const rr = 0.13 + r() * 0.05;
      out.set([c[0] + dx * rr, c[1] + dy * rr, c[2] + dz * rr], i * 3);
    }
  }
  return out;
}

function lattice(n: number, r: Rng) {
  const out = new Float32Array(n * 3);
  const g = Math.max(4, Math.floor(Math.cbrt(n)));
  const cells = g * g * g;
  const size = 3.8;
  for (let i = 0; i < n; i++) {
    const k = i % cells;
    const ix = k % g;
    const iy = Math.floor(k / g) % g;
    const iz = Math.floor(k / (g * g));
    const jitter = i >= cells ? 0.08 : 0;
    out.set(
      [
        (ix / (g - 1) - 0.5) * size + gauss(r) * jitter,
        (iy / (g - 1) - 0.5) * size + gauss(r) * jitter,
        (iz / (g - 1) - 0.5) * size + gauss(r) * jitter,
      ],
      i * 3,
    );
  }
  return out;
}

function mesh(n: number, r: Rng) {
  const out = new Float32Array(n * 3);
  const nodes: [number, number, number][] = [[0, 0, 0]];
  for (let k = 0; k < 15; k++) {
    const [dx, dy, dz] = randomUnit(r);
    const d = 1.6 + r() * 1.8;
    nodes.push([dx * d * 1.35, dy * d * 0.85, dz * d * 0.7]);
  }
  const edges = new Set<string>();
  nodes.forEach((a, i) => {
    const near = nodes
      .map((b, j) => ({
        j,
        d: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
      }))
      .filter(({ j }) => j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3);
    for (const { j } of near) edges.add(i < j ? `${i}-${j}` : `${j}-${i}`);
  });
  const edgeList = [...edges].map(
    (e) => e.split('-').map(Number) as [number, number],
  );

  const nodeN = Math.floor(n * 0.35);
  for (let i = 0; i < n; i++) {
    if (i < nodeN) {
      const c = nodes[i % nodes.length];
      const [dx, dy, dz] = randomUnit(r);
      const rr = (i % nodes.length === 0 ? 0.32 : 0.17) * (0.85 + r() * 0.3);
      out.set([c[0] + dx * rr, c[1] + dy * rr, c[2] + dz * rr], i * 3);
    } else {
      const [a, b] = edgeList[i % edgeList.length];
      const t = r();
      const pa = nodes[a];
      const pb = nodes[b];
      out.set(
        [
          pa[0] + (pb[0] - pa[0]) * t,
          pa[1] + (pb[1] - pa[1]) * t,
          pa[2] + (pb[2] - pa[2]) * t,
        ],
        i * 3,
      );
    }
  }
  return out;
}

function pipeline(n: number, r: Rng) {
  const out = new Float32Array(n * 3);
  const p = 2;
  const q = 3;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2 + gauss(r) * 0.002;
    const rr = Math.cos(q * t) + 2;
    const [dx, dy, dz] = randomUnit(r);
    const tube = 0.2 + r() * 0.06;
    out.set(
      [
        rr * Math.cos(p * t) * 1.05 + dx * tube,
        rr * Math.sin(p * t) * 1.05 + dy * tube,
        -Math.sin(q * t) * 1.05 + dz * tube,
      ],
      i * 3,
    );
  }
  return out;
}

function galaxy(n: number, r: Rng) {
  const out = new Float32Array(n * 3);
  const arms = 3;
  const tilt = 1.05;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  for (let i = 0; i < n; i++) {
    let x: number, y: number, z: number;
    if (i % 10 === 0) {
      x = gauss(r) * 0.6;
      y = gauss(r) * 0.35;
      z = gauss(r) * 0.6;
    } else {
      const rad = Math.pow(r(), 0.7) * 5.2;
      const arm = i % arms;
      const a =
        (arm / arms) * Math.PI * 2 +
        rad * 1.15 +
        (gauss(r) * 0.45) / (0.4 + rad * 0.35);
      x = Math.cos(a) * rad;
      z = Math.sin(a) * rad;
      y = gauss(r) * 0.22 * (1 - rad / 6);
    }
    out.set([x, y * ct - z * st, y * st + z * ct], i * 3);
  }
  return out;
}

/**
 * After Leonardo: square and circle (circle centred lower, at the navel, as in
 * the Vitruvian drawing), a golden spiral built from Fibonacci quarter-arcs,
 * and the ϕ-proportioned grid lines that subdivide the square.
 */
function vitruvian(n: number, r: Rng) {
  const out = new Float32Array(n * 3);
  const PHI = (1 + Math.sqrt(5)) / 2;
  const half = 2.3; // square half-size
  const circleR = half * 1.21;
  const circleCy = -half + circleR * 1.0 - 0.35;
  const spiralTurns = 4.2;
  const b = Math.log(PHI) / (Math.PI / 2); // golden spiral growth per radian

  for (let i = 0; i < n; i++) {
    const pick = r();
    let x: number, y: number, z: number;
    if (pick < 0.24) {
      // Square outline
      const t = r() * 4;
      const side = Math.floor(t);
      const u = (t - side) * 2 - 1;
      [x, y] =
        side === 0
          ? [u * half, half]
          : side === 1
            ? [half, u * half]
            : side === 2
              ? [u * half, -half]
              : [-half, u * half];
      z = gauss(r) * 0.03;
    } else if (pick < 0.5) {
      // Circle outline
      const a = r() * Math.PI * 2;
      x = Math.cos(a) * circleR;
      y = Math.sin(a) * circleR + circleCy;
      z = gauss(r) * 0.03;
    } else if (pick < 0.82) {
      // Golden spiral, unwinding from the centre
      const th = r() * spiralTurns * Math.PI * 2;
      const rad = 0.035 * Math.exp(b * th);
      x = Math.cos(th) * rad;
      y = Math.sin(th) * rad - 0.2;
      z = (th / (spiralTurns * Math.PI * 2) - 0.5) * 0.6;
    } else {
      // ϕ grid lines inside the square
      const cuts = [-half + (2 * half) / PHI, half - (2 * half) / PHI, 0];
      const c = cuts[Math.floor(r() * cuts.length)];
      const u = (r() * 2 - 1) * half;
      [x, y] = r() < 0.5 ? [c, u] : [u, c];
      z = 0;
    }
    out.set([x, y, z], i * 3);
  }
  return out;
}

const BUILDERS: Record<FormationId, (n: number, r: Rng) => Float32Array> = {
  core,
  vitruvian,
  helix,
  gitgraph,
  lattice,
  mesh,
  pipeline,
  galaxy,
};

export function buildFormations(n: number): Record<FormationId, Float32Array> {
  const result = {} as Record<FormationId, Float32Array>;
  (Object.keys(BUILDERS) as FormationId[]).forEach((id, k) => {
    result[id] = BUILDERS[id](n, mulberry32(1337 + k * 7919));
  });
  return result;
}

/** Per-point attributes that never change: scatter direction, random seed, glyph index. */
export function buildPointSeeds(n: number) {
  const r = mulberry32(42);
  const dir = new Float32Array(n * 3);
  const rand = new Float32Array(n);
  const glyph = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    dir.set(randomUnit(r), i * 3);
    rand[i] = r();
    glyph[i] = Math.floor(r() * 16);
  }
  return { dir, rand, glyph };
}
