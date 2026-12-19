import type { KeyboardEvent } from 'react';

/** For a menu that is a native <details>: Escape closes it and puts the keyboard back on its button. */
export function closeOnEscape(event: KeyboardEvent<HTMLDetailsElement>) {
  if (event.key !== 'Escape' || !event.currentTarget.open) return;
  event.currentTarget.open = false;
  event.currentTarget.querySelector('summary')?.focus();
}
