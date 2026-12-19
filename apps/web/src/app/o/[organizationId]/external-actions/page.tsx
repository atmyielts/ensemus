import { Card } from '@/components/ui/card';
import {
  AppError,
  listExternalActions,
  listExternalActionsNeedingReview,
  type ExternalActionSummary,
} from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ReceiptStatusBadge } from '@/components/receipt-status';
import { ActionLink, Empty, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import type { Text } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('External actions');

function ActionRow({ base, action, t }: { base: string; action: ExternalActionSummary; t: Text }) {
  return (
    <li>
      <span>
        <Link href={`${base}/external-actions/${action.id}`}>
          {action.subject ?? t('An action outside Ensemus')}
        </Link>{' '}
        <small>
          {t.parts('For {work}, {date}', {
            work: <Link href={`${base}/work/${action.workUnitId}`}>{action.workTitle}</Link>,
            date: formatDateTime(action.updatedAt, t.language),
          })}
        </small>
      </span>
      <ReceiptStatusBadge status={action.status} statusReason={action.statusReason} t={t} />
    </li>
  );
}

export default async function ExternalActionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; after?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error, after } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const [needingReview, page] = await Promise.all([
    listExternalActionsNeedingReview(database, context),
    // A cursor only ever comes from the link below, so one that does not read is a bad address.
    listExternalActions(database, context, after ? { after } : {}).catch((failure: unknown) => {
      if (failure instanceof AppError && failure.code === 'INVALID_INPUT') notFound();
      throw failure;
    }),
  ]);
  const manages = can(context.role, 'connection.manage');

  return (
    <>
      <PageHead
        title={t('External actions')}
        description={t(
          'Emails and other things Ensemus was asked to send outside your organization, on work you can see, and what is known about how each one went.',
        )}
        actions={
          manages ? (
            <ActionLink href={`${base}/connections`} variant="secondary">
              {t('Connections')}
            </ActionLink>
          ) : undefined
        }
      />
      <ErrorNotice code={error} t={t} />
      <div className="stack">
        {needingReview.length > 0 && (
          <Card asChild>
            <section className="card" aria-labelledby="decision-heading">
              <h2 id="decision-heading">{t('Needs a decision')}</h2>
              <p className="notice unknown">
                {t(
                  'Nobody can say whether these were sent, and Ensemus will not try them again by itself. Open each one to see what to look for, then record what you found.',
                )}
              </p>
              <ul className="list">
                {needingReview.map((action) => (
                  <ActionRow key={action.id} base={base} action={action} t={t} />
                ))}
              </ul>
            </section>
          </Card>
        )}
        <Card asChild>
          <section className="card" aria-labelledby="everything-heading">
            <h2 id="everything-heading">{t('Everything you can see')}</h2>
            {page.items.length === 0 ? (
              <Empty
                action={
                  <ActionLink href={`${base}/work`} variant="secondary">
                    {t('Go to your work')}
                  </ActionLink>
                }
              >
                {after
                  ? t('Nothing further.')
                  : t(
                      'Nothing yet. When someone proposes an email on a piece of work, it appears here with how it went.',
                    )}
              </Empty>
            ) : (
              <ul className="list">
                {page.items.map((action) => (
                  <ActionRow key={action.id} base={base} action={action} t={t} />
                ))}
              </ul>
            )}
            {page.next && (
              <p className="gap-above link-line">
                <Link href={`${base}/external-actions?after=${encodeURIComponent(page.next)}`}>
                  {t('Show older ones')}
                </Link>
              </p>
            )}
          </section>
        </Card>
      </div>
    </>
  );
}
