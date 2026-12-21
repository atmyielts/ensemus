// Everything that works by itself, or saves typing (ADR-053 on), in the groups people look for it in (ADR-080). The
// Automation page and the search both read this list, so a feature added here can be found in either.
import type { NavigationIcon } from '@/components/navigation-model';
import { phrases } from './text';

export type AutomationGroup = 'clients' | 'itself' | 'helpers' | 'control';

export const AUTOMATION_GROUPS: ReadonlyArray<{ key: AutomationGroup; title: string }> = phrases([
  { key: 'clients', title: 'For your clients' },
  { key: 'itself', title: 'Done for you' },
  { key: 'helpers', title: 'Your assistants' },
  { key: 'control', title: 'Checks and other systems' },
]);

export type AutomationArea = {
  path: string;
  group: AutomationGroup;
  icon: NavigationIcon;
  title: string;
  text: string;
  admin?: boolean;
};

const AREAS: readonly AutomationArea[] = phrases([
  {
    path: 'rules',
    group: 'itself',
    icon: 'studio',
    title: 'Rules',
    text: 'Act on work by itself when it is overdue, due soon, changes, or when an email or a call arrives.',
    admin: true,
  },
  {
    path: 'assistants',
    group: 'helpers',
    icon: 'assistants',
    title: 'Ready-made assistants',
    text: 'Install an accountant, HR onboarding, sales follow-up, support triage or procurement assistant, with its skills and a starter workflow.',
    admin: true,
  },
  {
    path: 'examples',
    group: 'helpers',
    icon: 'work',
    title: 'Example tasks',
    text: 'Save example tasks for an assistant and check, before publishing, whether a change makes each one better or worse.',
    admin: true,
  },
  {
    path: 'digests',
    group: 'itself',
    icon: 'inbox',
    title: 'Your digests',
    text: 'A daily or weekly summary of what waits for you, by email or on Telegram.',
  },
  {
    path: 'approvals',
    group: 'control',
    icon: 'approvals',
    title: 'Approval rules',
    text: 'Ask a second person to agree to some steps, and approve steps like one you just approved for a day.',
  },
  {
    path: 'handoffs',
    group: 'itself',
    icon: 'arrow',
    title: 'Handoffs between assistants',
    text: 'When one assistant finishes, offer the work to the next. Accepting starts it with the usual approvals.',
  },
  {
    path: 'retries',
    group: 'itself',
    icon: 'work',
    title: 'Retried runs',
    text: 'Assistant runs that stopped on a passing problem are tried again, at most twice, and you hear how it ended.',
  },
  {
    path: 'scorecards',
    group: 'helpers',
    icon: 'usage',
    title: 'Assistant cost and quality',
    text: 'What each assistant spent, how often it finished well, and how often people refused its steps.',
    admin: true,
  },
  {
    path: 'memory',
    group: 'helpers',
    icon: 'knowledge',
    title: 'Assistant memory',
    text: 'See the company facts assistants are given, and have one forgotten.',
    admin: true,
  },
  {
    path: 'audit',
    group: 'control',
    icon: 'safety',
    title: 'Audit export',
    text: 'Download a range of your company’s audit log as one file, with a checksum an auditor can verify.',
    admin: true,
  },
  {
    path: 'developers',
    group: 'control',
    icon: 'connections',
    title: 'API keys and webhooks',
    text: 'Let another system read work with a key, and tell it when work changes.',
    admin: true,
  },
  {
    path: 'payments',
    group: 'clients',
    icon: 'usage',
    title: 'Payme and Click links',
    text: 'Draft a Payme or Click payment link for an invoice on a piece of work, to send to your client.',
  },
  {
    path: 'documents',
    group: 'clients',
    icon: 'knowledge',
    title: 'Document templates',
    text: 'A contract, an act of completed work or an invoice, in Uzbek or Russian, saved as a file on the work.',
  },
  {
    path: 'portal',
    group: 'clients',
    icon: 'clients',
    title: 'Client portal',
    text: 'Give a client a link to see and comment on the work you share with them, and nothing else.',
  },
  {
    path: 'inboxes',
    group: 'clients',
    icon: 'inbox',
    title: 'Shared inboxes',
    text: 'Mail to a shared address is filed as work, with a reply drafted for a second person to approve.',
  },
]);

/** The ones this person may open. Each page checks again. */
export const automationAreas = (role: string): readonly AutomationArea[] =>
  AREAS.filter((area) => !area.admin || role === 'owner' || role === 'admin');
