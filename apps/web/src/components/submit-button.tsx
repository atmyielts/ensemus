'use client';

import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useText } from '@/components/words';
import { useFormStatus } from 'react-dom';
import { useActionGate } from './one-action-at-a-time';

/**
 * A submit button that shows its form is on its way, and cannot be pressed twice meanwhile, nor while
 * another form that shares its gate is on its way. Without JavaScript it is an ordinary submit button.
 * The words stay visible, so nothing moves.
 */
export function SubmitButton({
  children,
  className,
  label,
  title,
  working,
  name,
  value,
  formNoValidate,
}: {
  children: ReactNode;
  className?: string | undefined;
  label?: string | undefined;
  title?: string | undefined;
  working?: string | undefined;
  name?: string | undefined;
  value?: string | undefined;
  formNoValidate?: boolean | undefined;
}) {
  const t = useText('button');
  const { pending, data } = useFormStatus();
  const submitting = pending && (!name || data?.get(name) === value);
  const held = useActionGate(pending);
  return (
    <>
      <Button
        variant={
          className?.includes('danger')
            ? 'destructive'
            : className?.includes('link')
              ? 'link'
              : className?.includes('quiet') || className?.includes('ghost')
                ? 'ghost'
                : className?.includes('secondary')
                  ? 'outline'
                  : 'default'
        }
        className={className}
        type="submit"
        disabled={pending || held}
        aria-busy={submitting}
        aria-label={label}
        title={title}
        name={name}
        value={value}
        formNoValidate={formNoValidate}
      >
        {children}
      </Button>
      <span className="pending" role="status">
        {submitting ? (working ?? t('Working on it')) : ''}
      </span>
    </>
  );
}
