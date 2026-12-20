import { headers } from 'next/headers';
import { ActionLink, BackLink, PageHead } from '@/components/ui';
import { CodeFields, FactorError } from '@/components/security/code-fields';
import { EnrollmentForm } from '@/components/security/enrollment-form';
import { SubmitButton } from '@/components/submit-button';
import { accountEnrollmentPath, accountStepUpPath, safeAccountStepUpReturn } from '@/lib/step-up';
import {
  enableAccountSecondFactorAction,
  finishAccountEnrollmentAction,
} from '@/server/account-security-actions';
import { getRuntime } from '@/server/runtime';
import { requireAccountTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { ClientWords } from '@/components/client-words';

export const generateMetadata = titled('Set up authenticator app');
export const dynamic = 'force-dynamic';
export default async function AccountEnrollmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ next?: string | string[]; error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { actor } = await requireAccountTenant(organizationId),
    query = await searchParams,
    next = safeAccountStepUpReturn(organizationId, query.next);
  const enrolled = await getRuntime().mfa.isEnrolled(
    { sessionId: actor.sessionId, userId: actor.userId },
    await headers(),
  );
  return (
    <>
      <BackLink href={`/o/${organizationId}/account`}>{t('Account')}</BackLink>
      <PageHead
        title={t('Set up authenticator app')}
        description={t('Protect your account and continue your request while service is paused.')}
      />
      <section className="sheet stack form-width">
        <p>
          {t(
            'Keep your original request open in its tab. Setting up your app does not send that request or change your organization’s service standing.',
          )}
        </p>
        <FactorError code={query.error} t={t} />
        {enrolled ? (
          <>
            <p>{t('Your authenticator app is already set up.')}</p>
            <div>
              <ActionLink href={accountStepUpPath(organizationId, next)}>
                {t('Confirm your identity')}
              </ActionLink>
            </div>
          </>
        ) : (
          <>
            <ClientWords t={t} areas={['security']}>
              <EnrollmentForm
                organizationId={organizationId}
                enableAction={enableAccountSecondFactorAction.bind(null, organizationId, next)}
                finishAction={finishAccountEnrollmentAction.bind(null, organizationId, next)}
                permalink={accountEnrollmentPath(organizationId, next)}
              />
            </ClientWords>
            <details>
              <summary>{t('Already saved a setup key?')}</summary>
              <p>
                {t(
                  'Enter its current code to finish. An existing setup is never replaced. If the key is lost, ask whoever set up Ensemus for your company to check it’s you and reset it.',
                )}
              </p>
              <form
                className="fields"
                action={finishAccountEnrollmentAction.bind(null, organizationId, next)}
              >
                <CodeFields backup={false} t={t} />
                <div>
                  <SubmitButton working={t('Checking')}>{t('Finish setup')}</SubmitButton>
                </div>
              </form>
            </details>
          </>
        )}
        <p className="divided">
          <ActionLink variant="secondary" href={next}>
            {t('Back to your account request')}
          </ActionLink>
        </p>
      </section>
    </>
  );
}
