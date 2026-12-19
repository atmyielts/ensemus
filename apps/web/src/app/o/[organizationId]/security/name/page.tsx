import { NameForm } from '@/components/security/name-form';
import { BackLink, PageHead } from '@/components/ui';
import { changeNameAction } from '@/server/account-mail-actions';
import { requireTenant } from '@/server/tenant';

export const metadata = { title: 'Your name | Ensemus' };

export default async function NamePage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const { actor } = await requireTenant(organizationId);
  return (
    <>
      <BackLink href={`/o/${organizationId}/security`}>Back to security</BackLink>
      <PageHead
        title="Your name"
        description="This is how people see you on work, approvals and messages, in every company you belong to."
      />
      <NameForm action={changeNameAction.bind(null, organizationId)} name={actor.name} />
    </>
  );
}
