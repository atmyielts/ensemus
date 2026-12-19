import { ActionLink, Empty, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';

export const generateMetadata = titled('Not found');

// Something inside an organization someone belongs to. The navigation stays, so there is a way on. The
// wording is the same for "does not exist" and "you may not see this", so neither leaks the other. An
// organization someone is not in never gets here: its layout stops first, with the top-level page.
export default async function OrganizationNotFound() {
  const t = await getText();
  // A not-found page receives no params, so the way back is the address that leads home for everyone:
  // the one organization someone is in, or the list to choose from. The navigation beside it stays.
  const page = (
    <>
      <PageHead
        title={t('Page not found')}
        description={t('This page does not exist, or you do not have access to it.')}
      />
      <Empty action={<ActionLink href="/">{t('Go to your home page')}</ActionLink>}>
        {t(
          'It may have been moved or removed, or it is not shared with you. If someone sent you this link, ask them to check it.',
        )}
      </Empty>
    </>
  );
  // The page around it may be one still in English, and says so.
  return t.language === 'en' ? (
    page
  ) : (
    <div className="contents" lang={t.language}>
      {page}
    </div>
  );
}
