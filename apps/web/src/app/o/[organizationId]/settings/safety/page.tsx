import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { listHaltableAgentVersions, listKillSwitches } from '@ensemus/application/ai-halt';
import { can } from '@ensemus/domain/policy';
import { ConfirmForm } from '@/components/confirm-form';
import { Empty, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import type { Text } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { engageKillSwitchAction, releaseKillSwitchAction } from './actions';
import { HALT_REASONS, reasonLabel, scopeLabel } from './safety-view';

export const generateMetadata = titled('Safety');

function ReasonField({ t }: { t: Text }) {
  return (
    <Label>
      {t('Why')}
      <NativeSelect name="reasonCode" required defaultValue="">
        <option value="" disabled>
          {t('Choose a reason')}
        </option>
        {HALT_REASONS.map(({ code, label }) => (
          <option key={code} value={code}>
            {t(label)}
          </option>
        ))}
      </NativeSelect>
    </Label>
  );
}

export default async function SafetyPage({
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
  const head = (
    <PageHead
      title={t('Safety')}
      description={t(
        'An emergency stop for your AI agents (the assistants built in Automation Studio). People’s own work carries on, and only agents stop.',
      )}
    />
  );

  if (!can(context.role, 'ai.halt')) {
    return (
      <>
        {head}
        <ErrorNotice code={error} t={t} />
        <Empty title={t('For owners and administrators')}>
          {t('Only owners and administrators can see and change emergency stops.')}
        </Empty>
      </>
    );
  }

  const [switches, versions] = await Promise.all([
    listKillSwitches(database, context),
    listHaltableAgentVersions(database, context),
  ]);
  const nameOf = new Map(
    versions.map((version) => [
      version.id,
      t('{name}, version {version}', { name: version.name, version: version.versionNumber }),
    ]),
  );
  const org = <input type="hidden" name="organizationId" value={organizationId} />;
  const orgWideStop = switches.some((row) => row.scope === 'organization');

  return (
    <>
      {head}
      <ErrorNotice code={error} t={t} />
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="stops-heading">
            <h2 id="stops-heading">{t('Stops in force')}</h2>
            {switches.length === 0 ? (
              <Empty title={t('Nothing is stopped')}>
                {t('Agents can run. If something goes wrong, use a stop below.')}
              </Empty>
            ) : (
              <ul className="list">
                {switches.map((row) => {
                  const covers = scopeLabel(
                    row,
                    row.targetRef ? nameOf.get(row.targetRef) : undefined,
                    t,
                  );
                  return (
                    <li key={row.id} className="block">
                      <div className="spread">
                        <strong>{covers}</strong>
                        <span className="badge bad">{t('Stopped')}</span>
                      </div>
                      <p className="muted">
                        {t.parts('{reason}. Since {time}.', {
                          reason: t(reasonLabel(row.reasonCode)),
                          time: formatDateTime(row.engagedAt, t.language),
                        })}
                      </p>
                      {row.operator ? (
                        <p className="muted gap-above-small">
                          {t(
                            'Set by whoever runs Ensemus for your company. Only they can lift it.',
                          )}
                        </p>
                      ) : (
                        <div className="gap-above-small">
                          <ConfirmForm
                            action={releaseKillSwitchAction}
                            fields={
                              <>
                                {org}
                                <input type="hidden" name="switch" value={row.id} />
                              </>
                            }
                            summary={t('Lift this stop')}
                            summaryLabel={t('Lift the stop on: {covers}', { covers })}
                            consequence={t(
                              'Let agents covered by this stop run again. Runs it already ended stay ended. Lifting it goes in the audit log.',
                            )}
                            confirmLabel={t('Lift this stop')}
                          />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="stop-all-heading">
            <h2 id="stop-all-heading">{t('Stop every agent in your company')}</h2>
            <p className="muted">
              {t(
                'A model call in flight is cut off, and no queued run, model call or tool action can start until this is lifted. Anything an agent already sent stays sent.',
              )}
            </p>
            {orgWideStop && (
              <p className="notice warn flush gap-above-small">
                {t('A stop like this is already in force.')}
              </p>
            )}
            <div className="gap-above">
              <ConfirmForm
                action={engageKillSwitchAction}
                fields={
                  <>
                    {org}
                    <input type="hidden" name="scope" value="organization" />
                  </>
                }
                summary={t('Stop every agent')}
                consequence={t(
                  'Stop every agent in this organization now. This goes in the audit log, and it stays until an owner or admin lifts it.',
                )}
                confirmLabel={t('Stop every agent')}
              >
                <ReasonField t={t} />
              </ConfirmForm>
            </div>
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="stop-one-heading">
            <h2 id="stop-one-heading">{t('Stop one agent version')}</h2>
            <p className="muted">
              {t('Stop a single published version, and every other agent carries on.')}
            </p>
            {versions.length === 0 ? (
              <Empty title={t('No agents yet')}>
                {t('Once an agent is published in Automation Studio, you can stop it here.')}
              </Empty>
            ) : (
              <ConfirmForm
                action={engageKillSwitchAction}
                fields={
                  <>
                    {org}
                    <input type="hidden" name="scope" value="agent_version" />
                  </>
                }
                summary={t('Stop one agent version')}
                consequence={t(
                  'Stop this version now, in this organization. Other agents carry on. This goes in the audit log, and it stays until an owner or admin lifts it.',
                )}
                confirmLabel={t('Stop this version')}
              >
                <Label>
                  {t('Agent version')}
                  <NativeSelect name="target" required defaultValue="">
                    <option value="" disabled>
                      {t('Choose a version')}
                    </option>
                    {versions.map((version) => (
                      <option key={version.id} value={version.id}>
                        {nameOf.get(version.id)}
                      </option>
                    ))}
                  </NativeSelect>
                </Label>
                <ReasonField t={t} />
              </ConfirmForm>
            )}
          </section>
        </Card>
      </div>
    </>
  );
}
