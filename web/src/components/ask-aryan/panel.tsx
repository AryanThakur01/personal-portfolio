import { useEffect, useRef, useState } from 'react';
import { ArrowUp, RotateCcw, X } from 'lucide-react';
import { assets } from '../../assets';
import { cn } from '../../utils';
import {
  CONTACT_EMAIL,
  MAX_QUESTION_LENGTH,
  MAX_QUESTIONS_PER_SESSION,
  SUGGESTED_QUESTIONS,
} from './config';
import { Message, TypingIndicator, type ChatMessage } from './message';

export interface PanelProps {
  messages: ChatMessage[];
  /** True while an answer is being fetched. */
  pending: boolean;
  /** Questions the visitor may still ask this session; 0 means the limit is reached. */
  questionsLeft: number;
  onAsk: (question: string) => void;
  onClear: () => void;
  onClose: () => void;
}

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

const ICON_BUTTON = cn(
  'inline-flex items-center justify-center w-8 h-8 rounded-lg text-text-3 cursor-pointer motion-safe:transition-colors hover:text-text hover:bg-white/[0.06]',
  FOCUS_RING,
);

/** The character counter only appears once a question gets long. */
const COUNTER_SHOW_AT = 400;

/** Textarea grows to about five lines, then scrolls. */
const MAX_INPUT_HEIGHT = 120;

export function Panel({
  messages,
  pending,
  questionsLeft,
  onAsk,
  onClear,
  onClose,
}: PanelProps) {
  const [draft, setDraft] = useState('');
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const limitReached = questionsLeft === 0;
  const locked = pending || limitReached;
  const canSend = !locked && draft.trim() !== '';

  // The panel mounts each time it opens, so this runs on every open.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Focus returns to the input once an answer lands (it was disabled meanwhile).
  useEffect(() => {
    if (!locked) inputRef.current?.focus();
  }, [locked]);

  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    body.scrollTo({
      top: body.scrollHeight,
      behavior: reduced ? 'auto' : 'smooth',
    });
  }, [messages.length, pending]);

  // Size from scrollHeight so the box shrinks again after a send or delete.
  // Overflow stays hidden until the cap, so no scrollbar shows on one line.
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = 'auto';
    const full = input.scrollHeight;
    input.style.height = `${Math.min(full, MAX_INPUT_HEIGHT)}px`;
    input.style.overflowY = full > MAX_INPUT_HEIGHT ? 'auto' : 'hidden';
  }, [draft]);

  const submit = () => {
    const question = draft.trim();
    if (!question || locked) return;
    onAsk(question);
    setDraft('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter confirms an IME candidate; it must not send the message.
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    submit();
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Ask Aryan"
      className={cn(
        'fixed inset-0 z-[1000000] flex flex-col overflow-hidden bg-bg-card font-sans',
        'sm:inset-auto sm:bottom-[96px] sm:right-6 sm:w-[400px] sm:h-[min(640px,calc(100dvh-136px))]',
        'sm:rounded-2xl sm:ring-1 sm:ring-white/[0.08] sm:shadow-[0_24px_80px_-12px_rgba(0,0,0,0.75)]',
        'motion-safe:animate-[ask-aryan-in_180ms_ease-out] sm:origin-bottom-right',
      )}
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}>
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.06] bg-gradient-to-b from-white/[0.03] to-transparent">
        <div className="relative shrink-0">
          <img
            src={assets.profilePicture}
            alt=""
            className="w-9 h-9 rounded-full object-cover ring-1 ring-white/10"
          />
          <span
            className="absolute -bottom-px -right-px w-[10px] h-[10px] rounded-full bg-green ring-2 ring-bg-card"
            aria-hidden="true"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-[14.5px] font-semibold text-text leading-tight">
            Ask Aryan
          </h2>
          <p className="m-0 mt-[2px] text-[12px] text-text-3 truncate">
            AI assistant · answers from Aryan&apos;s docs
          </p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            aria-label="Start a new chat"
            title="New chat"
            onClick={onClear}
            className={ICON_BUTTON}>
            <RotateCcw size={15} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          aria-label="Close chat"
          onClick={onClose}
          className={ICON_BUTTON}>
          <X size={17} aria-hidden="true" />
        </button>
      </header>

      {/* Conversation */}
      <div
        ref={bodyRef}
        aria-live="polite"
        className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 flex flex-col gap-4 [scrollbar-width:thin] [scrollbar-color:#333_transparent]">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center text-center my-auto py-4">
            <img
              src={assets.profilePicture}
              alt=""
              className="w-16 h-16 rounded-full object-cover ring-1 ring-white/10 mb-4"
            />
            <p className="m-0 text-[16px] font-semibold text-text">
              Hi, I&apos;m Aryan&apos;s assistant 👋
            </p>
            <p className="m-0 mt-[6px] max-w-[280px] text-[13.5px] leading-relaxed text-text-2">
              Ask about his work, skills or availability. I only answer from
              what he&apos;s written.
            </p>
            <div className="mt-6 flex flex-col items-stretch gap-2 w-full">
              {SUGGESTED_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  disabled={locked}
                  onClick={() => onAsk(question)}
                  className={cn(
                    'group flex items-center justify-between gap-3 w-full text-left rounded-xl px-4 py-[11px] text-[13.5px] text-text-2 bg-white/[0.03] ring-1 ring-inset ring-white/[0.07] cursor-pointer motion-safe:transition-colors hover:bg-accent-soft hover:ring-accent-line hover:text-text disabled:opacity-50 disabled:pointer-events-none',
                    FOCUS_RING,
                  )}>
                  {question}
                  <ArrowUp
                    size={14}
                    aria-hidden="true"
                    className="rotate-45 shrink-0 text-text-4 motion-safe:transition-colors group-hover:text-accent"
                  />
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => <Message key={m.id} message={m} />)
        )}

        {pending && <TypingIndicator />}

        {limitReached && (
          <div className="rounded-xl bg-white/[0.03] ring-1 ring-inset ring-white/[0.07] px-4 py-3 text-[13px] leading-relaxed text-text-2">
            That&apos;s the question limit for this session. For anything else,{' '}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className={cn(
                'text-accent underline underline-offset-2',
                FOCUS_RING,
              )}>
              email Aryan directly
            </a>
            .
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        className="px-3 pt-2 pb-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}>
        <div
          className={cn(
            'flex items-end gap-2 rounded-2xl bg-bg-elev pl-4 pr-[6px] py-[6px] ring-1 ring-inset ring-white/[0.08] motion-safe:transition-shadow',
            'focus-within:ring-accent-line focus-within:shadow-[0_0_0_4px_rgba(6,182,212,0.08)]',
            locked && 'opacity-60',
          )}>
          <label htmlFor="ask-aryan-input" className="sr-only">
            Your question
          </label>
          <textarea
            id="ask-aryan-input"
            ref={inputRef}
            rows={1}
            value={draft}
            maxLength={MAX_QUESTION_LENGTH}
            disabled={locked}
            placeholder={
              limitReached
                ? 'Question limit reached'
                : 'Ask anything about Aryan…'
            }
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            // 16px on mobile stops iOS Safari zooming the page on focus.
            className="flex-1 min-w-0 resize-none overflow-hidden bg-transparent border-0 outline-none py-[7px] text-[16px] sm:text-[14px] leading-[1.45] text-text placeholder:text-text-3 [scrollbar-width:thin]"
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!canSend}
            className={cn(
              'inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-xl cursor-pointer motion-safe:transition-all',
              canSend
                ? 'bg-accent text-[#00161a] hover:brightness-110 active:scale-95'
                : 'bg-white/[0.06] text-text-4 pointer-events-none',
              FOCUS_RING,
            )}>
            <ArrowUp size={17} strokeWidth={2.25} aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 px-2 pt-2 text-[11px] text-text-4">
          <span>
            {draft.length >= COUNTER_SHOW_AT ? (
              <span className="text-amber">
                {draft.length}/{MAX_QUESTION_LENGTH}
              </span>
            ) : questionsLeft < MAX_QUESTIONS_PER_SESSION ? (
              `${questionsLeft} ${questionsLeft === 1 ? 'question' : 'questions'} left`
            ) : (
              'Enter to send · Shift + Enter for a new line'
            )}
          </span>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className={cn(
              'shrink-0 text-text-3 no-underline hover:text-accent motion-safe:transition-colors',
              FOCUS_RING,
            )}>
            Email Aryan →
          </a>
        </div>
      </form>
    </div>
  );
}
