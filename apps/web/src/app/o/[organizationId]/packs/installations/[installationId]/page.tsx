import { Card } from '@/components/ui/card';
import { createPackService } from '@ensemus/application/packs';
import { canProduct } from '@ensemus/domain/product-policy';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfirmForm } from '@/components/confirm-form';
import { CapabilityRequest } from '@/components/packs/capability-request';
import {
  itemHref,
  ITEM_KIND_WORDS,
  LEFT_OUT_WORDS,
  PackStatusBadge,
} from '@/components/packs/words';
import { BackLink, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { activatePackAction, rollbackPackAction } from '@/server/pack-actions';
import { webProductPorts } from '@/server/product-ports';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Review a pack');

export default async function PackInstallationPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; installationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId, installationId } = await params;
  const { error } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  if (!canProduct(context.role, 'pack.manage')) notFound();
  const base = `/o/${organizationId}`;
  const service = createPackService({ toolCatalog: webProductPorts().toolCatalog });
  const review = await orNotFound(service.getPackReview(database, context, installationId));
  const { installation } = review;
  const reviewing = installation.status === 'reviewing';
  const undecided = review.requests.filter((request) => request.decision === 'pending').length;
  const hidden = (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="installationId" value={installation.id} />
      <input type="hidden" name="expectedVersion" value={installation.version} />
    </>
  );

  return (
    <>
      <BackLink href={`${base}/packs`}>{t('Packs')}</BackLink>
      <PageHead
        title={`${review.name} ${installation.packVersion}`}
        description={review.description}
        actions={<PackStatusBadge status={installation.status} t={t} />}
      />
      <ErrorNotice code={error} t={t} />
      <p className="notice">
        {t(
          'Accepting something records your decision; it gives nobody new permissions or a new role. Nothing runs because of it: each assistant and workflow starts as a draft and has to be rehearsed and reviewed like any other.',
        )}
      </p>
      {review.toolCatalog === 'unavailable' && (
        <p className="notice warn">
          {t(
            'The list of tools cannot be read here yet. You can still decide, and anything that needs a tool is left out for now.',
          )}
        </p>
      )}
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="requests-heading">
            <h2 id="requests-heading">{t('What this pack asks for')}</h2>
            {review.requests.length === 0 ? (
              <Empty title={t('Nothing to decide')}>
                {t('This version asks for nothing, so you can go straight to installing it.')}
              </Empty>
            ) : (
              <ul className="list">
                {review.requests.map((request) => (
                  <CapabilityRequest
                    t={t}
                    key={request.key}
                    organizationId={organizationId}
                    installationId={installation.id}
                    request={request}
                    canDecide={reviewing}
                  />
                ))}
              </ul>
            )}
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="makes-heading">
            <h2 id="makes-heading">{reviewing ? t('What it would make') : t('What it made')}</h2>
            {review.willMake.length === 0 ? (
              <Empty title={reviewing ? t('Nothing yet') : t('Nothing was made')}>
                {reviewing
                  ? t(
                      'With the decisions so far, it would make nothing. Accept what it asks for to see what it would make.',
                    )
                  : t('This version made nothing.')}
              </Empty>
            ) : (
              <ul className="list">
                {review.willMake.map((item) => {
                  const made = installation.items.find(
                    (row) => row.kind === item.kind && row.key === item.key,
                  );
                  const href = made ? itemHref(base, made) : null;
                  return (
                    <li key={`${item.kind}-${item.key}`}>
                      <span>{href ? <Link href={href}>{item.name}</Link> : item.name}</span>
                      <small>{t(ITEM_KIND_WORDS[item.kind] ?? 'Item')}</small>
                    </li>
                  );
                })}
              </ul>
            )}
            {review.leftOut.length > 0 && (
              <>
                <h3>{t('Left out')}</h3>
                <ul className="list">
                  {review.leftOut.map((item) => (
                    <li key={item.name}>
                      <span>{item.name}</span>
                      <small>
                        {t(LEFT_OUT_WORDS[item.reason] ?? 'It cannot be made here.')}
                        {item.subject ? ` (${item.subject})` : ''}
                      </small>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </Card>

        {reviewing && (
          <Card asChild>
            <section className="card" aria-labelledby="activate-heading">
              <h2 id="activate-heading">{t('Install it')}</h2>
              {review.canActivate ? (
                <ConfirmForm
                  action={activatePackAction}
                  fields={hidden}
                  summary={t('Install this version')}
                  consequence={t(
                    'Create the listed record types and inactive drafts. I understand assistants and workflows need their own rehearsal, review and publication before running.',
                  )}
                  confirmLabel={t('Install')}
                  confirmFullLabel={t('Install {name} {version}', {
                    name: review.name,
                    version: installation.packVersion,
                  })}
                />
              ) : (
                <p className="muted">
                  {t.count(
                    undecided,
                    'Decide the one thing still open above, then you can install it.',
                    'Decide the {count} things still open above, then you can install it.',
                  )}
                </p>
              )}
            </section>
          </Card>
        )}

        {review.canRollback && (
          <Card asChild>
            <section className="card" aria-labelledby="rollback-heading">
              <h2 id="rollback-heading">{t('Go back to the earlier version')}</h2>
              <p className="muted">
                {t(
                  'Drafts only this version made are archived, unless they have been published. Record types stay, with every record in them.',
                )}
              </p>
              <ConfirmForm
                action={rollbackPackAction}
                fields={hidden}
                summary={t('Roll back this version')}
                consequence={t(
                  'Archive the unpublished drafts this version made, and make the earlier version active again.',
                )}
                confirmLabel={t('Roll back')}
                confirmFullLabel={t('Roll back {name} {version}', {
                  name: review.name,
                  version: installation.packVersion,
                })}
              />
            </section>
          </Card>
        )}

        {review.rollback && (
          <Card asChild>
            <section className="card" aria-labelledby="after-rollback-heading">
              <h2 id="after-rollback-heading">{t('After the rollback')}</h2>
              {review.rollback.published.length > 0 ? (
                <>
                  <h3>{t('Published, and yours to decide on')}</h3>
                  <p className="muted">
                    {t('These went through their own review, so a rollback left them as they are.')}
                  </p>
                  <ul className="list">
                    {review.rollback.published.map((item) => {
                      const href = itemHref(base, item);
                      return (
                        <li key={item.id}>
                          <span>{href ? <Link href={href}>{item.name}</Link> : item.name}</span>
                          <small>{t(ITEM_KIND_WORDS[item.kind] ?? 'Item')}</small>
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : (
                <p className="muted">{t('Nothing this version made had been published.')}</p>
              )}
              {review.rollback.keptTypes.length > 0 && (
                <>
                  <h3>{t('Kept, with their records')}</h3>
                  <ul className="list">
                    {review.rollback.keptTypes.map((item) => (
                      <li key={item.id}>
                        <Link href={`${base}/objects`}>{item.name}</Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {review.rollback.archived.length > 0 && (
                <>
                  <h3>{t('Archived')}</h3>
                  <ul className="list">
                    {review.rollback.archived.map((item) => (
                      <li key={item.id}>
                        <span>{item.name}</span>
                        <small>{t(ITEM_KIND_WORDS[item.kind] ?? 'Item')}</small>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          </Card>
        )}
      </div>
    </>
  );
}
