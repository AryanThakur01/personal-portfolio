import Markdown, { type Components } from 'react-markdown';
import { assets } from '../../assets';
import { cn } from '../../utils';

export type ChatRole = 'user' | 'bot' | 'error';

export interface ChatMessage {
  id: number;
  role: ChatRole;
  text: string;
  sources?: string[];
}

/**
 * Markdown elements, styled to the site's type scale.
 *
 * react-markdown never renders raw HTML, so an answer cannot inject markup.
 * Links open in a new tab, because following one inside the chat would
 * navigate the visitor away from the page they were reading.
 */
const MARKDOWN: Components = {
  p: ({ children }) => <p className="m-0 [&+*]:mt-2">{children}</p>,
  ul: ({ children }) => (
    <ul className="m-0 mt-2 pl-4 list-disc space-y-1 marker:text-text-3">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="m-0 mt-2 pl-4 list-decimal space-y-1 marker:text-text-3">
      {children}
    </ol>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-text">{children}</strong>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-accent underline underline-offset-2 hover:no-underline">
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className="font-mono text-[12px] bg-bg/60 px-1 py-px rounded">
      {children}
    </code>
  ),
};

/** Small avatar beside bot turns, so the reply reads as coming from someone. */
function BotAvatar() {
  return (
    <img
      src={assets.profilePicture}
      alt=""
      className="w-7 h-7 rounded-full object-cover shrink-0 mt-[2px] ring-1 ring-white/10"
      draggable={false}
    />
  );
}

export function Message({ message }: { message: ChatMessage }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[82%] rounded-2xl rounded-br-md bg-accent text-[#00161a] px-[14px] py-[9px] text-[14px] leading-[1.5] whitespace-pre-wrap break-words">
          {message.text}
        </div>
      </div>
    );
  }

  const isError = message.role === 'error';

  return (
    <div className="flex items-start gap-[10px]">
      <BotAvatar />
      <div className="min-w-0 max-w-[85%] flex flex-col gap-[6px]">
        <div
          className={cn(
            'rounded-2xl rounded-tl-md px-[14px] py-[9px] text-[14px] leading-[1.55] break-words',
            isError
              ? 'bg-amber/10 text-amber ring-1 ring-inset ring-amber/25'
              : 'bg-bg-elev-2 text-text',
          )}>
          {isError ? (
            message.text
          ) : (
            <Markdown components={MARKDOWN}>{message.text}</Markdown>
          )}
        </div>

        {message.sources && message.sources.length > 0 && (
          <div className="flex flex-wrap items-center gap-[6px] pl-1">
            <span className="text-[11px] text-text-3">Sources</span>
            {message.sources.map((source) => (
              <span
                key={source}
                className="rounded-full bg-white/[0.04] ring-1 ring-inset ring-white/[0.08] px-2 py-[1px] text-[11px] text-text-2">
                {source}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Three bouncing dots while an answer is on its way. */
export function TypingIndicator() {
  return (
    <div className="flex items-start gap-[10px]" role="status">
      <BotAvatar />
      <div className="flex items-center gap-[5px] rounded-2xl rounded-tl-md bg-bg-elev-2 px-4 py-[13px]">
        <span className="sr-only">Writing an answer…</span>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            aria-hidden="true"
            className="w-[6px] h-[6px] rounded-full bg-text-2 opacity-30 motion-safe:animate-[ask-aryan-dot_1.2s_ease-in-out_infinite]"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
