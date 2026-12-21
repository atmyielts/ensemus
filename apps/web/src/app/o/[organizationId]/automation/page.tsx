import Link from 'next/link';
import { DestinationList, PageHead } from '@/components/ui';
import { workspaceMap } from '@/lib/workspace-map';
import { getText, titled } from '@/server/language';
import { hiddenAreas } from '@/server/skill-runtime';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Automation');

/** The pages of this area, which the menu lists too. What automates one thing lives with that thing (ADR-081). */
export default async function AutomationPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const area = workspaceMap(t, { base, role: context.role, hidden: hiddenAreas() })
    .flatMap((group) => group.areas)
    .find(({ href }) => href === `${base}/automation`);
  return (
    <>
      <PageHead
        title={t('Automation')}
        description={t(
          'What can work by itself in your company, always within what people may do and with approvals where they apply.',
        )}
      />
      <DestinationList label={t('Automation')} items={area?.pages ?? []} />
      <p className="muted gap-above">
        {t.parts(
          'Client links, contracts and shared inboxes are under {clients}. Ready-made assistants are under {assistants}.',
          {
            clients: <Link href={`${base}/clients`}>{t('Clients and projects')}</Link>,
            assistants: <Link href={`${base}/assistants`}>{t('Assistants')}</Link>,
          },
        )}
      </p>
    </>
  );
}
