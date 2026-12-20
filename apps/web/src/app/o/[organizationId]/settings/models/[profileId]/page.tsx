import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  getModelProfile,
  latestRateCardFor,
  listModelProfiles,
  needsReviewInterlock,
} from '@ensemus/application/ai-model-profiles';
import { loadModelEgressSettings } from '@ensemus/config';
import { hasModelRoute, loadModelRoutes } from '@ensemus/config/model-routes';
import { listModelQualifications } from '@ensemus/application/knowledge/model-jobs';
import type { ProviderKind } from '@ensemus/domain/ai';
import { can } from '@ensemus/domain/policy';
import { notFound } from 'next/navigation';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDate, PageHead } from '@/components/ui';
import { phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';
import {
  addRateCardAction,
  attachKeyAction,
  disableProfileAction,
  requestProbeAction,
  updateProfileAction,
} from '../actions';
import { PROVIDER_LABEL, RETENTION_LABEL, STATUS_LOOK, usdText } from '../model-form';
import { ProfileFields } from '../profile-fields';
import { QualificationPanel } from '../qualification-panel';
import { whatIsMissing } from '../readiness';

export const generateMetadata = titled('Model');

/** What happens next, in words, for each status. A person should never have to guess why it is idle. */
const NEXT_STEP: Record<string, string> = phrases({
  draft: 'Test this model to start using it.',
  probing:
    'A test is waiting for its result. Refresh to check its progress. A test that may have been paid for is never repeated automatically.',
  probe_failed:
    'The last test failed, so nothing is being sent to this model. Check the address and the key, then test it again.',
  active: 'This model passed its test, and assistants can use it.',
  disabled: 'This model is turned off. Test it again to bring it back.',
});

export default async function ModelProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; profileId: string }>;
  searchParams: Promise<{ error?: string; qualification_after?: string }>;
}) {
  const t = await getText();
  const { organizationId, profileId } = await params;
  const { error, qualification_after: after } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const canManage = can(context.role, 'model.manage');
  const canActivate = can(context.role, 'model.activate');
  if (!canManage && !canActivate) notFound();
  const profile = await orNotFound(getModelProfile(database, context, profileId));
  const [rateCard, all] = await Promise.all([
    latestRateCardFor(database, context, profile.id),
    listModelProfiles(database, context),
  ]);
  const qualifications =
    canActivate && can(context.role, 'budget.manage')
      ? await listModelQualifications(database, context, { profileId, ...(after ? { after } : {}) })
      : null;

  const kind = profile.provider_kind as ProviderKind;
  // Only whether it is set reaches the page. The operator's reference stays on the server.
  const { credentialsReviewed, privateEndpoints } = loadModelEgressSettings();
  const keysAllowed = !needsReviewInterlock(kind) || Boolean(credentialsReviewed);
  const needsKey = kind !== 'local_openai_compatible';
  const missing = whatIsMissing(
    profile,
    {
      keysAllowed,
      // A model at an address this site listed as its own is reached directly, and needs no route.
      hasRoute:
        privateEndpoints.includes(new URL(profile.endpoint_url).origin) ||
        hasModelRoute(loadModelRoutes(), profile.endpoint_url),
      hasPrice: rateCard !== null,
    },
    t,
  );
  const look = STATUS_LOOK[profile.status] ?? { label: profile.status, tone: '' };
  const identity = (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="profileId" value={profile.id} />
      <input type="hidden" name="version" value={profile.version} />
    </>
  );

  return (
    <>
      <BackLink href={`/o/${organizationId}/settings/models`}>{t('All models')}</BackLink>
      <PageHead
        title={profile.alias}
        description={t(PROVIDER_LABEL[profile.provider_kind] ?? profile.provider_kind)}
      />
      <ErrorNotice code={error} t={t} />
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="state-heading">
            <h2 id="state-heading">{t('Where it stands', undefined, 'model')}</h2>
            <dl className="facts">
              <div>
                <dt>{t('Status')}</dt>
                <dd>
                  <span className={`badge ${look.tone}`}>{t(look.label)}</span>
                </dd>
              </div>
              <div>
                <dt>{t('Model')}</dt>
                <dd>{profile.model_id}</dd>
              </div>
              <div>
                <dt>{t('Address')}</dt>
                <dd>{profile.endpoint_url}</dd>
              </div>
              <div>
                <dt>{t('Terms')}</dt>
                <dd>{t(RETENTION_LABEL[profile.retention_basis] ?? profile.retention_basis)}</dd>
              </div>
              {profile.qualified_at && (
                <div>
                  <dt>{t('Passed its test')}</dt>
                  <dd>{formatDate(new Date(profile.qualified_at), t.language)}</dd>
                </div>
              )}
            </dl>
            <p className="muted gap-above">{t(NEXT_STEP[profile.status] ?? '')}</p>
            {missing.length > 0 && (
              <div className="notice gap-above">
                <p>{t('An assistant cannot use this model until these are sorted out:')}</p>
                <ul>
                  {missing.map((part) => (
                    <li key={part.text}>{part.text}</li>
                  ))}
                </ul>
              </div>
            )}
            {canActivate && (
              <form className="inline-form gap-above" action={requestProbeAction}>
                {identity}
                <SubmitButton
                  className="quiet"
                  label={t(
                    profile.status === 'probing'
                      ? 'Ask for the test again: {model}'
                      : 'Test this model: {model}',
                    { model: profile.alias },
                  )}
                >
                  {t(profile.status === 'probing' ? 'Ask for the test again' : 'Test this model')}
                </SubmitButton>
              </form>
            )}
          </section>
        </Card>

        {qualifications && (
          <QualificationPanel
            t={t}
            organizationId={organizationId}
            profile={profile}
            evidence={qualifications.items}
            nextCursor={qualifications.nextCursor}
          />
        )}

        <Card asChild>
          <section className="card" aria-labelledby="key-heading">
            <h2 id="key-heading">{t('Key')}</h2>
            <p className="muted">
              {profile.has_credential
                ? t(
                    'A key is on file. Nobody can see it again, here or anywhere. To change it, enter a new one.',
                  )
                : needsKey
                  ? t('No key is on file, so this model cannot be tested yet.')
                  : t('No key is on file. A model on your own network may not need one.')}
            </p>
            {canManage &&
              (keysAllowed ? (
                <form className="fields gap-above" action={attachKeyAction}>
                  {identity}
                  <input type="hidden" name="providerKind" value={kind} />
                  <Label>
                    {profile.has_credential ? t('New key') : t('Key')}
                    <Input
                      type="password"
                      name="key"
                      required
                      maxLength={8192}
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <small>
                      {t(
                        'It is sealed as soon as you save it, and it is good only for this model at this address. Saving it means the model has to pass its test again.',
                      )}
                    </small>
                  </Label>
                  <div>
                    <SubmitButton>{t('Save key')}</SubmitButton>
                  </div>
                </form>
              ) : (
                <p className="notice warn gap-above" role="status">
                  {t(
                    'You cannot save a key for this model yet. The person who set up Ensemus for your company decides when keys for models outside it may be kept here, and turns that on. Nothing on this page can. Once they have, come back and add the key.',
                  )}
                </p>
              ))}
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="cost-heading">
            <h2 id="cost-heading">{t('What it costs')}</h2>
            <p className="muted">
              {rateCard
                ? t(
                    'Your estimate, version {version}: ${input} for each million input tokens and ${output} for each million output tokens.',
                    {
                      version: rateCard.version,
                      input: usdText(rateCard.inputMicrosPerMtok, t.language),
                      output: usdText(rateCard.outputMicrosPerMtok, t.language),
                    },
                  )
                : t(
                    'No estimate yet. Assistants cannot use this model until it has one, because what they spend could not be measured.',
                  )}
            </p>
            {canManage && (
              <form className="inline-form gap-above" action={addRateCardAction}>
                {identity}
                <Label>
                  {t('Dollars per million input tokens')}
                  <Input name="inputUsd" required inputMode="decimal" maxLength={16} />
                </Label>
                <Label>
                  {t('Dollars per million output tokens')}
                  <Input name="outputUsd" required inputMode="decimal" maxLength={16} />
                </Label>
                <SubmitButton
                  className="quiet"
                  label={t('Save estimate for {model}', { model: profile.alias })}
                >
                  {t('Save estimate')}
                </SubmitButton>
              </form>
            )}
          </section>
        </Card>

        {canManage && (
          <Card asChild>
            <section className="card" aria-labelledby="edit-heading">
              <h2 id="edit-heading">{t('Details', undefined, 'model')}</h2>
              <form className="fields gap-above" action={updateProfileAction} key={profile.version}>
                {identity}
                <ProfileFields
                  t={t}
                  profile={profile}
                  others={all
                    .filter((other) => other.id !== profile.id)
                    .map(({ id, alias }) => ({ id, alias }))}
                  text={(field) => <Input autoComplete="off" {...field} />}
                />
                <div>
                  <SubmitButton label={t('Save details of {model}', { model: profile.alias })}>
                    {t('Save details')}
                  </SubmitButton>
                </div>
              </form>
            </section>
          </Card>
        )}

        {canManage && profile.status !== 'disabled' && (
          <Card asChild>
            <section className="card" aria-labelledby="off-heading">
              <h2 id="off-heading">{t('Turn it off')}</h2>
              <p className="muted gap-above-small">
                {t(
                  'Assistants stop using it at their next step. You can test it and turn it on again later.',
                )}
              </p>
              <div className="gap-above">
                <ConfirmForm
                  action={disableProfileAction}
                  fields={identity}
                  summary={t('Turn off')}
                  summaryLabel={t('Turn off {model}', { model: profile.alias })}
                  consequence={t(
                    'Turn off {model} now. Assistants using it stop at their next step, and nothing else is sent to it.',
                    { model: profile.alias },
                  )}
                  confirmLabel={t('Turn off')}
                  confirmFullLabel={t('Turn off {model}', { model: profile.alias })}
                />
              </div>
            </section>
          </Card>
        )}
      </div>
    </>
  );
}
