import { useState } from 'react';
import { useInView } from '../../hooks/use-in-view';
import { useMotion } from '../../hooks/use-motion-context';
import { useNow } from '../../hooks/use-tick';
import { Reveal } from '../motion/primitives';
import { relTime, useEdgeInfo, usePagePerf } from './hooks';
import { Skeleton } from './primitives';
import { StatCell } from './stat-cell';
import { StatusHeader } from './status-header';

const DESKTOP_CELL =
  'relative min-h-[84px] py-[18px] px-[22px] border-r border-border transition-colors duration-150 hover:bg-bg-elev/40';
const MOBILE_CELL = 'relative min-h-[84px] px-4 py-4';

export function SystemHealth() {
  const { ref, visible } = useInView<HTMLDivElement>(0.1);
  const { fxEnabled } = useMotion();
  const now = useNow(60000);
  const [fallbackDeployedAt] = useState(() => Date.now() - 1000 * 60 * 27);
  const {
    pop,
    latency,
    fromCache,
    loading: edgeLoading,
    isLocal,
  } = useEdgeInfo();
  const { ttfb, loading: perfLoading } = usePagePerf();

  const buildTime = import.meta.env.VITE_BUILD_TIME;
  const deployedAt = buildTime
    ? new Date(buildTime).getTime()
    : fallbackDeployedAt;

  const environment = import.meta.env.VITE_DEPLOY_ENV ?? 'local';
  const gitSha = import.meta.env.VITE_GIT_SHA?.slice(0, 7) ?? '---';
  const deployAgo = relTime(Math.max(0, now - deployedAt));
  const deploySubline = `${gitSha} · ${environment}`;

  const popSegment = isLocal ? (
    'local'
  ) : edgeLoading ? (
    <Skeleton w="w-8" h="h-[9px]" inline />
  ) : (
    (pop ?? '—')
  );

  const headerStats = (
    <>
      {environment}
      {' · '}
      {popSegment}
      {' · '}
      {gitSha}
    </>
  );

  const edgeValue = isLocal ? 'LOCAL' : (pop ?? '-');
  const edgeUnit = !isLocal && latency != null ? `${latency}ms` : undefined;

  const cacheValue = fromCache === null ? '-' : fromCache ? 'HIT' : 'MISS';
  const cacheColor =
    fromCache == null ? 'text-text' : fromCache ? 'text-green' : 'text-amber';
  const cacheSub =
    fromCache === null
      ? '-'
      : fromCache
        ? 'served from edge cache'
        : 'fetched from origin';

  return (
    <div
      ref={ref}
      id="status"
      className="glass relative border-y border-border overflow-hidden">
      {/* Subtle NOC telemetry radar sweep along top border */}
      {fxEnabled && (
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 h-[1px] w-1/4 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(6,182,212,0.75), transparent)',
            animation: 'radar-sweep 5.5s linear infinite',
          }}
        />
      )}

      {/* ── Desktop ── */}
      <div
        className="hidden md:grid border-l border-border"
        style={{ gridTemplateColumns: '240px repeat(4, 1fr)' }}>
        <Reveal show={visible} variant="fade-up" delay={0} duration={420}>
          <StatusHeader
            stats={headerStats}
            className={`${DESKTOP_CELL} bg-bg/40 flex flex-col justify-center h-full`}
          />
        </Reveal>

        <Reveal show={visible} variant="fade-up" delay={60} duration={420}>
          <StatCell
            label="EDGE LOCATION"
            loading={edgeLoading}
            value={edgeValue}
            unit={edgeUnit}
            sub={isLocal ? 'dev environment' : 'CloudFront PoP · nearest edge'}
            className={`${DESKTOP_CELL} h-full`}
          />
        </Reveal>

        <Reveal show={visible} variant="fade-up" delay={120} duration={420}>
          <StatCell
            label="LAST DEPLOY"
            value={deployAgo}
            sub={deploySubline}
            accentSub
            className={`${DESKTOP_CELL} h-full`}
          />
        </Reveal>

        <Reveal show={visible} variant="fade-up" delay={180} duration={420}>
          <StatCell
            label="TTFB"
            loading={perfLoading}
            value={ttfb ?? '—'}
            unit={ttfb != null ? 'ms' : undefined}
            sub="Time to first byte · this visit"
            className={`${DESKTOP_CELL} h-full`}
          />
        </Reveal>

        <Reveal show={visible} variant="fade-up" delay={240} duration={420}>
          <StatCell
            label="CACHE"
            loading={edgeLoading}
            value={<span className={cacheColor}>{cacheValue}</span>}
            sub={cacheSub}
            className={`${DESKTOP_CELL} h-full`}
          />
        </Reveal>
      </div>

      {/* ── Mobile ── */}
      <div className="md:hidden">
        <StatusHeader
          stats={headerStats}
          className="bg-bg/40 px-4 py-3.5 border-b border-border flex flex-col gap-1"
        />

        <div className="grid grid-cols-2">
          <StatCell
            label="EDGE LOCATION"
            loading={edgeLoading}
            value={edgeValue}
            unit={edgeUnit}
            sub={isLocal ? 'dev environment' : 'CloudFront PoP'}
            className={`${MOBILE_CELL} border-r border-b border-border`}
          />

          <StatCell
            label="LAST DEPLOY"
            value={deployAgo}
            sub={deploySubline}
            accentSub
            className={`${MOBILE_CELL} border-b border-border`}
          />

          <StatCell
            label="TTFB"
            loading={perfLoading}
            value={ttfb ?? '—'}
            unit={ttfb != null ? 'ms' : undefined}
            sub="Time to first byte"
            className={`${MOBILE_CELL} border-r border-border`}
          />

          <StatCell
            label="CACHE"
            loading={edgeLoading}
            value={<span className={cacheColor}>{cacheValue}</span>}
            sub={cacheSub}
            className={MOBILE_CELL}
          />
        </div>
      </div>
    </div>
  );
}
