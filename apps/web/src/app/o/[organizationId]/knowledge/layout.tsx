import type { ReactNode } from 'react';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { SectionNavigation } from '@/components/section-navigation';
import { getText } from '@/server/language';
import { requireTenant } from '@/server/tenant';
export default async function KnowledgeLayout({
  params,
  children,
}: {
  params: Promise<{ organizationId: string }>;
  children: ReactNode;
}) {
  const { organizationId } = await params;
  await requireTenant(organizationId);
  const t = await getText();
  const base = `/o/${organizationId}/knowledge`;
  return (
    <OneActionAtATime>
      <div className="stack">
        <SectionNavigation
          label={t('Knowledge')}
          items={[
            {
              href: base,
              label: t('Sources'),
              exact: true,
              matches: [`${base}/sources`, `${base}/new`],
            },
            { href: `${base}/search`, label: t('Find a passage') },
            { href: `${base}/ask`, label: t('Ask a question') },
            { href: `${base}/answers`, label: t('My answers') },
            { href: `${base}/facts`, label: t('Facts') },
            { href: `${base}/graph`, label: t('Related records') },
          ]}
        />
        {children}
      </div>
    </OneActionAtATime>
  );
}
