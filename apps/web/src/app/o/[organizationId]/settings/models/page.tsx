import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { listModelProfiles } from '@ensemus/application/ai-model-profiles';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { KeptInput } from '@/components/kept-field';
import { SubmitButton } from '@/components/submit-button';
import { ActionLink, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { createProfileAction } from './actions';
import { PROVIDER_LABEL, STATUS_LOOK } from './model-form';
import { ProfileFields } from './profile-fields';

export const generateMetadata = titled('Models');

export default async function ModelsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const canManage = can(context.role, 'model.manage');
  // A member has no reason to know which addresses hold the company's keys, so this page is not there.
  if (!canManage && !can(context.role, 'model.activate')) notFound();
  const profiles = await listModelProfiles(database, context);

  return (
    <>
      <PageHead
        title={t('Models')}
        description={t(
          'The AI models your company has approved. An assistant can only use a model that is active here.',
        )}
        actions={
          can(context.role, 'model.activate') && can(context.role, 'budget.manage') ? (
            <ActionLink variant="secondary" href={`/o/${organizationId}/settings/models/workloads`}>
              {t('Knowledge workload approvals')}
            </ActionLink>
          ) : undefined
        }
      />
      <ErrorNotice code={error} t={t} />
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="models-heading">
            <h2 id="models-heading">{t('Approved models')}</h2>
            {profiles.length === 0 ? (
              <Empty title={t('No models yet')}>
                {canManage
                  ? t(
                      'Add the first one below. Assistants can use it once it has passed a test and been turned on.',
                    )
                  : t(
                      'An administrator adds models here. Assistants can use one once it is turned on.',
                    )}
              </Empty>
            ) : (
              <ul className="list">
                {profiles.map((profile) => {
                  const look = STATUS_LOOK[profile.status] ?? { label: profile.status, tone: '' };
                  return (
                    <li key={profile.id}>
                      <span>
                        <Link href={`/o/${organizationId}/settings/models/${profile.id}`}>
                          {profile.alias}
                        </Link>{' '}
                        <small>
                          {t(PROVIDER_LABEL[profile.provider_kind] ?? profile.provider_kind)},{' '}
                          {profile.has_credential ? t('key on file') : t('no key on file')}
                        </small>
                      </span>
                      <span className={`badge ${look.tone}`}>{t(look.label)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </Card>

        {canManage && (
          <Card asChild>
            <section className="card" aria-labelledby="add-model-heading">
              <h2 id="add-model-heading">{t('Add a model')}</h2>
              <p className="muted">
                {t(
                  'A new model cannot be used until it has passed a test. You add its key on the next page.',
                )}
              </p>
              <form className="fields gap-above" action={createProfileAction}>
                <input type="hidden" name="organizationId" value={organizationId} />
                <Label>
                  {t('Who provides it')}
                  <NativeSelect name="providerKind" required defaultValue="">
                    <option value="" disabled>
                      {t('Choose a provider', undefined, 'model')}
                    </option>
                    {Object.entries(PROVIDER_LABEL).map(([value, label]) => (
                      <option key={value} value={value}>
                        {t(label)}
                      </option>
                    ))}
                  </NativeSelect>
                </Label>
                <ProfileFields
                  t={t}
                  profile={null}
                  others={profiles.map(({ id, alias }) => ({ id, alias }))}
                  text={({ name, defaultValue, ...rest }) => (
                    <KeptInput keep={`model-${name}`} name={name} autoComplete="off" {...rest} />
                  )}
                />
                <div>
                  <SubmitButton>{t('Add model')}</SubmitButton>
                </div>
              </form>
            </section>
          </Card>
        )}
      </div>
    </>
  );
}
