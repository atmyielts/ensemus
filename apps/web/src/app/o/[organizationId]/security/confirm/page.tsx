import Link from 'next/link';
import { ActionLink, PageHead } from '@/components/ui';
import { FactorError } from '@/components/security/code-fields';
import { IdentityConfirmationForm } from '@/components/security/identity-confirmation-form';
import { safeStepUpReturn } from '@/lib/step-up';
import { confirmIdentityAction } from '@/server/security-actions';
import { requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
export const generateMetadata = titled('Confirm it is you');
export default async function ConfirmIdentityPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; next?: string | string[] }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { actor } = await requireTenant(organizationId);
  const query = await searchParams,
    next = safeStepUpReturn(organizationId, query.next);
  const { getRuntime } = await import('@/server/runtime');
  const { headers } = await import('next/headers');
  const enrolled = await getRuntime().mfa.isEnrolled(
    { sessionId: actor.sessionId, userId: actor.userId },
    await headers(),
  );
  return (
    <>
      <PageHead
        title={t('Confirm it is you')}
        description={t(
          'This change needs a recent code from your authenticator app or a saved recovery code.',
        )}
      />
      <section className="sheet stack form-width">
        {enrolled ? (
          <>
            <p>
              {t(
                'Open your authenticator app and enter the code it shows now. If your phone is not with you, choose Recovery code and use one of the codes you saved.',
              )}
            </p>
            <IdentityConfirmationForm
              t={t}
              action={confirmIdentityAction.bind(null, organizationId)}
              next={next}
              error={query.error}
            />
          </>
        ) : (
          <>
            <FactorError code={query.error} t={t} />
            <p>
              {t(
                'Add an authenticator app before making this change. It takes about two minutes, and then you can come back here.',
              )}
            </p>
            <div>
              <ActionLink href={`/o/${organizationId}/security/two-factor`}>
                {t('Set up authenticator app')}
              </ActionLink>
            </div>
          </>
        )}
        <p className="link-line">
          <Link href={next}>{t('Cancel')}</Link>
        </p>
      </section>
    </>
  );
}
