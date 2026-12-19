import { ActionLink, Wordmark } from '@/components/ui';

export const metadata = { title: 'Email address | Ensemus' };

const STATES: Record<string, { title: string; lede: string }> = {
  verified: {
    title: 'Your email address is confirmed',
    lede: 'Thank you. We’ll use it to tell you when something needs you.',
  },
  claimed: {
    title: 'Your email address is confirmed',
    lede: 'Your new password is saved, and everyone was signed out. Sign in with it now. If someone invited you to their company, open the invitation again after that.',
  },
  approved: {
    title: 'Nearly done',
    lede: 'We’ve sent a link to your new email address. Open it where you’re signed in to Ensemus to finish the move.',
  },
  changed: {
    title: 'Your email address is changed',
    lede: 'Sign in with your new address from now on. You’re signed out everywhere but here, and we’ve told your old address.',
  },
  expired: {
    title: 'That link has run out',
    lede: 'Links like this work for 24 hours. Ask for a new one from your account’s security page.',
  },
  invalid: {
    title: 'That link doesn’t work',
    lede: 'It may have been used already, or copied only in part. Ask for a new one from your account’s security page.',
  },
};

export default async function VerifyEmailStatePage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  const { state } = await searchParams;
  const words = STATES[state ?? ''] ?? STATES.invalid!;
  return (
    <main className="centered">
      <Wordmark />
      <div className="sheet">
        <h1>{words.title}</h1>
        <p className="lede">{words.lede}</p>
        <div className="row">
          {state === 'claimed' ? (
            <ActionLink href="/sign-in">Sign in</ActionLink>
          ) : (
            <ActionLink href="/">Go to Ensemus</ActionLink>
          )}
        </div>
      </div>
    </main>
  );
}
