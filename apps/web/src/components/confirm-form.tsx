import { Label } from '@/components/ui/label';
import type { ReactNode } from 'react';
import { KeptTextarea } from './kept-field';
import { SubmitButton } from './submit-button';

/**
 * A step between pressing something that cannot be undone and it happening. It needs no JavaScript:
 * opening the panel and ticking the box are the review, and the action checks the box again.
 */
export function ConfirmForm({
  action,
  fields,
  summary,
  summaryLabel,
  consequence,
  confirmLabel,
  confirmFullLabel,
  reasonLabel,
  tone = 'danger',
  children,
}: {
  action: (form: FormData) => Promise<void>;
  fields: ReactNode;
  summary: string;
  summaryLabel?: string;
  consequence: string;
  confirmLabel: string;
  /** The same words and more, for a screen reader, when the button alone would not say which. */
  confirmFullLabel?: string;
  /** Asks why, when the reason should be on the record. */
  reasonLabel?: string;
  /** Red is for what takes something away. What only needs a second look is `plain`. */
  tone?: 'danger' | 'plain';
  children?: ReactNode;
}) {
  return (
    <details className={tone === 'danger' ? 'confirm' : undefined}>
      <summary aria-label={summaryLabel}>{summary}</summary>
      <form className="fields" action={action}>
        {fields}
        {children}
        {reasonLabel && (
          <Label>
            {reasonLabel}
            <KeptTextarea
              keep={`confirm-${confirmLabel}`}
              name="reason"
              required
              maxLength={2000}
            />
          </Label>
        )}
        <Label className="check">
          <input type="checkbox" name="confirm" value="yes" required />
          {consequence}
        </Label>
        <div>
          <SubmitButton
            className={tone === 'danger' ? 'danger' : undefined}
            label={confirmFullLabel}
          >
            {confirmLabel}
          </SubmitButton>
        </div>
      </form>
    </details>
  );
}
