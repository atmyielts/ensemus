import { randomUUID } from 'node:crypto';
import Link from 'next/link';
import { MarketingHead } from '@/components/marketing/shell';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
import { marketingCopy } from '@/lib/marketing/copy';
import { startDemoAction } from '@/server/launch-actions';
import { hasInteractiveSession } from '@/server/optional-actor';

export const metadata = { title: 'Try a demo company | Ensemus' };

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const copy = marketingCopy().demo;
  const { error } = await searchParams;
  const signedIn = await hasInteractiveSession();
  return (
    <>
      <MarketingHead title={copy.title} lead={copy.lead} />
      <ul className="mk-prose">
        {copy.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <ErrorNotice code={error} />
      <div className="mk-cta mk-section">
        {signedIn ? (
          <form action={startDemoAction}>
            {/* One rendered form opens one demo organization, however many times it is sent. */}
            <input type="hidden" name="requestKey" value={randomUUID()} />
            <SubmitButton working="Preparing your demo company">{copy.start}</SubmitButton>
          </form>
        ) : (
          <>
            <Link className="button" href="/sign-up?next=%2Fdemo">
              {copy.signUpFirst}
            </Link>
            <Link href="/sign-in?next=%2Fdemo">{copy.signIn}</Link>
          </>
        )}
      </div>
    </>
  );
}
