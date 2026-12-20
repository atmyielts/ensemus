import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GuideBlocks } from '@/components/guide-blocks';
import { Wordmark } from '@/components/ui';
import { blocksFor, languageOf, pageFor, titleFor } from '@/lib/guides';
import { say } from '@/lib/i18n';
import { getText } from '@/server/language';
import { getRuntime } from '@/server/runtime';

type Props = { params: Promise<{ slug: string }> };

/** The slug is the only input, and it is only compared with the compiled list. See ADR-036 D5. */
async function requested({ params }: Props) {
  const { slug } = await params;
  const mode = getRuntime().config.mode;
  const t = await getText();
  return { mode, page: pageFor(slug, mode), language: t.language, t };
}

/** The tab says as little as the page does about anything this deployment does not have. */
export async function generateMetadata(props: Props): Promise<Metadata> {
  const { page, language, t } = await requested(props);
  return { title: `${page ? titleFor(page, language) : t('Not found')} | Ensemus` };
}

// A page for another mode gets the same answer as a page that never existed, and before anything renders.
export default async function GuidePage(props: Props) {
  const { mode, page, language, t } = await requested(props);
  if (!page) notFound();
  return (
    <main className="centered help">
      <Wordmark t={t} />
      <nav className="back row" aria-label={say(language, 'Leave this page')}>
        <Link href="/help">{say(language, 'All help pages')}</Link>
        <Link href="/">{say(language, 'Back to your workspace')}</Link>
      </nav>
      {/* A guide without a translation is in English, and a screen reader should read it as English. */}
      <article className="sheet" lang={languageOf(page, language)}>
        <h1>{titleFor(page, language)}</h1>
        <GuideBlocks blocks={blocksFor(page, mode, language)} t={t} />
      </article>
    </main>
  );
}
