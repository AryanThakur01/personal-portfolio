import { useEffect, useRef, useState } from 'react';
import { useMotion } from '../hooks/use-motion-context';
import { sfx } from '../utils/sfx';

type Vec3 = [number, number, number];
type RenderMode = 'wire' | 'ascii';

// Golden-ratio icosahedron vertices (12 nodes) + 2 polar core nodes
const PHI = (1 + Math.sqrt(5)) / 2;

const RAW_VERTS: Vec3[] = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
];

const OUTER_VERTS: Vec3[] = RAW_VERTS.map(([x, y, z]) => {
  const len = Math.hypot(x, y, z);
  return [x / len, y / len, z / len];
});

// Connect vertices that share an icosahedron edge (distance ~= 1.0515)
const OUTER_EDGES: [number, number][] = [];
for (let i = 0; i < OUTER_VERTS.length; i++) {
  for (let j = i + 1; j < OUTER_VERTS.length; j++) {
    const d = Math.hypot(
      OUTER_VERTS[i][0] - OUTER_VERTS[j][0],
      OUTER_VERTS[i][1] - OUTER_VERTS[j][1],
      OUTER_VERTS[i][2] - OUTER_VERTS[j][2],
    );
    if (d < 1.15) OUTER_EDGES.push([i, j]);
  }
}

// Inner octahedron core vertices (6 nodes)
const INNER_VERTS: Vec3[] = [
  [0.46, 0, 0],
  [-0.46, 0, 0],
  [0, 0.46, 0],
  [0, -0.46, 0],
  [0, 0, 0.46],
  [0, 0, -0.46],
];

const INNER_EDGES: [number, number][] = [
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [1, 2],
  [1, 3],
  [1, 4],
  [1, 5],
  [2, 4],
  [4, 3],
  [3, 5],
  [5, 2],
];

const ASCII_CHARS = ['0', '1', ':', '#', '*', '+', 'x'];

function rotatePoint(
  [x, y, z]: Vec3,
  rx: number,
  ry: number,
): { x: number; y: number; z: number } {
  // Rotate around Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;

  // Rotate around X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const telemetryRef = useRef<HTMLSpanElement>(null);
  const pulseRef = useRef<{ active: number; x: number; y: number }>({
    active: 0,
    x: 0,
    y: 0,
  });
  const [mode, setMode] = useState<RenderMode>('wire');
  const { fxEnabled } = useMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 420;
    let height = 360;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let inView = true;
    let rafId = 0;

    let rotX = 0.38;
    let rotY = 0.52;
    let pointerX = 0;
    let pointerY = 0;
    let cursorCanvasX = -999;
    let cursorCanvasY = -999;
    let hoveredNode = -1;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width));
      height = Math.max(260, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();

    const obs = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    obs.observe(wrap);

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      cursorCanvasX = e.clientX - rect.left;
      cursorCanvasY = e.clientY - rect.top;
      pointerX = (cursorCanvasX / width - 0.5) * 2;
      pointerY = (cursorCanvasY / height - 0.5) * 2;
    };

    const onMouseLeave = () => {
      pointerX = 0;
      pointerY = 0;
      cursorCanvasX = -999;
      cursorCanvasY = -999;
      hoveredNode = -1;
    };

    const onResize = () => resize();

    wrap.addEventListener('mousemove', onMouseMove, { passive: true });
    wrap.addEventListener('mouseleave', onMouseLeave, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (inView) {
        if (fxEnabled) {
          rotY += (0.28 + pointerX * 0.65) * dt;
          rotX += (0.12 - pointerY * 0.55) * dt;
        }

        if (pulseRef.current.active > 0) {
          pulseRef.current.active = Math.max(
            0,
            pulseRef.current.active - dt * 1.4,
          );
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        const cx = width / 2;
        const cy = height / 2;
        const scale = Math.min(width, height) * 0.34;
        const fov = 3.2;

        const project = (v: { x: number; y: number; z: number }) => {
          const persp = fov / (fov - v.z);
          return {
            x: cx + v.x * scale * persp,
            y: cy + v.y * scale * persp,
            z: v.z,
            persp,
          };
        };

        // Subtle background radar rings
        ctx.strokeStyle = 'rgba(34, 34, 34, 0.85)';
        ctx.lineWidth = 1;
        for (const r of [0.55, 0.92, 1.24]) {
          ctx.beginPath();
          ctx.arc(cx, cy, scale * r, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Expanding sonar ring on click
        if (pulseRef.current.active > 0) {
          const p = 1 - pulseRef.current.active;
          ctx.strokeStyle = `rgba(6, 182, 212, ${(1 - p) * 0.75})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(
            pulseRef.current.x,
            pulseRef.current.y,
            10 + p * scale * 1.5,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
        }

        const projOuter = OUTER_VERTS.map((v) =>
          project(rotatePoint(v, rotX, rotY)),
        );
        const projInner = INNER_VERTS.map((v) =>
          project(rotatePoint(v, -rotX * 1.3, -rotY * 1.4)),
        );

        // Find nearest outer vertex to cursor
        let bestIdx = -1;
        let bestDist = 48;
        projOuter.forEach((p, idx) => {
          const dist = Math.hypot(p.x - cursorCanvasX, p.y - cursorCanvasY);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = idx;
          }
        });
        hoveredNode = bestIdx;

        // Draw inner octahedron edges
        ctx.lineWidth = 1;
        for (const [a, b] of INNER_EDGES) {
          const pa = projInner[a];
          const pb = projInner[b];
          ctx.strokeStyle = 'rgba(34, 197, 94, 0.25)';
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }

        // Draw outer icosahedron edges
        for (const [a, b] of OUTER_EDGES) {
          const pa = projOuter[a];
          const pb = projOuter[b];
          const depth = (pa.z + pb.z) * 0.5;
          const highlighted = a === hoveredNode || b === hoveredNode;
          const pulseBoost = pulseRef.current.active * 0.45;
          const alpha = highlighted
            ? 0.9
            : Math.max(0.14, Math.min(0.65, 0.34 + depth * 0.22 + pulseBoost));

          ctx.strokeStyle = highlighted
            ? `rgba(6, 182, 212, ${alpha})`
            : `rgba(6, 182, 212, ${alpha * 0.65})`;
          ctx.lineWidth = highlighted ? 1.5 : 1;

          ctx.beginPath();
          if (mode === 'ascii') {
            ctx.setLineDash([2, 4]);
          } else {
            ctx.setLineDash([]);
          }
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Draw inner nodes
        for (const p of projInner) {
          ctx.fillStyle = 'rgba(34, 197, 94, 0.75)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw outer nodes (wire dots or ASCII glyphs)
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        projOuter.forEach((p, idx) => {
          const isHot = idx === hoveredNode;
          const radius = isHot ? 4.2 : Math.max(1.8, 2.6 + p.z * 0.9);

          if (mode === 'ascii') {
            const glyph =
              ASCII_CHARS[(idx + Math.floor(now / 180)) % ASCII_CHARS.length];
            ctx.fillStyle = isHot
              ? '#ededed'
              : p.z > 0
                ? '#06b6d4'
                : 'rgba(6, 182, 212, 0.45)';
            ctx.fillText(glyph, p.x, p.y);
          } else {
            ctx.fillStyle = isHot
              ? '#ededed'
              : p.z > 0
                ? '#06b6d4'
                : 'rgba(6, 182, 212, 0.45)';
            ctx.beginPath();
            ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
            ctx.fill();
          }

          if (isHot) {
            ctx.strokeStyle = 'rgba(6, 182, 212, 0.65)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = '#ededed';
            ctx.font = '10px "JetBrains Mono", monospace';
            ctx.textAlign = 'left';
            ctx.fillText(
              `0x${String(idx).padStart(2, '0')}`,
              p.x + 12,
              p.y - 6,
            );
            ctx.textAlign = 'center';
          }
        });

        if (telemetryRef.current) {
          const rxFmt = ((rotX % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          const ryFmt = ((rotY % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          telemetryRef.current.textContent = `RX:${rxFmt.toFixed(2)}  RY:${ryFmt.toFixed(2)}  NODE:${hoveredNode >= 0 ? `0x${String(hoveredNode).padStart(2, '0')}` : '--'}`;
        }
      }

      if (fxEnabled) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      obs.disconnect();
      wrap.removeEventListener('mousemove', onMouseMove);
      wrap.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [fxEnabled, mode]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pulseRef.current = {
      active: 1,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    sfx.navTick();
  };

  return (
    <div className="border border-border bg-bg-card/80 backdrop-blur-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-border bg-bg-elev font-mono text-[10px] tracking-[0.12em] uppercase">
        <span className="flex items-center gap-2 text-text-2">
          <span
            className="w-2 h-2 rounded-full bg-accent"
            style={{ boxShadow: '0 0 8px rgba(6,182,212,0.75)' }}
          />
          MESH_PROJ · 2D_CANVAS
        </span>
        <div className="flex items-center gap-1">
          {(['wire', 'ascii'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                sfx.keyClick();
                setMode(m);
              }}
              className={`font-mono text-[9px] tracking-[0.12em] uppercase px-2 py-0.5 rounded-[2px] border cursor-pointer transition-colors ${
                mode === m
                  ? 'text-accent border-accent-line bg-accent-soft'
                  : 'text-text-3 border-transparent hover:text-text-2 bg-transparent'
              }`}>
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive 2D Canvas */}
      <div
        ref={wrapRef}
        onClick={handleCanvasClick}
        className="relative h-[340px] w-full cursor-crosshair select-none overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(6,182,212,0.06) 0%, transparent 65%), #0c0d0f',
        }}>
        <canvas ref={canvasRef} className="block w-full h-full" />
        <div className="crt-scanlines absolute inset-0 pointer-events-none opacity-25" />

        {/* Corner hint */}
        <span className="pointer-events-none absolute top-2.5 left-3 font-mono text-[9px] tracking-[0.12em] uppercase text-text-4">
          hover: steer · click: sonar
        </span>
      </div>

      {/* Footer telemetry */}
      <div className="flex items-center justify-between px-3.5 py-2 border-t border-border bg-bg-elev/60 font-mono text-[10px] tracking-[0.08em] text-text-3">
        <span ref={telemetryRef}>RX:0.38  RY:0.52  NODE:--</span>
        <span className="text-green">18 NODES · 60FPS</span>
      </div>
    </div>
  );
}
