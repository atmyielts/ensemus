// The public website's structure and the facts it states. Kept as data so tests hold it to the rules: no
// prices, customers, testimonials, certifications or invented numbers; the founders as they are; and a
// changelog made only of features that shipped.

export type NavLink = { href: string; label: string };

export const PRIMARY_NAV: readonly NavLink[] = [
  { href: '/product', label: 'Product' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/trust', label: 'Trust' },
  { href: '/docs', label: 'Docs' },
  { href: '/about', label: 'About' },
];

export const FOOTER_NAV: readonly { title: string; links: readonly NavLink[] }[] = [
  {
    title: 'Product',
    links: [
      { href: '/product', label: 'Features' },
      { href: '/pricing', label: 'Pricing' },
      { href: '/changelog', label: 'What’s new' },
      { href: '/docs', label: 'Docs' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/careers', label: 'Careers' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Trust',
    links: [
      { href: '/trust', label: 'Security and trust' },
      { href: '/security', label: 'Report a concern' },
      { href: '/status', label: 'Service status' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/privacy', label: 'Privacy' },
      { href: '/terms', label: 'Terms' },
    ],
  },
];

/** True when a nav link is the page being shown, or a parent of it. */
export function isCurrent(href: string, pathname: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const FOUNDERS = [
  { name: 'Muhammadjaʼfar Gʻofirov', role: 'Co-founder' },
  { name: 'Fazliddin Dehqonov', role: 'Co-founder' },
] as const;

/** Two letters for an avatar, from the first letters of the first two words. */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0]?.toUpperCase() ?? '')
    .join('');
}

export const PAYMENT_PROVIDERS = [
  { name: 'Payme', where: 'Uzbekistan' },
  { name: 'Click', where: 'Uzbekistan' },
  { name: 'Paddle', where: 'International cards' },
] as const;

export type Mode = {
  id: 'cloud' | 'byom' | 'sovereign';
  name: string;
  summary: string;
  points: string[];
};

/** The three ways to run Ensemus. */
export const MODES: readonly Mode[] = [
  {
    id: 'cloud',
    name: 'Ensemus Cloud',
    summary: 'We run Ensemus for you, AI models included.',
    points: [
      'Nothing to install or look after.',
      'AI models included, used under your organization’s rules.',
      'Your data stays yours.',
    ],
  },
  {
    id: 'byom',
    name: 'Your own models',
    summary: 'We run Ensemus. You bring the AI providers you already use.',
    points: [
      'Connect your own AI providers with your own keys.',
      'Pay your providers directly.',
      'Your rules decide what each model may see.',
    ],
  },
  {
    id: 'sovereign',
    name: 'Ensemus Sovereign',
    summary: 'All of Ensemus, on infrastructure you control.',
    points: [
      'Your servers, your storage, your models.',
      'Runs independently of Ensemus-hosted services.',
      'Nothing leaves unless you choose to send it.',
    ],
  },
];

export type Release = { date: string; title: string; items: string[] };

/** What shipped, newest first, in plain words. Each item is a feature that is in the product today. */
export const RELEASES: readonly Release[] = [
  {
    date: '2026-12-18',
    title: 'Talk to your assistants',
    items: [
      'Ask an assistant for what you need on any piece of work, in your own words, and keep the conversation going.',
      'See each assistant’s track record: what it did, what people turned down, and what it cost.',
      'A monthly report of what your assistants did.',
      'Repeating work that creates itself on its dates, and can hand each one to an assistant.',
      'Describe a workflow in plain words to start building it.',
      'Save your filters, and change many pieces of work at once.',
      'Alerts through Telegram and on your phone.',
      'Try Ensemus on an example company before you add your own.',
      'Menus in Uzbek and Russian.',
    ],
  },
  {
    date: '2026-12-16',
    title: 'One inbox for every decision',
    items: [
      'One inbox for every decision waiting on you.',
      'Everything updates as it happens, without reloading.',
      'See work as a list, a board or a calendar, and filter, sort and search it.',
      'Comment on work with the people who can see it.',
      'A page of its own for every client, project, person and team.',
      'Home shows what is new since your last visit.',
      'An API to connect your clients, projects, people and teams to your own systems.',
    ],
  },
  {
    date: '2026-11-24',
    title: 'Meetings and shared work',
    items: [
      'Meeting notes become summaries and suggested work, with everyone’s consent.',
      'Teach assistants your team’s way of working with skills you review first.',
      'Share chosen work between workspaces.',
      'Choose where your workspace’s data is kept, where there is more than one region.',
      'Easier to get around on a phone.',
    ],
  },
  {
    date: '2026-11-23',
    title: 'Invitations and connections',
    items: [
      'Invite coworkers with a private link.',
      'Connect the business tools you already use.',
      'A fresh, compact design.',
    ],
  },
  {
    date: '2026-11-21',
    title: 'Department packs',
    items: [
      'Marketing: plan campaigns and check every claim before anything goes out.',
      'HR: keep HR records private, and welcome new people with an onboarding checklist.',
      'Add a pack after a review, and remove it without losing anything.',
    ],
  },
  {
    date: '2026-11-12',
    title: 'More models, and documents',
    items: [
      'More AI providers to choose from, including Gemini, Azure OpenAI and Amazon Bedrock.',
      'Assistants can read PDF and Office documents. Files can be checked for malware first.',
      'Every assistant is tested before it is published.',
      'Backups can run on a schedule.',
    ],
  },
];
