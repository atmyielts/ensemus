import { Label } from '@/components/ui/label';
import { randomUUID } from 'node:crypto';
import type { CommercialMode } from '@ensemus/config';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { DraftScope, KeptInput } from '@/components/kept-field';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice, Wordmark } from '@/components/ui';
import { Landing } from '@/components/marketing/landing';
import { MarketingFrame } from '@/components/marketing/shell';
import { createOrganizationAction, signOutAction } from '@/server/actions';
import { requireActor } from '@/server/actor';
import { hasSession, signUpHref, siteLanguage } from '@/server/marketing';
import { organizationsWithAccess } from '@/server/organizations';
import { getRuntime } from '@/server/runtime';
import { getText } from '@/server/language';
import { phrase, phrases, type Text } from '@/lib/text';

// Signed-out visitors get the public landing page; anyone signed in gets exactly what they always did.
export async function generateMetadata() {
  if (await hasSession()) return { title: `${(await getText())('Your organizations')} | Ensemus` };
  const { t } = await siteLanguage();
  return {
    title: `Ensemus — ${t('AI assistants that work beside your people')}`,
    description: t(
      'Run governed AI assistants beside your people. Every task has an owner, consequential actions wait for a person, and your data stays yours.',
    ),
  };
}

// What each commercial mode controls before a workspace is created.
const RESPONSIBILITY: Record<CommercialMode, { name: string; points: string[] }> = phrases({
  cloud: {
    name: 'Ensemus Cloud',
    points: [
      'Ensemus hosts this service and stores your organization’s data. The data stays yours.',
      'Ensemus supplies the approved AI model providers. Content may be sent to those providers under the applicable terms and your organization’s policy.',
    ],
  },
  byom: {
    name: phrase('Ensemus with your own models'),
    points: [
      'Ensemus hosts this service and stores your organization’s data. The data stays yours.',
      'For third-party providers, you connect models with your own keys and pay those providers directly.',
      'Ensemus still processes your data in the hosted service.',
    ],
  },
  sovereign: {
    name: 'Ensemus Sovereign',
    points: [
      'Your organization runs Ensemus on infrastructure it controls, including the database, the file storage and the AI models.',
      'This installation can run independently of Ensemus-hosted services. Diagnostics leave only if you choose to send them.',
      'Your organization is responsible for operating, securing and backing up this installation, and for what its models cost.',
    ],
  },
});

const ROLE_LABEL: Record<string, string> = phrases({
  owner: 'You are an owner',
  admin: 'You are an admin',
  member: 'You are a member',
});

function Account({ t, email }: { t: Text; email: string }) {
  return (
    <div className="account-bar">
      <span>{t.parts('Signed in as {email}', { email })}</span>
      <form action={signOutAction}>
        <button className="link" type="submit">
          {t('Sign out')}
        </button>
      </form>
    </div>
  );
}

function Page({
  t,
  children,
  actor,
}: {
  t: Text;
  children: ReactNode;
  actor: { userId: string; email: string };
}) {
  return (
    <main className="centered">
      <Wordmark t={t} />
      <Account t={t} email={actor.email} />
      <div className="sheet">
        <DraftScope account={actor.userId}>{children}</DraftScope>
      </div>
    </main>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  if (!(await hasSession())) {
    if (getRuntime().config.frontPage === 'sign-in') redirect('/sign-in');
    const href = signUpHref();
    return (
      <MarketingFrame signUpHref={href}>
        <Landing signUpHref={href} />
      </MarketingFrame>
    );
  }
  const actor = await requireActor();
  const organizations = await organizationsWithAccess(actor.userId);
  const [only] = organizations;
  if (only && organizations.length === 1) redirect(`/o/${only.id}/assistant`);

  if (only) {
    return (
      <Page t={t} actor={actor}>
        <h1 id="organizations-heading">{t('Your organizations')}</h1>
        <p className="lede">
          {t(
            'An organization is the shared space for one company: its work, people and approvals. Choose the one you want to open.',
          )}
        </p>
        <ul
          className="destination-list organization-choices"
          aria-labelledby="organizations-heading"
        >
          {organizations.map((organization) => (
            <li key={organization.id}>
              <Link className="destination-row" href={`/o/${organization.id}/assistant`}>
                <span className="destination-icon organization-initial" aria-hidden="true">
                  {Array.from(organization.name.trim())[0]?.toUpperCase() ?? ''}
                </span>
                <span className="destination-copy">
                  <strong>{organization.name}</strong>
                  <span>{t(ROLE_LABEL[organization.role] ?? organization.role)}</span>
                </span>
                <span className="destination-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Page>
    );
  }

  const { error } = await searchParams;
  const responsibility = RESPONSIBILITY[getRuntime().config.mode];
  return (
    <Page t={t} actor={actor}>
      <h1>{t('Set up your organization')}</h1>
      <p className="lede">
        {t(
          'An organization is your company’s shared space in Ensemus. Your work, people and approvals live there, and you can invite colleagues as soon as it exists.',
        )}
      </p>
      {error === 'name' ? (
        <p className="notice error" role="alert">
          {t('Enter a name of up to 120 characters.')}
        </p>
      ) : (
        <ErrorNotice code={error} t={t} />
      )}
      <form className="fields" action={createOrganizationAction}>
        {/* One rendered form makes one organization, however many times it is sent. */}
        <input type="hidden" name="requestKey" value={randomUUID()} />
        <Label>
          {t('Organization name')}
          <KeptInput
            keep="organization-name"
            name="name"
            autoComplete="organization"
            required
            maxLength={120}
          />
        </Label>
        <section className="panel" aria-labelledby="responsibility-heading">
          <h2 id="responsibility-heading">{t('Who is responsible for your data')}</h2>
          <p>{t.parts('You are using {name}.', { name: t(responsibility.name) })}</p>
          <ul className="responsibility-points">
            {responsibility.points.map((point) => (
              <li key={point}>{t(point)}</li>
            ))}
          </ul>
          <p>
            {t(
              'AI features use models approved for your organization. Your organization’s policy controls what data those models can receive.',
            )}
          </p>
        </section>
        <div>
          <SubmitButton working={t('Creating your organization')}>
            {t('Create organization')}
          </SubmitButton>
        </div>
      </form>
    </Page>
  );
}
