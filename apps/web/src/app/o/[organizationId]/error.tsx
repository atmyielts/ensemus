'use client';
import { Card } from '@/components/ui/card';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { PageHead } from '@/components/ui';
import { useText } from '@/components/words';

// Keeps the navigation in place when one page fails, so there is always a way on from here.
export default function OrganizationError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useText('shell');
  const { organizationId } = useParams<{ organizationId: string }>();
  // Asks the server again: on its own, reset only redraws what the browser already has, which here is
  // the failure.
  const router = useRouter();
  const [, startTransition] = useTransition();
  const tryAgain = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });
  const page = (
    <>
      <PageHead
        title={t('This page could not be shown')}
        description={t('Something went wrong on our side, not because of anything you did.')}
      />
      <Card asChild>
        <div className="card">
          <p role="alert">
            {t(
              'Nothing you saved has been lost, and the rest of Ensemus should still work. Try this page again, or go back to Home and carry on from there.',
            )}
          </p>
          <div className="row">
            <button type="button" onClick={tryAgain}>
              {t('Try again')}
            </button>
            <Link className="button secondary" href={`/o/${organizationId}`}>
              {t('Go to Home')}
            </Link>
          </div>
        </div>
      </Card>
      {error.digest && (
        <details className="error-reference gap-above-large">
          <summary>{t('If this keeps happening')}</summary>
          <p>
            {t.parts(
              'Give your administrator this reference, so they can find what went wrong: {code}',
              { code: <code>{error.digest}</code> },
            )}
          </p>
        </details>
      )}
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
