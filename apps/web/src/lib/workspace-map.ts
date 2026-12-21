// What each place is for, in one line (ADR-081). The menu gives the places and their order; this gives them words, so
// "What you can do", the Automation page and the search say the same thing about the same page.
import {
  visibleSettings,
  workspaceNavigation,
  type NavigationIcon,
  type NavItem,
} from '../components/navigation-model';
import { SETTINGS_GROUPS } from '../components/settings-destinations';
import { can } from '@ensemus/domain/policy';
import { accountDestinations } from './account-destinations';
import { automationAreas } from './automation-areas';
import type { HiddenArea } from './feature-off';
import { phrases, type Text } from './text';

export type MapInput = { base: string; role: string; hidden: ReadonlySet<HiddenArea> };
export type MapPage = { href: string; label: string; description: string; icon: NavigationIcon };
export type MapArea = MapPage & { pages: MapPage[] };
export type MapGroup = { label: string; areas: MapArea[] };

/** By address. The features that describe themselves, in their own lists, are not repeated here. */
const ABOUT = new Map<string, string>(
  phrases([
    ['', 'What needs you today. You choose what is on it.'],
    ['pulse', 'What is late, stuck or needs somebody across the company.'],
    ['what-you-can-do', 'Everything Ensemus does, on one page.'],
    ['assistant', 'Ask for an answer, a draft or a reply. You check it before anything is sent.'],
    ['work', 'Everything that needs doing, who does it and when it is due.'],
    ['work/repeating', 'Tasks that make themselves every day, week or month.'],
    ['compose', 'Describe what you need in your own words, and it becomes tasks.'],
    ['studio/runs', 'Processes under way, step by step.'],
    ['approvals', 'What waits for your yes or no before it goes out.'],
    ['external-actions', 'What was sent or changed in other tools, with proof.'],
    ['inbox', 'News about your work: mentions, comments and changes.'],
    ['notifications', 'Choose which news also comes by email.'],
    ['notifications/alerts', 'Hear about urgent things on Telegram or by phone.'],
    ['meetings', 'Notes and recordings, and the tasks that came out of them.'],
    ['clients', 'Who you work for, and everything you do for them.'],
    ['onboarding', 'Start a new client with the usual tasks ready made.'],
    ['people', 'Who works here, in which team, and what they may do.'],
    ['knowledge', 'Your company’s documents and facts, kept where everyone can find them.'],
    ['knowledge/ask', 'Ask a question and get an answer from your documents, with its source.'],
    ['pages', 'Your own pages of notes, lists and shortcuts. Share the ones you want to.'],
    ['objects', 'Your own lists: equipment, contracts, vehicles, anything you keep track of.'],
    ['knowledge/facts', 'What was found in your documents, checked by a person.'],
    ['knowledge/answers', 'The questions you asked, and the answers you got.'],
    ['knowledge/search', 'Look for the exact words in your documents.'],
    ['knowledge/graph', 'How your clients, work, people and documents are connected.'],
    ['settings/conversations', 'What people ask their assistants, and what comes of it.'],
    ['records', 'Contacts, deals and other data brought in from your other tools.'],
    ['assistants', 'What assistants are doing now and what they finished. Stop one here.'],
    ['studio/agents', 'Make your own assistant: say what it helps with and its limits.'],
    ['settings/agents', 'The published assistants, and going back to an earlier version.'],
    ['skills', 'Abilities you can add to an assistant.'],
    ['automation', 'What works by itself, always within what people may do.'],
    ['studio', 'Where assistants and processes are built, tried and published.'],
    ['studio/workflows', 'Lay out a process once, and run it the same way every time.'],
    ['studio/reviews', 'Check what a colleague built before people use it.'],
    ['packs', 'Ready sets of processes for sales, marketing and HR.'],
    ['settings', 'Sign-in, connected tools, AI and data for the whole company.'],
    ['settings/connections', 'Connect your own email and calendar.'],
    ['account', 'Your plan, help from support, and your company’s data.'],
  ] as const),
);
const ABOUT_HELP = phrases(['How to do each thing, step by step.'] as const)[0];
/** The area, where its first page is listed under a name and a line of its own. */
const ABOUT_ASSISTANTS = phrases([
  'Your company’s assistants: what they do, how to make one and what they cost.',
] as const)[0];

export function workspaceMap(t: Text, input: MapInput): MapGroup[] {
  const { base, role, hidden } = input;
  const settings = visibleSettings(role, hidden);
  const about = new Map<string, string>([
    ...[...ABOUT].map(([path, text]) => [path ? `${base}/${path}` : base, text] as const),
    ...automationAreas(role).map((area) => [`${base}/automation/${area.path}`, area.text] as const),
    ...accountDestinations(base.slice('/o/'.length), role).map(
      (item) => [item.href, item.description] as const,
    ),
    ['/help', ABOUT_HELP],
  ]);
  const describe = ({ href, label, icon }: NavItem): MapPage => ({
    href,
    label: t(label),
    icon,
    description: t(about.get(href) ?? ''),
  });
  return workspaceNavigation({ ...input, unread: 0, pending: 0 }).map((group) => ({
    label: t(group.label),
    areas: group.items.flatMap((item): MapArea[] => {
      if (item.href !== `${base}/settings`)
        return [
          {
            ...describe(item),
            ...(item.children?.some(({ href }) => href === item.href)
              ? { description: t(ABOUT_ASSISTANTS) }
              : {}),
            pages: (item.children ?? []).map(describe),
          },
        ];
      // Administration has the most in it, so each of its parts is shown with its own pages.
      return SETTINGS_GROUPS.flatMap((part) => {
        const pages = settings
          .filter(({ group: key }) => key === part.key)
          .map((each) => ({
            href: `${base}/${each.path}`,
            label: t(each.label),
            description: t(each.description),
            icon: each.icon,
          }));
        return pages.length > 0
          ? [
              {
                href: `${base}/settings#settings-${part.key}`,
                label: t(part.title),
                description: t(part.text),
                icon: pages[0]!.icon,
                pages,
              },
            ]
          : [];
      });
    }),
  }));
}

/** The other pages of an area, each with its line, for the cards on its first page (ADR-084). */
export const pagesBeside = (t: Text, input: MapInput, path: string): MapPage[] =>
  workspaceMap(t, input)
    .flatMap(({ areas }) => areas)
    .filter(({ href }) => href === `${input.base}/${path}`)
    .flatMap(({ href, pages }) => pages.filter((page) => page.href !== href));

/** What people most often come to do, said as doing it. Each leads straight to the form or the box for it. */
export function firstSteps(t: Text, { base, role, hidden }: MapInput) {
  const steps: { href: string; label: string; icon: NavigationIcon; allowed: boolean }[] = [
    {
      href: `${base}/work/new`,
      label: t('Give someone a task'),
      icon: 'work',
      allowed: can(role, 'work.create'),
    },
    {
      href: `${base}/assistant`,
      label: t('Ask your assistant'),
      icon: 'assistants',
      allowed: true,
    },
    {
      href: `${base}/knowledge/ask`,
      label: t('Ask about your company'),
      icon: 'search',
      allowed: true,
    },
    {
      href: `${base}/knowledge/new`,
      label: t('Add a document'),
      icon: 'knowledge',
      allowed: can(role, 'knowledge.add'),
    },
    {
      href: `${base}/clients`,
      label: t('Add a client'),
      icon: 'clients',
      allowed: can(role, 'client.manage'),
    },
    {
      href: `${base}/people?show=invitations`,
      label: t('Invite a colleague'),
      icon: 'people',
      allowed: can(role, 'member.invite'),
    },
    {
      href: `${base}/work/repeating/new`,
      label: t('Make a task repeat'),
      icon: 'approvals',
      allowed: can(role, 'work.create'),
    },
    {
      href: `${base}/settings/connections`,
      label: t('Connect your email'),
      icon: 'connections',
      allowed: !hidden.has('connections'),
    },
    {
      href: `${base}/settings/assistant`,
      label: t('Give everyone an assistant'),
      icon: 'settings',
      allowed: can(role, 'agent.publish'),
    },
  ];
  return steps.filter(({ allowed }) => allowed);
}
