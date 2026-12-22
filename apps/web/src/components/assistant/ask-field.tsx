'use client';

import { ArrowUpIcon, MicIcon, SquareIcon } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { SubmitButton } from '@/components/submit-button';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useText } from '@/components/words';
import { AssistantSaid, AtWork, PersonSaid } from './said';

// The part of the browser's own speech recognition this uses. Not every browser has it.
type Heard = { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> };
type Listener = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: Heard) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
};

const recognition = (): (new () => Listener) | undefined => {
  const all = window as unknown as Record<string, (new () => Listener) | undefined>;
  return all['SpeechRecognition'] ?? all['webkitSpeechRecognition'];
};

const SPOKEN = { en: 'en-US', uz: 'uz-UZ', ru: 'ru-RU' } as const;

/** What was just sent, shown where it will stand, until the page with the answer under way arrives. */
function OnItsWay({ answers }: { answers: boolean }) {
  const t = useText('ask');
  const { pending, data } = useFormStatus();
  const message = data?.get('message');
  if (!pending || !answers || typeof message !== 'string') return null;
  return (
    <div className="grid gap-6 pb-4 text-start">
      <PersonSaid who={t('You')}>{message}</PersonSaid>
      <AssistantSaid>
        <AtWork words={t('Working on it')} />
      </AssistantSaid>
    </div>
  );
}

/** Enter sends and Shift+Enter starts a new line, as in any chat. On a touch keyboard Enter is a new line. */
function sendOnEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
  if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;
  event.preventDefault();
  // Through its own button, so a message on its way is not sent twice.
  const send = event.currentTarget.form?.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (event.currentTarget.value.trim()) send?.click();
}

/**
 * The box a request is typed in, with a microphone where the company allows one (ADR-079 D6). Speech only
 * fills the box: the person reads it and presses Send, so a misheard word is never acted on.
 */
export function AskField({
  label,
  placeholder,
  voice,
  answers = true,
  start,
  children,
}: {
  label: string;
  placeholder?: string;
  voice: boolean;
  /** Whether pressing the button sends it to an assistant, or keeps it as a task. */
  answers?: boolean;
  start?: string | undefined;
  /** What else is chosen before sending. */
  children?: ReactNode;
}) {
  const t = useText('ask');
  const box = useRef<HTMLTextAreaElement>(null);
  const listener = useRef<Listener | null>(null);
  const [canListen, setCanListen] = useState(false);
  const [listening, setListening] = useState(false);
  const [problem, setProblem] = useState(false);

  useEffect(() => {
    setCanListen(voice && recognition() !== undefined);
    return () => listener.current?.stop();
  }, [voice]);

  // Words to start from are there to be finished, so the cursor goes after them.
  useEffect(() => {
    if (!start || !box.current) return;
    box.current.focus();
    box.current.setSelectionRange(start.length, start.length);
  }, [start]);

  const listen = () => {
    const Recognition = recognition();
    if (!Recognition || !box.current) return;
    setProblem(false);
    const before = box.current.value.trimEnd();
    const next = new Recognition();
    next.lang = SPOKEN[t.language];
    next.continuous = true;
    next.interimResults = true;
    next.onresult = ({ results }) => {
      const heard = Array.from(results, (each) => each[0]?.transcript ?? '')
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (box.current) box.current.value = [before, heard].filter(Boolean).join(' ').slice(0, 4000);
    };
    next.onerror = ({ error }) => setProblem(error !== 'aborted' && error !== 'no-speech');
    next.onend = () => {
      setListening(false);
      box.current?.focus();
    };
    listener.current = next;
    try {
      next.start();
      setListening(true);
    } catch {
      setProblem(true);
    }
  };

  return (
    <div className="grid gap-2">
      <OnItsWay answers={answers} />
      <div className="grid gap-1 rounded-2xl border border-input bg-card p-2 shadow-sm focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        <Textarea
          ref={box}
          name="message"
          aria-label={label}
          placeholder={placeholder}
          defaultValue={start}
          required
          maxLength={4000}
          rows={2}
          onKeyDown={sendOnEnter}
          className="max-h-60 min-h-14 resize-none border-0 bg-transparent text-base shadow-none outline-none focus-visible:ring-0 md:text-base dark:bg-transparent"
        />
        <div className="flex flex-wrap items-center gap-2">
          {children}
          <span className="ms-auto flex items-center gap-2">
            {canListen && (
              <Button
                type="button"
                variant="ghost"
                className="size-11 rounded-full p-0"
                aria-label={listening ? t('Stop') : t('Speak')}
                title={listening ? t('Stop') : t('Speak')}
                aria-pressed={listening}
                onClick={() => (listening ? listener.current?.stop() : listen())}
              >
                {listening ? <SquareIcon aria-hidden="true" /> : <MicIcon aria-hidden="true" />}
              </Button>
            )}
            {answers ? (
              <SubmitButton
                className="size-11 rounded-full p-0"
                label={t('Send')}
                title={t('Send')}
                working={t('Sending')}
              >
                <ArrowUpIcon className="size-5!" aria-hidden="true" />
              </SubmitButton>
            ) : (
              <SubmitButton working={t('Saving')}>{t('Save as a task')}</SubmitButton>
            )}
          </span>
        </div>
      </div>
      {canListen && (
        <small className="text-center text-muted-foreground" role="status">
          {problem
            ? t('The microphone could not be used. Check that this site may use it.')
            : listening
              ? t('Listening')
              : t('Your browser’s maker turns the sound into text.')}
        </small>
      )}
    </div>
  );
}
