import { SectionNavigation } from '@/components/section-navigation';
import { ENGLISH, type Text } from '@/lib/text';

export function MarketplaceNavigation({
  base,
  canPublish,
  t = ENGLISH,
}: {
  base: string;
  canPublish: boolean;
  t?: Text;
}) {
  return (
    <SectionNavigation
      label={t('Marketplace')}
      items={[
        { href: base, label: t('Browse'), exact: true, matches: [`${base}/listings`] },
        { href: `${base}/installations`, label: t('Installations') },
        ...(canPublish ? [{ href: `${base}/publishing`, label: t('Publishing') }] : []),
      ]}
    />
  );
}
