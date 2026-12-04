import { useCallback, useEffect, useRef, useState } from 'react';
import { ASK_ARYAN } from '../../constants';
import {
  AskAryanError,
  ASK_ARYAN_UNAVAILABLE,
  useAskAryan,
} from '../../hooks/apis/use-ask-aryan';
import { MAX_QUESTIONS_PER_SESSION } from './config';
import { Launcher } from './launcher';
import { OPEN_ASK_ARYAN_EVENT } from './open';
import type { ChatMessage } from './message';
import { Panel } from './panel';

/**
 * The Ask Aryan chat widget: a floating launcher and the panel it opens.
 *
 * Mounted once at the root so the conversation survives navigation between
 * pages. Nothing is persisted: a reload starts a fresh chat, which is the
 * intended behaviour (the bot keeps no history).
 */
export function AskAryan() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [asked, setAsked] = useState(0);
  const nextId = useRef(0);
  const launcherRef = useRef<HTMLButtonElement>(null);
  /** Cancels the in-flight question; replaced on every ask. */
  const inFlight = useRef<AbortController | null>(null);
  const { mutate, isPending, reset } = useAskAryan();

  const push = useCallback((message: Omit<ChatMessage, 'id'>) => {
    setMessages((current) => [
      ...current,
      { ...message, id: nextId.current++ },
    ]);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    // Return focus to where the visitor opened the chat from.
    launcherRef.current?.focus();
  }, []);

  // Lets other parts of the site (e.g. the systems lab card) open the chat.
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_ASK_ARYAN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_ASK_ARYAN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

  const ask = useCallback(
    (question: string) => {
      if (isPending || asked >= MAX_QUESTIONS_PER_SESSION) return;

      setAsked((count) => count + 1);
      push({ role: 'user', text: question });

      const controller = new AbortController();
      inFlight.current = controller;

      mutate(
        { question, signal: controller.signal },
        {
          // A reply to a chat the visitor has since cleared must not land in
          // the new one.
          onSuccess: ({ answer, sources }) => {
            if (controller.signal.aborted) return;
            push({ role: 'bot', text: answer, sources });
          },
          onError: (error) => {
            if (controller.signal.aborted) return;
            push({
              role: 'error',
              text:
                error instanceof AskAryanError
                  ? error.message
                  : ASK_ARYAN_UNAVAILABLE,
            });
          },
        },
      );
    },
    [asked, isPending, mutate, push],
  );

  /** New chat: drop the messages and cancel any answer still on its way. */
  const clear = useCallback(() => {
    inFlight.current?.abort();
    inFlight.current = null;
    reset();
    setMessages([]);
  }, [reset]);

  // Switched off: render nothing rather than a button that can only fail.
  if (!ASK_ARYAN.enabled) return null;

  return (
    <>
      {open && (
        <Panel
          messages={messages}
          pending={isPending}
          questionsLeft={MAX_QUESTIONS_PER_SESSION - asked}
          onAsk={ask}
          onClear={clear}
          onClose={close}
        />
      )}
      <Launcher
        ref={launcherRef}
        open={open}
        onClick={() => (open ? close() : setOpen(true))}
      />
    </>
  );
}
