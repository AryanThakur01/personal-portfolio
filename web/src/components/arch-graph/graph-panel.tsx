import type { GraphNode, EdgeDef } from './data';
import { edgePath } from './helpers';
import { useInView } from '../../hooks/use-in-view';
import { useParallax } from '../../hooks/use-parallax';
import { sfx } from '../../utils/sfx';

const POSITIONS: Record<string, { x: number; y: number }> = {
  client: { x: 80, y: 80 },
  cf: { x: 290, y: 80 },
  s3: { x: 290, y: 200 },
  apigw: { x: 520, y: 80 },
  lambda: { x: 520, y: 200 },
  gha: { x: 290, y: 320 },
};

function AnimatedFlow({ d }: { d: string }) {
  return (
    <>
      <circle r="2.8" fill="#06b6d4" opacity="0.95">
        <animateMotion dur="2.1s" repeatCount="indefinite" path={d} />
      </circle>
      <circle r="1.8" fill="#22c55e" opacity="0.75">
        <animateMotion
          dur="2.1s"
          begin="1.05s"
          repeatCount="indefinite"
          path={d}
        />
      </circle>
    </>
  );
}

function GraphEdge({
  from,
  to,
  active,
  visible,
  index,
}: {
  from: GraphNode & { x: number; y: number };
  to: GraphNode & { x: number; y: number };
  label: string;
  active: boolean;
  visible: boolean;
  index: number;
}) {
  const d = edgePath(from, to);
  return (
    <g
      style={{
        opacity: visible ? 1 : 0,
        transition: `opacity 450ms ease ${140 + index * 55}ms`,
      }}>
      <path
        d={d}
        fill="none"
        stroke={active ? '#06b6d4' : '#333'}
        strokeWidth={active ? 1.4 : 1}
        strokeDasharray={active ? '6 6' : '3 3'}
        markerEnd={`url(#${active ? 'arrow' : 'arrowdim'})`}
        style={{
          transition: 'stroke 0.2s, stroke-width 0.2s',
          animation: active ? 'dash-flow 1.8s linear infinite' : undefined,
        }}
      />
      {active && <AnimatedFlow d={d} />}
    </g>
  );
}

function GraphNodeShape({
  node,
  active,
  visible,
  index,
  onSelect,
}: {
  node: GraphNode & { x: number; y: number };
  active: boolean;
  visible: boolean;
  index: number;
  onSelect: () => void;
}) {
  return (
    <g
      transform={`translate(${node.x}, ${node.y})`}
      onClick={onSelect}
      style={{
        cursor: 'pointer',
        filter: active ? 'brightness(1.25)' : undefined,
        opacity: visible ? 1 : 0,
        transition: `opacity 420ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 65}ms, filter 0.15s`,
      }}>
      {active && (
        <rect
          x={-3}
          y={-3}
          width={node.w + 6}
          height={node.h + 6}
          rx={3}
          fill="none"
          stroke="rgba(6,182,212,0.28)"
          strokeWidth={1}
        />
      )}
      <rect
        width={node.w}
        height={node.h}
        rx={2}
        fill={active ? '#1d2226' : '#1a1a1a'}
        stroke={active ? '#06b6d4' : '#333'}
        strokeWidth={active ? 1.2 : 1}
        style={{ transition: 'stroke 0.15s, fill 0.15s' }}
      />
      <rect
        x={0}
        y={0}
        width={3}
        height={node.h}
        fill={active ? '#06b6d4' : node.color}
        opacity={active ? 1 : 0.65}
      />
      <text
        x={14}
        y={22}
        fontFamily="var(--font-mono)"
        fontSize={9}
        letterSpacing="0.12em"
        fill="#6b6b6b">
        {node.kind}
      </text>
      <text
        x={14}
        y={42}
        fontFamily="var(--font-mono)"
        fontSize={11}
        letterSpacing="0.02em"
        fill="#ededed">
        {node.label}
      </text>
      <circle
        cx={node.w - 12}
        cy={14}
        r={3}
        fill="#22c55e"
        opacity={active ? 1 : 0.45}
      />
    </g>
  );
}

interface GraphPanelProps {
  nodes: GraphNode[];
  edges: EdgeDef[];
  active: string;
  onSelect: (id: string) => void;
}

export function GraphPanel({
  nodes,
  edges,
  active,
  onSelect,
}: GraphPanelProps) {
  const { ref: inViewRef, visible } = useInView<HTMLDivElement>(0.15);
  const parallaxRef = useParallax<HTMLDivElement>({
    pointer: true,
    trackProgress: false,
  });

  const positioned = nodes.map((n) => ({ ...n, ...POSITIONS[n.id] }));
  const nodeById = Object.fromEntries(positioned.map((n) => [n.id, n]));

  return (
    <div
      ref={inViewRef}
      className="relative overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 50%, rgba(6,182,212,0.05) 0%, transparent 50%), #111111',
      }}>
      <div
        ref={parallaxRef}
        className="relative w-full h-full">
        <div
          className="absolute -inset-6 pointer-events-none opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(#222 1px, transparent 1px), linear-gradient(90deg, #222 1px, transparent 1px)',
            backgroundSize: '32px 32px',
            transform:
              'translate3d(calc(var(--mx, 0) * -6px), calc(var(--my, 0) * -6px), 0)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(360px circle at var(--px-pct, 50%) var(--py-pct, 50%), rgba(6,182,212,0.08), transparent 65%)',
          }}
        />
        <svg
          viewBox="0 0 730 430"
          preserveAspectRatio="xMidYMid meet"
          className="block w-full relative z-50">
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#06b6d4" />
            </marker>
            <marker
              id="arrowdim"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#3a3a3a" />
            </marker>
          </defs>

          {edges.map(([source, target, label], i) => (
            <GraphEdge
              key={i}
              from={nodeById[source]}
              to={nodeById[target]}
              label={label}
              active={source === active || target === active}
              visible={visible}
              index={i}
            />
          ))}

          {positioned.map((node, i) => (
            <GraphNodeShape
              key={node.id}
              node={node}
              active={node.id === active}
              visible={visible}
              index={i}
              onSelect={() => {
                sfx.navTick();
                onSelect(node.id);
              }}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
