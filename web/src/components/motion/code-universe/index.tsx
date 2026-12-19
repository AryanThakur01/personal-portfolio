import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useMotion } from '../../../hooks/use-motion-context';
import { bump, unlock } from '../achievements';
import {
  UNIVERSE_EVENT,
  universe,
  type UniverseCommand,
} from '../universe-bus';
import {
  FORMATION_LABEL,
  SECTION_FORMATION,
  buildFormations,
  buildPointSeeds,
  type FormationId,
} from './formations';

/**
 * Full-page WebGL backdrop: thousands of code glyphs that re-assemble into a
 * different structure for each section. Interactions:
 *   move        → glyphs flee the cursor
 *   click       → shockwave
 *   hold        → black hole: glyphs spiral into the cursor; release to blast
 *   [ / ]       → cycle scenes by hand · B → big bang
 *   nav links   → hyperspace warp
 *   hover cards → backdrop dims so text stays crisp
 *
 * Lazy-loaded so `three` stays out of the main bundle.
 */

const GLYPHS = [
  '0',
  '1',
  '{',
  '}',
  '<',
  '>',
  '/',
  ';',
  '=',
  '#',
  '$',
  'λ',
  '*',
  '+',
  '[',
  ']',
];

const ORDER: FormationId[] = [
  'core',
  'vitruvian',
  'helix',
  'gitgraph',
  'lattice',
  'mesh',
  'pipeline',
  'galaxy',
];

type Placement = {
  offset: [number, number, number];
  mobileOffset: [number, number, number];
  scale: number;
  mobileScale: number;
  opacity: number;
  /** radians/sec around Y, or 'sway' for a gentle oscillation */
  spin: number | 'sway';
  tiltX: number;
};

const PLACEMENT: Record<FormationId, Placement> = {
  core: {
    offset: [3.7, 0.1, 0],
    mobileOffset: [0, 0.9, -2.5],
    scale: 1.2,
    mobileScale: 0.8,
    opacity: 1,
    spin: 0.22,
    tiltX: 0.25,
  },
  vitruvian: {
    offset: [4.3, 0, -1.5],
    mobileOffset: [0, 0, -3],
    scale: 1,
    mobileScale: 0.75,
    opacity: 0.6,
    spin: 'sway',
    tiltX: 0,
  },
  helix: {
    offset: [4.6, 0, -1.5],
    mobileOffset: [0, 0, -3],
    scale: 1,
    mobileScale: 0.8,
    opacity: 0.5,
    spin: 0.45,
    tiltX: 0,
  },
  gitgraph: {
    offset: [0, 0, -2.2],
    mobileOffset: [0, 0, -4],
    scale: 1,
    mobileScale: 0.55,
    opacity: 0.45,
    spin: 'sway',
    tiltX: 0.1,
  },
  lattice: {
    offset: [0, 0, -2],
    mobileOffset: [0, 0, -3],
    scale: 1,
    mobileScale: 0.75,
    opacity: 0.38,
    spin: 0.18,
    tiltX: 0.5,
  },
  mesh: {
    offset: [0, 0, -1.5],
    mobileOffset: [0, 0, -3],
    scale: 1,
    mobileScale: 0.65,
    opacity: 0.5,
    spin: 0.12,
    tiltX: 0.15,
  },
  pipeline: {
    offset: [3.6, 0, -1.5],
    mobileOffset: [0, 0, -3.5],
    scale: 1,
    mobileScale: 0.7,
    opacity: 0.5,
    spin: 0.3,
    tiltX: 0.6,
  },
  galaxy: {
    offset: [0, -0.4, 0],
    mobileOffset: [0, -0.4, -2],
    scale: 1,
    mobileScale: 0.7,
    opacity: 0.85,
    spin: 0.08,
    tiltX: 0,
  },
};

const MORPH_SECONDS = 1.6;
const BASE_FOV = 50;
const TEXTY =
  'p, h1, h2, h3, h4, h5, li, a, button, input, textarea, select, label, code, pre, img, kbd, [role="button"], .glass';
const INTERACTIVE =
  'a, button, input, textarea, select, label, [role="button"]';

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uSize;
  uniform float uWarp;
  uniform float uGlitch;
  uniform float uOpacity;
  uniform float uShockT;
  uniform float uGravity;
  uniform float uHyper;
  uniform vec2 uMouse;
  uniform vec2 uShockPos;

  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec3 aDir;
  attribute float aRand;
  attribute float aGlyph;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vGlyph;

  float hash(float n) { return fract(sin(n) * 43758.5453123); }

  void main() {
    // Staggered morph with a mid-flight scatter, mirrored on the CPU in snapshot()
    float t = clamp((uMorph - aRand * 0.35) / 0.65, 0.0, 1.0);
    float e = t * t * (3.0 - 2.0 * t);
    vec3 pos = mix(aFrom, aTo, e) + aDir * sin(t * 3.14159265) * 1.4;
    pos += aDir * sin(uTime * 1.3 + aRand * 40.0) * 0.035;

    vec4 world = modelMatrix * vec4(pos, 1.0);

    vec2 d = world.xy - uMouse;
    float dl = length(d);

    // Cursor repulsion (switched off while the black hole is active)
    float m = smoothstep(1.7, 0.0, dl) * (1.0 - uGravity);
    world.xy += (d / (dl + 1e-4)) * m * 0.9;
    world.z += m * 0.9;

    // Black hole: pull inward with a swirl
    float gr = uGravity * smoothstep(8.0, 0.0, dl);
    vec2 inward = -d / (dl + 1e-4);
    vec2 swirl = vec2(-inward.y, inward.x);
    world.xy += (inward * min(dl, 7.0) * 0.82 + swirl * 1.3 * smoothstep(0.0, 3.0, dl)) * gr;
    world.z += gr * (aRand - 0.5) * 1.6;

    // Click shockwave ring
    float age = uTime - uShockT;
    vec2 sd = world.xy - uShockPos;
    float sl = length(sd);
    float ringD = (sl - age * 7.0) * 1.6;
    float sw = exp(-ringD * ringD) * exp(-age * 1.3) * step(0.0, age);
    world.xyz += vec3(sd / (sl + 1e-4), aRand - 0.5) * sw * 1.1;

    // Scroll-speed / hyperspace warp: stretch the cloud in depth
    world.z += (aRand - 0.5) * uWarp * 7.0;

    // Glitch slices on formation change
    float frame = floor(uTime * 24.0);
    float g = step(1.0 - uGlitch * 0.35, hash(frame + aRand * 91.0));
    world.x += (hash(aRand * 13.0 + frame) - 0.5) * g * 1.6;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;

    float hot = max(max(m, sw), gr * 0.8);
    gl_PointSize = uSize * (1.0 + hot * 0.9 + uWarp * 0.5 + uHyper * 0.45) / -mv.z;

    vec3 cyan = vec3(0.024, 0.714, 0.831);
    vec3 green = vec3(0.133, 0.773, 0.369);
    vec3 violet = vec3(0.655, 0.545, 0.98);
    vec3 col = aRand < 0.72 ? cyan : (aRand < 0.9 ? green : violet);
    vec3 rainbow = 0.5 + 0.5 * cos(6.28318 * (aRand + uTime * 0.35 + vec3(0.0, 0.33, 0.67)));
    col = mix(col, rainbow, uHyper);
    col = mix(col, vec3(1.0), hot * 0.75);
    col = mix(col, vec3(0.94, 0.27, 0.27), g * 0.85);
    vColor = col;

    float depthFade = smoothstep(-24.0, -4.0, mv.z);
    float flicker = 0.75 + 0.25 * hash(aRand * 7.0 + floor(uTime * (1.0 + aRand * 3.0)));
    vAlpha = uOpacity * (0.3 + 0.7 * depthFade) * flicker;

    vGlyph = mod(aGlyph + floor(uTime * (0.4 + aRand * 2.2) + aRand * 10.0), 16.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uAtlas;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vGlyph;

  void main() {
    vec2 pc = gl_PointCoord;
    float gx = mod(vGlyph, 4.0);
    float gy = floor(vGlyph / 4.0);
    vec2 uv = vec2((gx + pc.x) / 4.0, 1.0 - (gy + pc.y) / 4.0);
    float a = texture2D(uAtlas, uv).r;
    if (a < 0.04) discard;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;

function buildAtlas() {
  const size = 512;
  const cell = size / 4;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#fff';
  ctx.font = `600 ${cell * 0.72}px "JetBrains Mono", ui-monospace, Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  GLYPHS.forEach((g, i) => {
    ctx.fillText(
      g,
      (i % 4) * cell + cell / 2,
      Math.floor(i / 4) * cell + cell / 2 + cell * 0.04,
    );
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

function isMobileViewport() {
  return window.innerWidth < 768;
}

function isTypingTarget(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  return (
    !!el &&
    (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
  );
}

export default function CodeUniverse() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneLabelRef = useRef<HTMLSpanElement>(null);
  const statsRef = useRef<HTMLSpanElement>(null);
  const { booted } = useMotion();
  const bootedRef = useRef(booted);
  useEffect(() => {
    bootedRef.current = booted;
  }, [booted]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return; // No WebGL: the page still works without the backdrop.
    }

    const mobileAtMount = isMobileViewport();
    const N = mobileAtMount ? 2400 : 6500;
    const formations = buildFormations(N);
    const seeds = buildPointSeeds(N);

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0a0a0a, 9, 34);
    const camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    // ── Glyph cloud ────────────────────────────────────────────
    const from = new Float32Array(N * 3);
    for (let i = 0; i < N * 3; i++)
      from[i] = seeds.dir[i] * (9 + seeds.rand[Math.floor(i / 3)] * 8);
    const to = formations.core.slice();

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(to.slice(), 3));
    const aFrom = new THREE.BufferAttribute(from, 3);
    const aTo = new THREE.BufferAttribute(to, 3);
    geometry.setAttribute('aFrom', aFrom);
    geometry.setAttribute('aTo', aTo);
    geometry.setAttribute('aDir', new THREE.BufferAttribute(seeds.dir, 3));
    geometry.setAttribute('aRand', new THREE.BufferAttribute(seeds.rand, 1));
    geometry.setAttribute('aGlyph', new THREE.BufferAttribute(seeds.glyph, 1));
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40);

    const atlas = buildAtlas();
    const uniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uSize: { value: 120 },
      uWarp: { value: 0 },
      uGlitch: { value: 0 },
      uOpacity: { value: 0 },
      uShockT: { value: -100 },
      uGravity: { value: 0 },
      uHyper: { value: 0 },
      uMouse: { value: new THREE.Vector2(999, 999) },
      uShockPos: { value: new THREE.Vector2(0, 0) },
      uAtlas: { value: atlas },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    const group = new THREE.Group();
    group.add(points);
    scene.add(group);

    // ── Infinite tron floor ────────────────────────────────────
    const grid = new THREE.GridHelper(90, 90, 0x06b6d4, 0x06b6d4);
    const gridMat = grid.material as THREE.LineBasicMaterial;
    gridMat.transparent = true;
    gridMat.opacity = 0.13;
    gridMat.depthWrite = false;
    grid.position.y = -4.4;
    scene.add(grid);

    // ── State ─────────────────────────────────────────────────
    let current: FormationId = 'core';
    let manual: FormationId | null = null;
    let lastSectionF: FormationId | null = null;
    let morph = 0;
    let glitch = 0;
    let warp = 0;
    let warpBoost = 0;
    let gravity = 0;
    let holding = false;
    let hyperUntil = -1;
    let hyper = 0;
    let readingDim = 1;
    let readingTarget = 1;
    let lastScroll = window.scrollY;
    let mobile = mobileAtMount;
    let pointerNdcX = 0;
    let pointerNdcY = 0;
    let pointerInside = false;
    let camX = 0;
    let camY = 0;
    let rotY = 0;
    let rafId = 0;
    let lastSectionCheck = 0;
    let lastHud = 0;
    let frames = 0;
    let fps = 60;
    let fpsWindowStart = performance.now();
    const clock = new THREE.Clock();

    const halfH = () =>
      Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      mobile = isMobileViewport();
      uniforms.uSize.value =
        (mobile ? 95 : 118) * (h / 900) * renderer.getPixelRatio();
    };
    resize();

    /** Freeze current on-screen positions into aFrom (mirrors the vertex shader). */
    const snapshot = () => {
      const f = aFrom.array as Float32Array;
      const tgt = aTo.array as Float32Array;
      for (let i = 0; i < N; i++) {
        const t = Math.min(
          1,
          Math.max(0, (morph - seeds.rand[i] * 0.35) / 0.65),
        );
        const e = t * t * (3 - 2 * t);
        const s = Math.sin(t * Math.PI) * 1.4;
        for (let k = 0; k < 3; k++) {
          const j = i * 3 + k;
          f[j] = f[j] + (tgt[j] - f[j]) * e + seeds.dir[j] * s;
        }
      }
    };

    const updateLabel = () => {
      if (sceneLabelRef.current) {
        sceneLabelRef.current.textContent = `scene://${FORMATION_LABEL[current]}${manual ? ' (manual)' : ''}`;
      }
    };

    const goTo = (id: FormationId) => {
      if (id === current) return;
      snapshot();
      (aTo.array as Float32Array).set(formations[id]);
      aFrom.needsUpdate = true;
      aTo.needsUpdate = true;
      current = id;
      morph = 0;
      glitch = 1;
      updateLabel();
    };

    const bigBang = () => {
      snapshot();
      const f = aFrom.array as Float32Array;
      for (let i = 0; i < N; i++) {
        const blast = 7 + seeds.rand[i] * 11;
        for (let k = 0; k < 3; k++)
          f[i * 3 + k] += seeds.dir[i * 3 + k] * blast;
      }
      aFrom.needsUpdate = true;
      morph = 0;
      glitch = 1;
      warpBoost = 1;
      uniforms.uShockPos.value.set(group.position.x, group.position.y);
      uniforms.uShockT.value = uniforms.uTime.value;
    };

    const sectionEls = () =>
      SECTION_FORMATION.map(
        ([id, f]) => [document.getElementById(id), f] as const,
      );
    let tracked = sectionEls();

    const pickSection = () => {
      if (tracked.some(([el]) => !el)) tracked = sectionEls();
      const mid = window.innerHeight * 0.5;
      for (const [el, f] of tracked) {
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) {
          if (f !== lastSectionF) {
            lastSectionF = f;
            manual = null;
          }
          goTo(manual ?? f);
          return;
        }
      }
    };

    const toWorld = (clientX: number, clientY: number) => {
      const nx = (clientX / window.innerWidth) * 2 - 1;
      const ny = -(clientY / window.innerHeight) * 2 + 1;
      const h = halfH();
      return [nx * h * camera.aspect + camX, ny * h + camY] as const;
    };

    const shockAt = (clientX: number, clientY: number) => {
      const [wx, wy] = toWorld(clientX, clientY);
      uniforms.uShockPos.value.set(wx, wy);
      uniforms.uShockT.value = uniforms.uTime.value;
    };

    // ── Input ─────────────────────────────────────────────────
    const onPointerMove = (e: PointerEvent) => {
      pointerNdcX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdcY = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerInside = e.pointerType === 'mouse';
      const overCard = (e.target as Element | null)?.closest?.(
        '.glass, input, textarea',
      );
      readingTarget = overCard ? 0.55 : 1;
    };
    const onPointerLeave = () => {
      pointerInside = false;
      readingTarget = 1;
    };
    const onPointerDown = (e: PointerEvent) => {
      shockAt(e.clientX, e.clientY);
      const target = e.target as Element | null;
      if (!target?.closest?.(INTERACTIVE)) bump('shock', 10, 'shockwave');
      if (
        e.button === 0 &&
        e.pointerType === 'mouse' &&
        !target?.closest?.(TEXTY)
      ) {
        holding = true;
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      if (holding && gravity > 0.45) {
        shockAt(e.clientX, e.clientY);
        glitch = 0.8;
        warpBoost = 0.8;
        unlock('singularity');
      }
      holding = false;
    };
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href^="#"]');
      if (link) warpBoost = 1;
    };
    // Recent keys, so the B in the Konami code (↑↑↓↓←→←→BA) isn't read as "big bang"
    const KONAMI_ARROWS =
      'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight';
    let recentKeys: string[] = [];
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target))
        return;
      const afterArrows = recentKeys.slice(-8).join(',') === KONAMI_ARROWS;
      recentKeys = [...recentKeys.slice(-7), e.key];
      if (e.key === ']') universe({ type: 'cycle', dir: 1 });
      else if (e.key === '[') universe({ type: 'cycle', dir: -1 });
      else if ((e.key === 'b' || e.key === 'B') && !afterArrows)
        universe({ type: 'explode' });
    };
    const onCommand = (e: Event) => {
      const cmd = (e as CustomEvent<UniverseCommand>).detail;
      switch (cmd.type) {
        case 'pulse':
          shockAt(cmd.x, cmd.y);
          break;
        case 'cycle': {
          const idx = ORDER.indexOf(current);
          manual = ORDER[(idx + cmd.dir + ORDER.length) % ORDER.length];
          goTo(manual);
          updateLabel();
          unlock('scene');
          break;
        }
        case 'explode':
          bigBang();
          unlock('bigbang');
          break;
        case 'hyper':
          hyperUntil = uniforms.uTime.value + cmd.seconds;
          warpBoost = 1;
          break;
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('click', onClick, { capture: true, passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener(UNIVERSE_EVENT, onCommand);
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) return;

      const dt = Math.min(0.05, clock.getDelta());
      const now = performance.now();
      const time = (uniforms.uTime.value += dt);

      if (now - lastSectionCheck > 120) {
        lastSectionCheck = now;
        if (bootedRef.current) pickSection();
      }

      if (bootedRef.current) morph = Math.min(1, morph + dt / MORPH_SECONDS);
      glitch = Math.max(0, glitch - dt * 1.6);

      gravity = holding
        ? Math.min(1, gravity + dt * 0.9)
        : Math.max(0, gravity - dt * 3.5);
      hyper += ((time < hyperUntil ? 1 : 0) - hyper) * Math.min(1, dt * 2.5);
      warpBoost = Math.max(0, warpBoost - dt * 1.1);
      readingDim += (readingTarget - readingDim) * Math.min(1, dt * 4);

      const scrollY = window.scrollY;
      const v = Math.abs(scrollY - lastScroll);
      lastScroll = scrollY;
      warp +=
        (Math.max(Math.min(1, v / 70), warpBoost, hyper * 0.35) - warp) * 0.08;

      const place = PLACEMENT[current];
      const off = mobile ? place.mobileOffset : place.offset;
      const sc = mobile ? place.mobileScale : place.scale;
      const baseOpacity = bootedRef.current
        ? place.opacity * (mobile ? 0.6 : 1)
        : 0.25;
      const targetOpacity = Math.min(
        1.1,
        baseOpacity * readingDim + gravity * 0.3 + hyper * 0.25,
      );
      const k = 1 - Math.pow(0.04, dt); // frame-rate independent lerp
      group.position.x += (off[0] - group.position.x) * k;
      group.position.y += (off[1] - group.position.y) * k;
      group.position.z += (off[2] - group.position.z) * k;
      group.scale.setScalar(group.scale.x + (sc - group.scale.x) * k);
      group.rotation.x += (place.tiltX - group.rotation.x) * k;
      if (place.spin === 'sway') {
        const target = Math.sin(time * 0.25) * 0.35;
        rotY += (target - rotY) * k + hyper * dt * 2;
      } else {
        rotY += place.spin * dt * (1 + warp * 4 + hyper * 5);
      }
      group.rotation.y = rotY;

      uniforms.uOpacity.value += (targetOpacity - uniforms.uOpacity.value) * k;
      uniforms.uMorph.value = morph;
      uniforms.uGlitch.value = glitch;
      uniforms.uWarp.value = warp;
      uniforms.uGravity.value = gravity * gravity * (3 - 2 * gravity);
      uniforms.uHyper.value = hyper;

      // Camera: parallax + hyperspace FOV punch
      camX += (pointerNdcX * 0.7 - camX) * 0.05;
      camY += (pointerNdcY * 0.45 - camY) * 0.05;
      camera.position.x = camX;
      camera.position.y = camY;
      const fov = BASE_FOV + warp * 20 - gravity * 6;
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(0, 0, 0);

      if (pointerInside) {
        const h = halfH();
        uniforms.uMouse.value.set(
          pointerNdcX * h * camera.aspect + camX,
          pointerNdcY * h + camY,
        );
      } else if (!holding) {
        uniforms.uMouse.value.set(999, 999);
      }

      grid.position.z = (time * (0.35 + warp * 6) + scrollY * 0.006) % 1;
      gridMat.opacity = 0.13 + warp * 0.12;

      renderer.render(scene, camera);

      frames++;
      if (now - fpsWindowStart > 500) {
        fps = Math.round((frames * 1000) / (now - fpsWindowStart));
        frames = 0;
        fpsWindowStart = now;
      }
      if (statsRef.current && now - lastHud > 250) {
        lastHud = now;
        const mode =
          hyper > 0.5
            ? 'OVERDRIVE'
            : gravity > 0.2
              ? `singularity ${Math.round(gravity * 100)}%`
              : `morph ${Math.round(morph * 100)}%`;
        statsRef.current.textContent = `${N} glyphs · ${mode} · ${fps}fps`;
      }
    };
    updateLabel();
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('click', onClick, { capture: true });
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(UNIVERSE_EVENT, onCommand);
      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeave,
      );
      geometry.dispose();
      material.dispose();
      atlas.dispose();
      grid.geometry.dispose();
      gridMat.dispose();
      renderer.dispose();
    };
  }, []);

  const hudBtn =
    'pointer-events-auto font-mono text-[10px] text-text-3 hover:text-accent border border-transparent hover:border-accent-line px-1.5 py-0.5 cursor-pointer bg-transparent transition-colors';

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
      />
      <div className="hidden md:flex fixed bottom-4 left-4 z-[5] items-center gap-1.5 font-mono text-[10px] tracking-[0.06em] text-text-3 bg-bg/70 backdrop-blur-md border border-border px-2 py-1 select-none whitespace-pre">
        <span
          className="w-1.5 h-1.5 rounded-full bg-accent mx-1"
          style={{ boxShadow: '0 0 8px rgba(6,182,212,0.8)' }}
        />
        <button
          type="button"
          className={hudBtn}
          title="Previous scene  ["
          aria-label="Previous 3D scene"
          onClick={() => universe({ type: 'cycle', dir: -1 })}>
          ◂
        </button>
        <span
          ref={sceneLabelRef}
          className="text-text-2 min-w-[170px] text-center">
          scene://booting…
        </span>
        <button
          type="button"
          className={hudBtn}
          title="Next scene  ]"
          aria-label="Next 3D scene"
          onClick={() => universe({ type: 'cycle', dir: 1 })}>
          ▸
        </button>
        <button
          type="button"
          className={`${hudBtn} text-amber/80`}
          title="Big bang  B"
          aria-label="Explode the 3D scene"
          onClick={() => universe({ type: 'explode' })}>
          ✦ big bang
        </button>
        <span className="text-text-4">·</span>
        <span ref={statsRef} className="pointer-events-none" />
        <span className="text-text-4 pointer-events-none">
          · hold mouse on empty space
        </span>
      </div>
    </>
  );
}
