import { can } from '@ensemus/domain/policy';
import { notFound, redirect } from 'next/navigation';
import { ClientWords } from '@/components/client-words';
import { BackLink, PageHead } from '@/components/ui';
import { skillFeatureOff } from '@/server/skill-runtime';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { SkillPackageForm } from '../skill-package-form';

export const generateMetadata = titled('New skill package');

export default async function NewSkillPackagePage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context } = await requireTenant(organizationId);
  if (!can(context.role, 'skill.manage')) notFound();
  // The catalog says why packages cannot be added, and who can change that.
  if (await skillFeatureOff(context, 'skill_catalog')) redirect(`/o/${organizationId}/skills`);
  return (
    <>
      <BackLink href={`/o/${organizationId}/skills`}>{t('Skill catalog')}</BackLink>
      <PageHead title={t('New package')} />
      <ClientWords t={t} areas={['skill-package']}>
        <SkillPackageForm organizationId={organizationId} />
      </ClientWords>
    </>
  );
}
