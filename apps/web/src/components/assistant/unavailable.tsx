import { listDirectory } from '@ensemus/application';
import type { AssistantUnavailable } from '@ensemus/application/personal-assistant';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Text } from '@/lib/text';
import { requireTenant } from '@/server/tenant';

/**
 * Why nobody can be asked yet, and always who or what changes that (ADR-080): whoever can switch assistants on
 * gets the way there, and everybody else the names of the people who can.
 */
export async function AssistantNotReady({
  t,
  organizationId,
  why,
  children,
}: {
  t: Text;
  organizationId: string;
  why: AssistantUnavailable;
  /** What still works meanwhile, said first. */
  children?: ReactNode;
}) {
  const { context, database } = await requireTenant(organizationId);
  const reason =
    why === 'BUDGET_NOT_CONFIGURED'
      ? t('Assistants are paused: no spending limit is set for this month.')
      : why === 'MODEL_PROFILE_NOT_ACTIVE'
        ? t('Assistants are paused: no AI model is turned on.')
        : t('Your company’s assistant is not switched on yet.');
  let next: ReactNode;
  if (can(context.role, 'agent.publish'))
    next = (
      <Link href={`/o/${organizationId}/settings/assistant`}>{t('Switch it on step by step')}</Link>
    );
  else {
    const owners = (await listDirectory(database, context)).filter(
      (person) => person.status === 'active' && person.role === 'owner',
    );
    next = t('{names} can switch it on.', { names: t.list(owners.map(({ name }) => name)) });
  }
  return (
    <div className="notice">
      <p>
        {reason} {next}
      </p>
      {children}
    </div>
  );
}
