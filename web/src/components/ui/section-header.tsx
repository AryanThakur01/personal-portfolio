import { useInView } from '../../hooks/use-in-view';
import { cn } from '../../utils';
import { Reveal, TextScramble } from '../motion/primitives';

type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  className?: string;
  children?: React.ReactNode;
};

export function SectionHeader({
  eyebrow,
  title,
  className,
  children,
}: SectionHeaderProps) {
  const { ref, visible } = useInView<HTMLDivElement>(0.15);

  return (
    <div
      ref={ref}
      className={cn(
        'flex flex-col sm:flex-row sm:justify-between sm:items-end gap-8 mb-10',
        className,
      )}>
      <div>
        <Reveal show={visible} variant="fade-left" duration={420}>
          <div className="eyebrow">
            <TextScramble text={eyebrow} active={visible} duration={360} />
          </div>
        </Reveal>
        <Reveal show={visible} variant="clip-up" delay={70} duration={500}>
          <h2 className="font-mono font-medium text-[26px] tracking-[-0.01em] mt-3 mb-0 text-text">
            {title}
          </h2>
        </Reveal>
      </div>
      {children}
    </div>
  );
}
