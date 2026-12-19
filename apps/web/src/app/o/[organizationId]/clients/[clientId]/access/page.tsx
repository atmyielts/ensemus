import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { getClientSharing, listDirectory } from '@ensemus/application';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ClassificationBadge, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { orNotFound, requireTenant } from '@/server/tenant';
import { setClientReadersAction } from '@/server/work-actions';
import { getText, titled } from '@/server/language';

export const generateMetadata = titled('Client access');
export default async function ClientAccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; clientId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId, clientId } = await params;
  const { error } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const sharing = await orNotFound(getClientSharing(database, context, clientId));
  const directory = (await listDirectory(database, context)).filter(
    (person) => person.status === 'active' && person.membershipId !== context.membershipId,
  );
  const selected = new Set(sharing.readers.map((person) => person.membershipId));
  return (
    <>
      <BackLink href={`/o/${organizationId}/clients/${clientId}`}>{sharing.name}</BackLink>
      <PageHead title={t('Client access')} description={sharing.name} />
      <ErrorNotice code={error} t={t} />
      <Card asChild>
        <section className="card form-width" aria-labelledby="client-access-heading">
          <header className="section-heading">
            <div>
              <h2 id="client-access-heading">{t('People who can see this client')}</h2>
              <p className="row">
                <ClassificationBadge value={sharing.classification} t={t} />
                <span>
                  {sharing.classification === 'restricted'
                    ? t('Only you and the people you select can see this client and its projects.')
                    : sharing.classification === 'confidential'
                      ? t(
                          'You, organization owners and administrators can see this client. You can name additional people below.',
                        )
                      : t(
                          'Everyone in this workspace can see this client. Named access also remains if the client becomes more restricted.',
                        )}
                </span>
              </p>
            </div>
          </header>
          <form action={setClientReadersAction} className="stack">
            <input type="hidden" name="organizationId" value={organizationId} />
            <input type="hidden" name="clientId" value={clientId} />
            <input type="hidden" name="expectedVersion" value={sharing.version} />
            <fieldset className="group">
              <legend>{t('Named people')}</legend>
              {directory.length ? (
                <div className="choice-list">
                  {directory.map((person) => (
                    <Label key={person.membershipId} className="choice">
                      <input
                        type="checkbox"
                        name="readerMembershipId"
                        value={person.membershipId}
                        defaultChecked={selected.has(person.membershipId)}
                      />
                      <strong>{person.name}</strong>
                    </Label>
                  ))}
                </div>
              ) : (
                <Empty title={t('Nobody else here yet')}>
                  {t('Invite someone to the workspace before sharing this client.')}
                </Empty>
              )}
            </fieldset>
            <p className="muted">
              {t(
                "Only you can change this named access. Removing someone also removes their access to the client's projects, search results and facts. Access to source documents is managed separately.",
              )}
            </p>
            {sharing.readers.some((person) => person.status !== 'active') && (
              <p className="notice flush">
                {t('Inactive people have no access and are removed from this list when you save.')}
              </p>
            )}
            <div>
              <SubmitButton>{t('Save access')}</SubmitButton>
            </div>
          </form>
        </section>
      </Card>
    </>
  );
}
