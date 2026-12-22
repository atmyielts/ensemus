// Everything that works by itself, or saves typing (ADR-053 on), and the area of the menu people look for it in
// (ADR-081). The menu, the search and "What you can do" read this list, so a feature added here is found in each.
import type { NavigationIcon } from '../components/navigation-model';
import { phrases } from './text';

/** The area of the menu each one lives in (ADR-081). Its address does not say, and does not change. */
export type AutomationHome = 'clients' | 'assistants' | 'automation' | 'approvals' | 'inbox';

export type AutomationArea = {
  path: string;
  home: AutomationHome;
  icon: NavigationIcon;
  title: string;
  text: string;
  admin?: boolean;
};

const AREAS: readonly AutomationArea[] = phrases([
  {
    path: 'rules',
    home: 'automation',
    icon: 'studio',
    title: 'Rules',
    text: 'Act on work by itself when it is overdue, due soon, changes, or when an email or a call arrives.',
    admin: true,
  },
  {
    path: 'assistants',
    home: 'assistants',
    icon: 'assistants',
    title: 'Ready-made assistants',
    text: 'Install an accountant, HR onboarding, sales follow-up, support triage or procurement assistant, with its skills and a starter workflow.',
    admin: true,
  },
  {
    path: 'examples',
    home: 'assistants',
    icon: 'work',
    title: 'Example tasks',
    text: 'Save example tasks for an assistant and check, before publishing, whether a change makes each one better or worse.',
    admin: true,
  },
  {
    path: 'digests',
    home: 'inbox',
    icon: 'inbox',
    title: 'Your digests',
    text: 'A daily or weekly summary of what waits for you, by email or on Telegram.',
  },
  {
    path: 'approvals',
    home: 'approvals',
    icon: 'approvals',
    title: 'Approval rules',
    text: 'Ask a second person to agree to some steps, and approve steps like one you just approved for a day.',
  },
  {
    path: 'handoffs',
    home: 'automation',
    icon: 'arrow',
    title: 'Handoffs between assistants',
    text: 'When one assistant finishes, offer the work to the next. Accepting starts it with the usual approvals.',
  },
  {
    path: 'retries',
    home: 'automation',
    icon: 'work',
    title: 'Retried runs',
    text: 'Assistant runs that stopped on a passing problem are tried again, at most twice, and you hear how it ended.',
  },
  {
    path: 'scorecards',
    home: 'assistants',
    icon: 'usage',
    title: 'Assistant cost and quality',
    text: 'What each assistant spent, how often it finished well, and how often people refused its steps.',
    admin: true,
  },
  {
    path: 'memory',
    home: 'assistants',
    icon: 'knowledge',
    title: 'Assistant memory',
    text: 'See the company facts assistants are given, and have one forgotten.',
    admin: true,
  },
  {
    path: 'payments',
    home: 'clients',
    icon: 'usage',
    title: 'Payme and Click links',
    text: 'Draft a Payme or Click payment link for an invoice on a piece of work, to send to your client.',
  },
  {
    path: 'documents',
    home: 'clients',
    icon: 'knowledge',
    title: 'Document templates',
    text: 'A contract, an act of completed work or an invoice, in Uzbek or Russian, saved as a file on the work.',
  },
  {
    path: 'portal',
    home: 'clients',
    icon: 'clients',
    title: 'Client portal',
    text: 'Give a client a link to see and comment on the work you share with them, and nothing else.',
  },
  {
    path: 'inboxes',
    home: 'clients',
    icon: 'inbox',
    title: 'Shared inboxes',
    text: 'Mail to a shared address is filed as work, with a reply drafted for a second person to approve.',
  },
]);

/** The ones this person may open. Each page checks again. */
export const automationAreas = (role: string): readonly AutomationArea[] =>
  AREAS.filter((area) => !area.admin || role === 'owner' || role === 'admin');
