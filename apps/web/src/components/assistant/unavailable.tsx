import type { AssistantUnavailable } from '@ensemus/application/personal-assistant';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { messageFor } from '@/lib/messages';
import type { Text } from '@/lib/text';

/** Why nobody can be asked yet, and for whoever can change that, where. */
export function AssistantNotReady({
  t,
  base,
  role,
  why,
}: {
  t: Text;
  base: string;
  role: string;
  why: AssistantUnavailable;
}) {
  if (why === 'MODEL_PROFILE_NOT_ACTIVE' || why === 'BUDGET_NOT_CONFIGURED')
    return <p className="notice warn">{t(messageFor(why))}</p>;
  return can(role, 'agent.publish') ? (
    <p className="muted">
      {t.parts('Nobody has an assistant yet. {link}', {
        link: <Link href={`${base}/settings/assistant`}>{t('Choose one for everyone')}</Link>,
      })}
    </p>
  ) : (
    <p className="muted">{t('Your company has not set up personal assistants yet.')}</p>
  );
}
