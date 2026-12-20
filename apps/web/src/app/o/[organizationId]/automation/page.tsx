import { ActionLink, BackLink, PageHead } from '@/components/ui';
import { phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Automation');

// One place for what works by itself (ADR-053 on). Each feature is a card with a link; nothing existing moved.
const AREAS: ReadonlyArray<{
  path: string;
  title: string;
  /** What its button says. A sentence of its own, because other languages change the words in it. */
  open: string;
  text: string;
  admin?: boolean;
}> = phrases([
  {
    path: 'rules',
    title: 'Rules',
    open: 'Open rules',
    text: 'Act on work by itself when it is overdue, due soon, changes, or when an email or a call arrives.',
    admin: true,
  },
  {
    path: 'assistants',
    title: 'Ready-made assistants',
    open: 'Open ready-made assistants',
    text: 'Install an accountant, HR onboarding, sales follow-up, support triage or procurement assistant, with its skills and a starter workflow.',
    admin: true,
  },
  {
    path: 'examples',
    title: 'Example tasks',
    open: 'Open example tasks',
    text: 'Save example tasks for an assistant and check, before publishing, whether a change makes each one better or worse.',
    admin: true,
  },
  {
    path: 'digests',
    title: 'Your digests',
    open: 'Open your digests',
    text: 'A daily or weekly summary of what waits for you, by email or on Telegram.',
  },
  {
    path: 'approvals',
    title: 'Approval rules',
    open: 'Open approval rules',
    text: 'Ask a second person to agree to some steps, and approve steps like one you just approved for a day.',
  },
  {
    path: 'handoffs',
    title: 'Handoffs between assistants',
    open: 'Open handoffs between assistants',
    text: 'When one assistant finishes, offer the work to the next. Accepting starts it with the usual approvals.',
  },
  {
    path: 'retries',
    title: 'Retried runs',
    open: 'Open retried runs',
    text: 'Assistant runs that stopped on a passing problem are tried again, at most twice, and you hear how it ended.',
  },
  {
    path: 'scorecards',
    title: 'Assistant cost and quality',
    open: 'Open assistant cost and quality',
    text: 'What each assistant spent, how often it finished well, and how often people refused its steps.',
    admin: true,
  },
  {
    path: 'memory',
    title: 'Assistant memory',
    open: 'Open assistant memory',
    text: 'See the company facts assistants are given, and have one forgotten.',
    admin: true,
  },
  {
    path: 'audit',
    title: 'Audit export',
    open: 'Open audit export',
    text: 'Download a range of your company’s audit log as one file, with a checksum an auditor can verify.',
    admin: true,
  },
  {
    path: 'developers',
    title: 'API keys and webhooks',
    open: 'Open api keys and webhooks',
    text: 'Let another system read work with a key, and tell it when work changes.',
    admin: true,
  },
  {
    path: 'payments',
    title: 'Payme and Click links',
    open: 'Open payme and click links',
    text: 'Draft a Payme or Click payment link for an invoice on a piece of work, to send to your client.',
  },
  {
    path: 'documents',
    title: 'Document templates',
    open: 'Open document templates',
    text: 'A contract, an act of completed work or an invoice, in Uzbek or Russian, saved as a file on the work.',
  },
  {
    path: 'portal',
    title: 'Client portal',
    open: 'Open client portal',
    text: 'Give a client a link to see and comment on the work you share with them, and nothing else.',
  },
  {
    path: 'inboxes',
    title: 'Shared inboxes',
    open: 'Open shared inboxes',
    text: 'Mail to a shared address is filed as work, with a reply drafted for a second person to approve.',
  },
]);

export default async function AutomationPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context } = await requireTenant(organizationId);
  const admin = context.role === 'owner' || context.role === 'admin';
  return (
    <>
      <BackLink href={`/o/${organizationId}/work`}>{t('Work')}</BackLink>
      <PageHead
        title={t('Automation')}
        description={t(
          'What can work by itself in your company, always within what people may do and with approvals where they apply.',
        )}
      />
      <div className="stack">
        {AREAS.filter((area) => admin || !area.admin).map((area) => (
          <section key={area.path} className="card fields" aria-labelledby={`${area.path}-heading`}>
            <h2 id={`${area.path}-heading`}>{t(area.title)}</h2>
            <p className="muted">{t(area.text)}</p>
            <div>
              <ActionLink variant="secondary" href={`/o/${organizationId}/automation/${area.path}`}>
                {t(area.open)}
              </ActionLink>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
