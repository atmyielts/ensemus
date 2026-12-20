import { listDecided, listWaitingOnMe } from '@ensemus/application/decisions';
import Link from 'next/link';
import { ActionLink, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { RefreshOnNews } from '@/components/live-workspace';
import { requireTenant } from '@/server/tenant';
import { DecidedRows, WaitingRows } from './decision-rows';
import { getText, titled } from '@/server/language';

export const generateMetadata = titled('Approvals');

/** Everything waiting on this person, whatever kind it is. Each one is decided on the page it links to. */
export default async function ApprovalsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; view?: string | string[] }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error, view } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const showsDecided = view === 'decided';
  // Read either way, because the tab shows the count.
  const [waiting, decided] = await Promise.all([
    listWaitingOnMe(database, context),
    showsDecided ? listDecided(database, context) : null,
  ]);

  return (
    <>
      <PageHead
        title={t('Approvals')}
        description={t(
          'Every decision your team, assistants and workflows need from you, in one place. The ones with a deadline come first.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      <RefreshOnNews />
      <nav className="workbench-tabs" aria-label={t('Approvals')}>
        <Link
          className="workbench-tab"
          href={`${base}/approvals`}
          aria-current={showsDecided ? undefined : 'page'}
        >
          {t('Waiting for you')} <span className="workbench-count">{waiting.items.length}</span>
        </Link>
        <Link
          className="workbench-tab"
          href={`${base}/approvals?view=decided`}
          aria-current={showsDecided ? 'page' : undefined}
        >
          {t('Decided')}
        </Link>
      </nav>
      {decided ? (
        <>
          <p className="muted gap-above">
            {t('What you decided and what you asked for, with who settled it, when and why.')}
          </p>
          {decided.items.length === 0 ? (
            <Empty
              title={t('Nothing decided yet')}
              action={
                <ActionLink href={`${base}/approvals`} variant="secondary">
                  {t('See what is waiting')}
                </ActionLink>
              }
            >
              {t(
                'Once you decide something, or someone decides something you asked for, it is kept here.',
              )}
            </Empty>
          ) : (
            <DecidedRows t={t} base={base} items={decided.items} me={context.membershipId} />
          )}
          {decided.isCut && (
            <p className="muted gap-above">
              {t(
                'These are the most recent. Older decisions are kept on the work, draft or record they were about.',
              )}
            </p>
          )}
        </>
      ) : waiting.items.length === 0 ? (
        <Empty
          title={t('Nothing to decide right now')}
          action={
            <ActionLink href={`${base}/work`} variant="secondary">
              {t('Go to your work')}
            </ActionLink>
          }
        >
          {t(
            'No approvals are waiting for you. When someone asks you to review their work, or an assistant asks before it sends or changes something, it appears here with exactly what would change.',
          )}
        </Empty>
      ) : (
        <>
          <WaitingRows t={t} base={base} items={waiting.items} />
          {waiting.isCut && (
            <p className="muted gap-above" role="status">
              {t(
                'There are more than can be shown at once. Each one you decide brings the next one up.',
              )}
            </p>
          )}
        </>
      )}
    </>
  );
}
