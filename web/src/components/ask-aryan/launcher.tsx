import { X } from 'lucide-react';
import { forwardRef } from 'react';
import { assets } from '../../assets';
import { cn } from '../../utils';

interface LauncherProps {
  open: boolean;
  onClick: () => void;
}

/**
 * The floating button that opens the chat.
 *
 * Closed: one pill holding Aryan's photo (with a live dot) and the label, so
 * the two read as a single control. On phones only the photo shows.
 * Open: a plain round close button. Hidden on phones while the panel is open,
 * because the panel is full screen there and carries its own close button.
 */
export const Launcher = forwardRef<HTMLButtonElement, LauncherProps>(
  function Launcher({ open, onClick }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        aria-label={open ? 'Close Ask Aryan' : 'Open Ask Aryan'}
        aria-expanded={open}
        className={cn(
          'group fixed z-[1000000] flex items-center rounded-full bg-bg-elev ring-1 ring-white/[0.1] shadow-[0_10px_40px_-8px_rgba(0,0,0,0.7)] cursor-pointer',
          'motion-safe:transition-all hover:ring-accent-line hover:-translate-y-px',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          open
            ? 'w-12 h-12 justify-center max-sm:hidden'
            : 'p-[5px] sm:pr-5 gap-3',
        )}
        style={{
          right: 'calc(1.5rem + env(safe-area-inset-right, 0px))',
          bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))',
        }}>
        {open ? (
          <X
            className="w-5 h-5 text-text-2 group-hover:text-text"
            aria-hidden="true"
          />
        ) : (
          <>
            <span className="relative shrink-0">
              <img
                src={assets.profilePicture}
                alt=""
                className="w-11 h-11 rounded-full object-cover"
                draggable={false}
              />
              <span
                className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green ring-2 ring-bg-elev"
                aria-hidden="true"
              />
            </span>
            <span className="hidden sm:flex flex-col items-start leading-tight text-left">
              <span className="text-[14px] font-semibold text-text">
                Ask Aryan
              </span>
              <span className="text-[11.5px] text-text-3 group-hover:text-accent motion-safe:transition-colors">
                Chat with my AI assistant
              </span>
            </span>
          </>
        )}
      </button>
    );
  },
);
