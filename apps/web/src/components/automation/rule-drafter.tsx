'use client';

// Rules from plain words (ADR-053 D4): a sentence is read into a draft, shown back, and saved only when the
// person presses Save. Works without JavaScript: each step comes back as a page.
import { useActionState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { useText } from '@/components/words';
import { phrases } from '@/lib/text';
import {
  draftRuleAction,
  saveRuleAction,
  type RuleFormState,
} from '@/server/automation-rule-actions';

const REASONS: Readonly<Record<string, string>> = phrases({
  NO_TRIGGER:
    'Start with when it should happen, such as “If overdue 2 days” or “When an email arrives”.',
  NO_ACTION:
    'After a comma, say what to do: reassign to someone, alert, add a comment, move the due date, or create work.',
  UNKNOWN_PERSON:
    'One of the people named is not a member here, or the name matches more than one.',
  INVALID: 'That combination cannot work. Email and webhook rules can only create work and alert.',
});

export function RuleDrafter({ organizationId }: { organizationId: string }) {
  const t = useText('rule-draft');
  const [drafted, draft] = useActionState<RuleFormState, FormData>(
    draftRuleAction.bind(null, organizationId),
    {},
  );
  const [saved, save] = useActionState<RuleFormState, FormData>(
    saveRuleAction.bind(null, organizationId),
    {},
  );
  if (saved.hookToken)
    return (
      <div className="fields" role="status">
        <p>
          {t(
            'Saved. Send a POST to this address to set the rule off. It is shown only now: keep it secret, like a password.',
          )}
        </p>
        <p>
          <code>/api/rules/{saved.hookToken}</code>
        </p>
        <p className="muted">
          {t.parts('A JSON body may carry {title} and {from}; they fill the new work’s title.', {
            title: <code>title</code>,
            from: <code>from</code>,
          })}
        </p>
      </div>
    );
  if (saved.draft === '')
    return (
      <p className="notice good" role="status">
        {t('Saved. The rule starts with the next check, within a minute.')}
      </p>
    );
  return (
    <div className="fields">
      <form action={draft} className="fields">
        <ErrorNotice code={drafted.code} message={drafted.message} />
        <Label htmlFor="rule-words">{t('Say what should happen')}</Label>
        <input
          id="rule-words"
          name="words"
          maxLength={300}
          required
          placeholder={t('If overdue 2 days, reassign to Aziz and alert')}
        />
        {drafted.reason && (
          <p className="notice" role="status">
            {t(REASONS[drafted.reason] ?? REASONS.INVALID ?? '')}
          </p>
        )}
        <div>
          <SubmitButton className="secondary" working={t('Reading', undefined, 'working')}>
            {t('Draft the rule')}
          </SubmitButton>
        </div>
      </form>
      {drafted.draft && (
        <form action={save} className="form-section fields">
          <ErrorNotice code={saved.code} message={saved.message} />
          <input type="hidden" name="draft" value={drafted.draft} />
          <Label htmlFor="rule-name">{t('Name')}</Label>
          <input
            id="rule-name"
            name="name"
            maxLength={80}
            defaultValue={(JSON.parse(drafted.draft) as { name?: string }).name ?? ''}
          />
          <p className="muted">
            {t(
              'Check the draft below. It acts as you, on work you can change, and only on public or internal work unless you narrow it.',
            )}
          </p>
          <pre className="muted">{drafted.summary ?? drafted.draft}</pre>
          <div>
            <SubmitButton working={t('Saving')}>{t('Save rule')}</SubmitButton>
          </div>
        </form>
      )}
    </div>
  );
}
