import { randomUUID } from 'node:crypto';
import { ClientWords } from '@/components/client-words';
import { SubmitButton } from '@/components/submit-button';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import type { Text } from '@/lib/text';
import {
  askAssistantAction,
  replyAssistantAction,
  saveRequestAsWorkAction,
} from '@/server/my-assistant-actions';
import { AskField } from './ask-field';

/** Said under every box, because it is true of every box (ADR-079 D5). */
const WhoReads = ({ t }: { t: Text }) => (
  <small className="text-muted-foreground">
    {t('Owners and admins can read this conversation.')}
  </small>
);

/**
 * One box: say what you need. The work, the run and the conversation are made from it. While nobody can answer,
 * the same box keeps the request as ordinary work, so what somebody typed is never turned away (ADR-080).
 */
export function AskForm({
  t,
  organizationId,
  from,
  voice,
  answers = true,
  about,
}: {
  t: Text;
  organizationId: string;
  from: 'home' | 'assistant';
  voice: boolean;
  /** Whether an assistant can take it now. */
  answers?: boolean;
  /** Words to start from, such as the work somebody wants help with. */
  about?: { message: string; isPrivate: boolean } | undefined;
}) {
  return (
    <form className="fields" action={answers ? askAssistantAction : saveRequestAsWorkAction}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="from" value={from} />
      <input type="hidden" name="requestKey" value={randomUUID()} />
      <ClientWords t={t} areas={['ask']}>
        <AskField
          label={t('What do you need?')}
          placeholder={t('For example: reply to the customer about their order')}
          voice={voice}
          start={about?.message}
        />
      </ClientWords>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Label>
          {t('Who can see it')}
          <NativeSelect name="audience" defaultValue={about?.isPrivate ? 'private' : 'company'}>
            <option value="company">{t('Everyone in the company')}</option>
            <option value="private">{t('Only me, owners and admins')}</option>
          </NativeSelect>
        </Label>
        <SubmitButton working={answers ? t('Sending') : t('Saving')}>
          {answers ? t('Send') : t('Save as a task')}
        </SubmitButton>
      </div>
      {answers && <WhoReads t={t} />}
    </form>
  );
}

/** The next thing to say in a conversation that is already going. */
export function ReplyForm({
  t,
  organizationId,
  workUnitId,
  voice,
}: {
  t: Text;
  organizationId: string;
  workUnitId: string;
  voice: boolean;
}) {
  return (
    <form className="fields" action={replyAssistantAction}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="workUnitId" value={workUnitId} />
      <ClientWords t={t} areas={['ask']}>
        <AskField label={t('Your next message')} voice={voice} />
      </ClientWords>
      <div>
        <SubmitButton working={t('Sending')}>{t('Send')}</SubmitButton>
      </div>
      <WhoReads t={t} />
    </form>
  );
}
