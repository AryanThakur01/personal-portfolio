import { SectionHeader } from './ui/section-header';
import { LAB } from '../data/systems-lab';
import { sectionEyebrow } from '../data/sections';
import { openAskAryan } from './ask-aryan/open';
import { useInView } from '../hooks/use-in-view';
import { Reveal, SpotlightCard } from './motion/primitives';

export function SystemsLab() {
  const { ref, visible } = useInView<HTMLDivElement>(0.1);

  return (
    <section id="lab" className="border-t border-border py-16 sm:py-24">
      <div className="max-w-[1240px] mx-auto px-[22px] sm:px-8">
        <SectionHeader
          eyebrow={sectionEyebrow('lab')}
          title="Deployed mini-systems"
        />

        <div ref={ref} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LAB.map((s, i) => (
            <Reveal
              key={s.name}
              show={visible}
              variant="fade-up"
              delay={i * 80}
              duration={500}
              className="flex">
              <SpotlightCard className="group w-full border border-border bg-bg-card p-[22px_22px_18px] flex flex-col gap-[14px] hover:border-border-hover hover:bg-bg-elev transition-all duration-200 relative">
                {/* Top corner accent */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-[1px] w-0 bg-accent group-hover:w-full transition-all duration-300"
                />

                <div className="flex justify-between items-center gap-3">
                  <h4 className="font-mono font-medium text-[15px] text-text m-0 group-hover:text-accent transition-colors duration-150">
                    {s.name}
                  </h4>
                  <span
                    className={`font-mono text-[10px] tracking-[0.14em] uppercase inline-flex items-center gap-[6px] shrink-0 ${s.live ? 'text-green' : 'text-text-3'}`}>
                    <span
                      className={`w-[7px] h-[7px] rounded-full shrink-0 ${s.live ? 'bg-green' : 'bg-text-4'}`}
                      style={
                        s.live
                          ? {
                              boxShadow: '0 0 0 3px rgba(34,197,94,0.15)',
                              animation: 'pulse 2.2s infinite',
                            }
                          : undefined
                      }
                    />
                    {s.live ? 'LIVE' : 'ARCHIVED'}
                  </span>
                </div>

                <p className="text-[13px] text-text-2 leading-[1.5] m-0">
                  {s.problem}
                </p>

                <div
                  className="font-mono text-[11px] text-text-3 tracking-[0.04em] px-[10px] py-[8px] transition-colors duration-200 group-hover:text-text-2"
                  style={{
                    borderLeft: '2px solid rgba(6,182,212,0.4)',
                    background: 'rgba(6,182,212,0.04)',
                  }}>
                  <b className="text-text-2 font-medium">{s.pattern.b}</b>
                  {s.pattern.rest}
                </div>

                <div className="flex flex-wrap gap-[6px]">
                  {s.tags.map((t) => (
                    <span
                      key={t}
                      className="font-mono text-[10px] tracking-[0.12em] uppercase text-text-2 border border-border-strong px-2 py-[3px] rounded-[3px] hover:border-accent-line hover:text-accent transition-all duration-150 cursor-default">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="flex gap-[10px] mt-auto pt-3 border-t border-dashed border-border-strong">
                  {s.demo === 'ask-aryan' ? (
                    <button
                      type="button"
                      onClick={openAskAryan}
                      className="bg-transparent border-0 p-0 cursor-pointer font-mono text-[11px] text-accent inline-flex items-center gap-[6px] hover:opacity-85 transition-opacity group/link">
                      <span className="transition-transform duration-150 group-hover/link:translate-x-0.5">
                        ▶
                      </span>
                      Live demo
                    </button>
                  ) : (
                    <a
                      href={s.demo}
                      className="no-underline font-mono text-[11px] text-accent inline-flex items-center gap-[6px] hover:opacity-85 transition-opacity group/link">
                      <span className="transition-transform duration-150 group-hover/link:translate-x-0.5">
                        ▶
                      </span>
                      Live demo
                    </a>
                  )}
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    href={s.repoUrl}
                    className="no-underline font-mono text-[11px] text-text-2 inline-flex items-center gap-[6px] hover:text-accent transition-colors duration-150 ml-auto group/gh">
                    github
                    <span className="transition-transform duration-150 group-hover/gh:translate-x-0.5 group-hover/gh:-translate-y-0.5">
                      ↗
                    </span>
                  </a>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
