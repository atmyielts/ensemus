import { getFederationSettings } from '@ensemus/application';
import { loadTenancyConfig } from '@ensemus/config';
import { getOrganization } from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import { notFound } from 'next/navigation';
import { ClientWords } from '@/components/client-words';
import { visibleSettings } from '@/components/navigation-model';
import { SETTINGS_GROUPS } from '@/components/settings-destinations';
import { RenameForm } from '@/components/rename-form';
import { DestinationList, PageHead } from '@/components/ui';
import { renameOrganizationAction } from '@/server/relationship-actions';
import { getText, titled } from '@/server/language';
import { hiddenAreas } from '@/server/skill-runtime';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Administration');

export default async function AdministrationPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const destinations = visibleSettings(context.role, hiddenAreas());
  if (destinations.length === 0) notFound();
  const collaboration =
    loadTenancyConfig().crossOrgEnabled &&
    can(context.role, 'federation.view') &&
    (await getFederationSettings(database, context)).available;
  const organization = await getOrganization(database, context);
  const canRename = can(context.role, 'organization.manage');
  const base = `/o/${organizationId}`;
  return (
    <>
      <PageHead
        title={t('Administration')}
        description={t(
          'Your company’s sign-in and security, connected tools, and how AI is used and paid for.',
        )}
      />
      {organization && (
        <section className="settings-section" aria-labelledby="company-name">
          <div className="section-intro">
            <h2 id="company-name">{t('Company name')}</h2>
            <p>
              {canRename ? t('Everyone here sees this name.') : t('Only an owner can change it.')}
            </p>
          </div>
          <p>
            <strong>{organization.name}</strong>
          </p>
          {canRename && (
            <ClientWords key={organization.name} t={t} areas={['rename']}>
              <RenameForm
                action={renameOrganizationAction}
                organizationId={organizationId}
                id={organization.id}
                version={organization.name}
                name={organization.name}
                label={t('Company name')}
                maxLength={120}
              />
            </ClientWords>
          )}
        </section>
      )}
      {SETTINGS_GROUPS.map((group) => {
        const items = [
          ...destinations
            .filter((item) => item.group === group.key)
            .map((item) => ({
              href: base + '/' + item.path,
              label: t(item.label),
              description: t(item.description),
              icon: item.icon,
            })),
          ...(collaboration && group.key === 'tools'
            ? [
                {
                  href: base + '/collaboration',
                  label: t('Collaboration'),
                  description: t('Review invitations and manage grants with other organizations'),
                  icon: 'connections' as const,
                },
              ]
            : []),
        ];
        return (
          items.length > 0 && (
            <section
              key={group.key}
              className="settings-section"
              aria-labelledby={`settings-${group.key}`}
            >
              <div className="section-intro">
                <h2 id={`settings-${group.key}`}>{t(group.title)}</h2>
                <p>{t(group.text)}</p>
              </div>
              <DestinationList label={t(group.title)} items={items} />
            </section>
          )
        );
      })}
    </>
  );
}
