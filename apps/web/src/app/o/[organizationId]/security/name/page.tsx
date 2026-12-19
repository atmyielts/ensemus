import { NameForm } from '@/components/security/name-form';
import { BackLink, PageHead } from '@/components/ui';
import { changeNameAction } from '@/server/account-mail-actions';
import { requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { ClientWords } from '@/components/client-words';

export const generateMetadata = titled('Your name');

export default async function NamePage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { actor } = await requireTenant(organizationId);
  return (
    <>
      <BackLink href={`/o/${organizationId}/security`}>{t('Back to security')}</BackLink>
      <PageHead
        title={t('Your name')}
        description={t(
          'This is how people see you on work, approvals and messages, in every company you belong to.',
        )}
      />
      <ClientWords t={t} areas={['security']}>
        <NameForm action={changeNameAction.bind(null, organizationId)} name={actor.name} />
      </ClientWords>
    </>
  );
}
