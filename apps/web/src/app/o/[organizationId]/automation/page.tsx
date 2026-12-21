import { DestinationList, PageHead } from '@/components/ui';
import { AUTOMATION_GROUPS, automationAreas } from '@/lib/automation-areas';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Automation');

export default async function AutomationPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context } = await requireTenant(organizationId);
  const areas = automationAreas(context.role);
  return (
    <>
      <PageHead
        title={t('Automation')}
        description={t(
          'What can work by itself in your company, always within what people may do and with approvals where they apply.',
        )}
      />
      {AUTOMATION_GROUPS.map((group) => {
        const items = areas
          .filter((area) => area.group === group.key)
          .map((area) => ({
            href: `/o/${organizationId}/automation/${area.path}`,
            label: t(area.title),
            description: t(area.text),
            icon: area.icon,
          }));
        return (
          items.length > 0 && (
            <section
              key={group.key}
              className="settings-section"
              aria-labelledby={`automation-${group.key}`}
            >
              <div className="section-intro">
                <h2 id={`automation-${group.key}`}>{t(group.title)}</h2>
              </div>
              <DestinationList label={t(group.title)} items={items} />
            </section>
          )
        );
      })}
    </>
  );
}
