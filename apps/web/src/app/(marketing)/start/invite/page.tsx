import Link from 'next/link';
import { MarketingHead } from '@/components/marketing/shell';
import { marketingCopy } from '@/lib/marketing/copy';
import { requireActor } from '@/server/actor';
import { hasInteractiveSession } from '@/server/optional-actor';
import { organizationsWithAccess } from '@/server/organizations';

export const metadata = { title: 'Invite your team | Ensemus' };

/** The landing page's "Invite your team": routes people to the checklist's invitation form. */
export default async function StartInvitePage() {
  const copy = marketingCopy().invite;
  if (!(await hasInteractiveSession())) {
    return (
      <>
        <MarketingHead title={copy.title} lead={copy.lead} />
        <p>{copy.signedOut}</p>
        <div className="mk-cta">
          <Link className="button" href="/sign-up">
            {copy.signUp}
          </Link>
          <Link href="/sign-in?next=%2Fstart%2Finvite">{copy.signIn}</Link>
        </div>
      </>
    );
  }
  const actor = await requireActor();
  const organizations = await organizationsWithAccess(actor.userId);
  return (
    <>
      <MarketingHead title={copy.title} lead={copy.lead} />
      {organizations.length === 0 ? (
        <div className="stack">
          <p>{copy.none}</p>
          <div>
            <Link className="button" href="/">
              {copy.create}
            </Link>
          </div>
        </div>
      ) : (
        <>
          <p>{copy.pick}</p>
          <ul className="list">
            {organizations.map((organization) => (
              <li key={organization.id}>
                <Link href={`/o/${organization.id}/first-day#invite`}>{organization.name}</Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
