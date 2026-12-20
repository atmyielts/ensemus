import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { getOnboarding } from '@ensemus/application/onboarding';
import { canProduct } from '@ensemus/domain/product-policy';
import { BUNDLED_WORKFLOWS } from '@ensemus/packs/bundled';
import Link from 'next/link';
import { ActionLink, Empty, PageHead } from '@/components/ui';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { ExperienceActionForm } from '@/components/experience/action-form';
import { SETUP_COPY, setupStateLabel } from '@/lib/onboarding-copy';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { webProductPorts } from '@/server/product-ports';
import { getRuntime } from '@/server/runtime';
import { decideSetupAction, firstSimulationAction } from '@/server/experience-actions';
export const generateMetadata = titled('Company setup');
export default async function CompanySetupPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireTenant(organizationId),
    base = `/o/${organizationId}`;
  if (!canProduct(context.role, 'onboarding.manage'))
    return (
      <>
        <PageHead title={t('Company setup')} />
        <Empty
          title={t('Setup is for owners and administrators')}
          action={
            <ActionLink variant="secondary" href={`${base}/compose`}>
              {t('Describe an outcome')}
            </ActionLink>
          }
        >
          {t(
            'An organization owner or administrator manages company setup. You can still create and do your own Work.',
          )}
        </Empty>
      </>
    );
  const view = await getOnboarding(database, context, webProductPorts()),
    first = BUNDLED_WORKFLOWS[0],
    mode = getRuntime().config.mode;
  return (
    <OneActionAtATime>
      <PageHead
        title={t('Set up your company')}
        description={t(
          'A few steps to get your company ready. Steps marked optional can wait: everything else works without them.',
        )}
      />
      <Card asChild>
        <section className="card stack" aria-labelledby="setup-responsibilities">
          <h2 id="setup-responsibilities">{t('Data and model responsibilities')}</h2>
          <p>
            {mode === 'sovereign'
              ? t('Your company uses Ensemus on its own servers.')
              : mode === 'byom'
                ? t('Your company uses Ensemus with its own AI model.')
                : t('Your company uses Ensemus Cloud.')}{' '}
            {t(
              'Your company decides who can see its information, how sensitive each piece is, and which AI models it may be sent to. Before adding sensitive information, review who each source is shared with, how long records are kept, and what each AI model’s company does with data.',
            )}
          </p>
          <p>
            {t(
              'Adding a model or a knowledge source does not make it ready to use, or prove that it connects. Check its status on its own page. Work needs no AI model, and actions outside Ensemus need their own approval.',
            )}
          </p>
        </section>
      </Card>
      <p role="status" className="notice gap-above-large">
        {view.finished
          ? view.completionRecorded
            ? t('Core setup was confirmed. The required records are currently present.')
            : t('The required records are present. Confirm core setup below.')
          : view.completionRecorded
            ? t('Core setup was confirmed earlier. Some required records need attention now.')
            : t('Complete the required steps below. The optional ones can wait.')}
      </p>
      <div className="stack">
        {view.steps.map((step) => {
          const copy = SETUP_COPY[step.key];
          return (
            <Card asChild>
              <section className="card stack" key={step.key} aria-labelledby={`setup-${step.key}`}>
                <div className="spread">
                  <h2 id={`setup-${step.key}`}>{t(copy.title)}</h2>
                  <span
                    className={`badge ${step.state === 'done' ? 'done' : step.state === 'to_do' ? 'attention' : ''}`}
                  >
                    {t(setupStateLabel(step.state))}
                  </span>
                </div>
                <p className="muted">
                  {t((step.state === 'unavailable' && copy.unavailable) || copy.description)}
                </p>
                <p className="link-line">
                  <Link href={base + copy.path}>{t(copy.link)}</Link>
                </p>
                {step.key === 'responsibility_statement' && step.state !== 'done' && (
                  <ExperienceActionForm
                    action={decideSetupAction}
                    hidden={{ organizationId, step: step.key, decision: 'acknowledged' }}
                    label={t('Acknowledge responsibilities')}
                  >
                    <Label className="check">
                      <input type="checkbox" name="confirmed" value="yes" required />
                      {t('I have read the data and model responsibilities above.')}
                    </Label>
                  </ExperienceActionForm>
                )}
                {copy.skip &&
                  step.state !== 'done' &&
                  step.state !== 'skipped' &&
                  !(step.state === 'unavailable' && copy.unavailable) && (
                    <ExperienceActionForm
                      action={decideSetupAction}
                      hidden={{ organizationId, step: step.key, decision: 'skipped' }}
                      label={t(copy.skip)}
                    />
                  )}
                {step.key === 'first_simulation' && first && (
                  <>
                    <ExperienceActionForm
                      action={firstSimulationAction}
                      hidden={{ organizationId, processKey: first.key }}
                      label={
                        view.latestSimulation ? t('Rehearse again') : t('Run the first rehearsal')
                      }
                    />
                    {view.latestSimulation && (
                      <p>
                        {t('Latest current rehearsal: {status}.', {
                          status: view.latestSimulation.usable
                            ? t('Passed the fixed scenario')
                            : view.latestSimulation.status === 'queued'
                              ? t('Waiting for the worker', undefined, 'rehearsal')
                              : view.latestSimulation.status === 'running'
                                ? t('In progress', undefined, 'rehearsal')
                                : t('Needs attention', undefined, 'rehearsal'),
                        })}{' '}
                        <Link href={`${base}/studio/simulations/${view.latestSimulation.id}`}>
                          {t('Read the rehearsal report')}
                        </Link>
                      </p>
                    )}
                    <p className="muted">
                      {t(
                        'A passed rehearsal verifies the fixed scenario only. No real email, model or external provider was used.',
                      )}
                    </p>
                    {view.latestSimulation && !view.latestSimulation.usable && (
                      <p className="link-line">
                        <Link href={`${base}/get-started`}>{t('Refresh the current status')}</Link>
                      </p>
                    )}
                  </>
                )}
              </section>
            </Card>
          );
        })}
      </div>
      {view.finished && !view.completionRecorded && (
        <Card asChild>
          <section className="card stack gap-above-large" aria-labelledby="confirm-setup">
            <h2 id="confirm-setup">{t('Confirm core setup')}</h2>
            <p>
              {t(
                'This records one historical confirmation. It does not activate a model, start execution or certify an external provider.',
              )}
            </p>
            <ExperienceActionForm
              action={decideSetupAction}
              hidden={{
                organizationId,
                step: 'responsibility_statement',
                decision: 'acknowledged',
              }}
              label={t('Confirm core setup')}
            >
              <Label className="check">
                <input type="checkbox" name="confirmed" value="yes" required />
                {t('I reviewed the current records and responsibility statement.')}
              </Label>
            </ExperienceActionForm>
          </section>
        </Card>
      )}
      <p className="gap-above-large">
        <ActionLink href={`${base}/work`}>{t('Go to your work')}</ActionLink>
      </p>
      {(context.role === 'owner' || context.role === 'admin') && (
        <p className="gap-above">
          <Link href={`${base}/get-started/examples`}>
            {t('Add an example company to see how it looks')}
          </Link>
        </p>
      )}
    </OneActionAtATime>
  );
}
