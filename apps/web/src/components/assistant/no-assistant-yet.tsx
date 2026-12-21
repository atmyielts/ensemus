import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { messageFor } from '@/lib/messages';
import type { Text } from '@/lib/text';

/**
 * Why no assistant can be started, with the way on (ADR-080): the page that puts it right for whoever may, and
 * whom to ask for everybody else.
 */
export function NoAssistantYet({
  t,
  base,
  role,
  readiness,
}: {
  t: Text;
  base: string;
  role: string;
  /** What holds up the assistants there are. Without it, there are none yet. */
  readiness?: string | null;
}) {
  return (
    <p className="notice warn">
      {readiness ? t(messageFor(readiness)) : t('There is no assistant to start yet.')}{' '}
      {can(role, 'agent.publish') ? (
        <Link href={`${base}/settings/assistant`}>{t('Switch assistants on')}</Link>
      ) : (
        t('Ask an owner or admin to switch them on.')
      )}
    </p>
  );
}
