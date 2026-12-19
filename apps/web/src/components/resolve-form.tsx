import { Label } from '@/components/ui/label';
import { resolveExternalActionAction } from '@/server/external-action-actions';
import { ENGLISH, type Text } from '@/lib/text';
import { KeptTextarea } from './kept-field';
import { SubmitButton } from './submit-button';

/**
 * Says what happened to an action nobody can answer for. Works without JavaScript. It records what a
 * person found, and there is deliberately no way from here to send anything.
 */
export function ResolveForm({
  organizationId,
  externalActionId,
  version,
  t = ENGLISH,
}: {
  organizationId: string;
  externalActionId: string;
  version: number;
  t?: Text;
}) {
  return (
    <form className="fields" action={resolveExternalActionAction}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="id" value={externalActionId} />
      <input type="hidden" name="version" value={version} />
      <fieldset className="group">
        <legend>{t('What did you find?')}</legend>
        <Label className="check">
          <input type="radio" name="resolution" value="confirmed_sent" required />
          {t('It went: I found it')}
        </Label>
        <Label className="check">
          <input type="radio" name="resolution" value="confirmed_not_sent" required />
          {t('It did not go: it is not there')}
        </Label>
      </fieldset>
      <Label>
        {t('How do you know?')}
        <small>
          {t('Required. People who can read this work can read it. It cannot be changed.')}
        </small>
        <KeptTextarea
          keep={`resolve-${externalActionId}`}
          name="reason"
          required
          maxLength={2000}
        />
      </Label>
      <small>
        {t(
          'This records your word and sends nothing. If you say it did not go, sending it means asking again, and that needs a new approval.',
        )}
      </small>
      <div>
        <SubmitButton>{t('Record what I found')}</SubmitButton>
      </div>
    </form>
  );
}
