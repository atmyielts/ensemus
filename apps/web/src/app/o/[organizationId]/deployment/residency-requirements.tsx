import type { ResidencyRequirementView } from '@ensemus/application';
import { RESIDENCY_SCOPES, type ResidencyScope } from '@ensemus/domain/residency';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
import { stepUpPath } from '@/lib/step-up';
import { ENGLISH, phrases, type Text } from '@/lib/text';
import { updateResidencyRequirement } from './actions';

const SCOPE_LABELS: Record<ResidencyScope, string> = phrases({
  all: 'All data',
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
  restricted: 'Restricted',
});
const REMOVE_LABELS: Record<ResidencyScope, string> = phrases({
  all: 'Remove the all data requirement',
  public: 'Remove the public requirement',
  internal: 'Remove the internal requirement',
  confidential: 'Remove the confidential requirement',
  restricted: 'Remove the restricted requirement',
});

export function ResidencyRequirements({
  organizationId,
  homeRegion,
  requirements,
  owner,
  ready,
  error,
  saved,
  t = ENGLISH,
}: {
  organizationId: string;
  homeRegion: string | null;
  requirements: readonly ResidencyRequirementView[];
  owner: boolean;
  ready: boolean;
  error: string | undefined;
  saved: boolean;
  t?: Text;
}) {
  const action = updateResidencyRequirement.bind(null, organizationId);
  const path = `/o/${organizationId}/deployment`;
  return (
    <Card asChild>
      <section className="card min-w-0" aria-labelledby="residency-requirements">
        <h2 id="residency-requirements">{t('Where your data must stay')}</h2>
        <ErrorNotice code={error} t={t} />
        {saved && !error && (
          <p className="notice good" role="status">
            {t('Your choice is saved.')}
          </p>
        )}
        {requirements.length ? (
          <ul className="list" aria-label={t('Where your data must stay')}>
            {requirements.map((requirement) => (
              <li key={requirement.scope} className="flex-wrap">
                <div className="min-w-0">
                  <h3 className="m-0">{t(SCOPE_LABELS[requirement.scope])}</h3>
                  <p className="m-0 wrap-anywhere text-sm text-muted-foreground">
                    {requirement.region}
                  </p>
                </div>
                {owner && ready && (
                  <ConfirmForm
                    action={action}
                    fields={
                      <>
                        <input type="hidden" name="operation" value="remove" />
                        <input
                          type="hidden"
                          name="selection"
                          value={`${requirement.scope}:${requirement.version}`}
                        />
                      </>
                    }
                    summary={t('Remove')}
                    summaryLabel={t(REMOVE_LABELS[requirement.scope])}
                    consequence={t(
                      'This information may then be handled in other regions. A requirement for all data still applies.',
                    )}
                    confirmLabel={t('Remove requirement')}
                  />
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">{t('Your company has not said where its data must stay.')}</p>
        )}
        {owner && !ready && (homeRegion || requirements.length > 0) && (
          <Button asChild variant="outline">
            <Link href={stepUpPath(organizationId, path)}>
              {t('Confirm your identity to make changes')}
            </Link>
          </Button>
        )}
        {owner && ready && homeRegion && (
          <form action={action} className="mt-3 grid min-w-0 max-w-sm gap-3">
            <input type="hidden" name="operation" value="set" />
            <input type="hidden" name="region" value={homeRegion} />
            <p className="m-0 text-sm text-muted-foreground">
              {t.parts('Required region {region}', {
                region: (
                  <span className="wrap-anywhere font-medium text-foreground">{homeRegion}</span>
                ),
              })}
            </p>
            <Label>
              {t('Which information')}
              <NativeSelect name="selection" required>
                {RESIDENCY_SCOPES.map((scope) => (
                  <option
                    key={scope}
                    value={`${scope}:${requirements.find((row) => row.scope === scope)?.version ?? 0}`}
                  >
                    {t(SCOPE_LABELS[scope])}
                  </option>
                ))}
              </NativeSelect>
            </Label>
            <div>
              <SubmitButton working={t('Saving requirement')}>{t('Save requirement')}</SubmitButton>
            </div>
          </form>
        )}
      </section>
    </Card>
  );
}
