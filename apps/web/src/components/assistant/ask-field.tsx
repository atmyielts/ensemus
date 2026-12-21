'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useText } from '@/components/words';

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

/**
 * The box a request is typed in, with a microphone where the company allows one (ADR-079 D6). Speech only
 * fills the box: the person reads it and presses Send, so a misheard word is never acted on.
 */
export function AskField({
  label,
  placeholder,
  voice,
  rows = 3,
  start,
}: {
  label: string;
  placeholder?: string;
  voice: boolean;
  rows?: number;
  start?: string | undefined;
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
      <Textarea
        ref={box}
        name="message"
        aria-label={label}
        placeholder={placeholder}
        defaultValue={start}
        required
        maxLength={4000}
        rows={rows}
      />
      {canListen && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            aria-pressed={listening}
            onClick={() => (listening ? listener.current?.stop() : listen())}
          >
            {listening ? t('Stop') : t('Speak')}
          </Button>
          <small className="text-muted-foreground" role="status">
            {problem
              ? t('The microphone could not be used. Check that this site may use it.')
              : listening
                ? t('Listening')
                : t('Your browser’s maker turns the sound into text.')}
          </small>
        </div>
      )}
    </div>
  );
}
