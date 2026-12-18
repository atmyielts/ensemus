// Pure helpers behind the public marketing pages and the launch features. No I/O here, so the unit
// tests in tests/unit/marketing-helpers.test.ts cover them without a database or a browser.

/** Languages the marketing copy is written in. English first; add 'uz' and 'ru' to MARKETING_COPY. */
export const MARKETING_LOCALES = ['en'] as const;
export type MarketingLocale = (typeof MARKETING_LOCALES)[number];

/** Picks a supported locale from a requested one, falling back to English. */
export function marketingLocale(requested: string | undefined | null): MarketingLocale {
  const short = (requested ?? '').toLowerCase().split(/[-_]/)[0];
  return (MARKETING_LOCALES as readonly string[]).includes(short ?? '')
    ? (short as MarketingLocale)
    : 'en';
}

/**
 * The contact address the public pages offer. Empty until the founders publish one: the contact page
 * then says so instead of pointing at an address that does not exist.
 */
export const MARKETING_CONTACT_EMAIL = '';

export type ContactRequest = {
  name: string;
  company: string;
  email: string;
  topic: 'demo' | 'question' | 'partnership';
  message: string;
};

const TOPIC_SUBJECT: Record<ContactRequest['topic'], string> = {
  demo: 'Demo request',
  question: 'Question about Ensemus',
  partnership: 'Partnership',
};

/**
 * A mailto: link that opens the visitor's own mail program with their request filled in. Nothing is
 * sent or stored by Ensemus. Returns null when no contact address is published yet.
 */
export function contactMailto(to: string, request: ContactRequest): string | null {
  const address = to.trim();
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address)) return null;
  const subject = `${TOPIC_SUBJECT[request.topic]}${request.company.trim() ? ` from ${request.company.trim()}` : ''}`;
  const body = [
    `Name: ${request.name.trim()}`,
    `Company: ${request.company.trim()}`,
    `Reply to: ${request.email.trim()}`,
    '',
    request.message.trim().slice(0, 4000),
  ].join('\n');
  return `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Marks an organization as the generated demo. The label is visible wherever the name shows. */
export const DEMO_ORGANIZATION_PREFIX = 'Demo company (sample data)';

export function demoOrganizationName(now: Date): string {
  return `${DEMO_ORGANIZATION_PREFIX} ${now.toISOString().slice(0, 10)}`;
}

export function isDemoOrganization(name: string): boolean {
  return name.startsWith(DEMO_ORGANIZATION_PREFIX);
}

/** Sample work a demo organization starts with. Every title says it is sample data. */
export const DEMO_SAMPLE_WORK: ReadonlyArray<{ title: string; objective: string }> = [
  {
    title: 'Sample: Prepare the monthly client report',
    objective:
      'Sample data. Collect this month’s figures and draft the report for a person to approve.',
  },
  {
    title: 'Sample: Onboard a new supplier',
    objective: 'Sample data. Gather the supplier’s documents and check them against the checklist.',
  },
  {
    title: 'Sample: Answer incoming customer questions',
    objective:
      'Sample data. Sort new questions and draft replies that a person reviews before sending.',
  },
];

export type FirstDayKey = 'invite' | 'work' | 'assistant' | 'notifications';
export type FirstDayState = 'done' | 'todo' | 'check';

export type FirstDayFacts = {
  /** People in the organization, including the one looking. */
  members?: number;
  /** Invitations still open. */
  openInvitations?: number;
  /** Work items the organization has. */
  work?: number;
};

export type FirstDayStep = { key: FirstDayKey; state: FirstDayState; path: string };

/**
 * The first-day checklist. A step is 'done' only when a record proves it, 'todo' when the records say
 * it is not, and 'check' when this page cannot tell and the person should look for themselves.
 */
export function firstDaySteps(facts: FirstDayFacts): FirstDayStep[] {
  const known = (value: number | undefined) => typeof value === 'number';
  const invited =
    known(facts.members) || known(facts.openInvitations)
      ? (facts.members ?? 0) > 1 || (facts.openInvitations ?? 0) > 0
        ? 'done'
        : 'todo'
      : 'check';
  const work = known(facts.work) ? ((facts.work ?? 0) > 0 ? 'done' : 'todo') : 'check';
  return [
    { key: 'invite', state: invited, path: '/people' },
    { key: 'work', state: work, path: '/compose' },
    { key: 'assistant', state: 'check', path: '/assistants' },
    { key: 'notifications', state: 'check', path: '/inbox' },
  ];
}

export function firstDayProgress(steps: FirstDayStep[]): { done: number; total: number } {
  return { done: steps.filter((step) => step.state === 'done').length, total: steps.length };
}

export type PaymentProvider = {
  id: 'payme' | 'click' | 'paddle';
  name: string;
  region: string;
  live: false;
};

/** The processors Ensemus plans to accept. None is connected: `live` is false for every one. */
export const PAYMENT_PROVIDERS: readonly PaymentProvider[] = [
  { id: 'payme', name: 'Payme', region: 'Uzbekistan', live: false },
  { id: 'click', name: 'Click', region: 'Uzbekistan', live: false },
  { id: 'paddle', name: 'Paddle', region: 'International cards', live: false },
];
