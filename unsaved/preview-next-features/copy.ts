// Every word on the public marketing pages, keyed by locale. English is written; Uzbek ('uz') and
// Russian ('ru') are added by giving MARKETING_COPY another entry of the same shape and listing the
// locale in MARKETING_LOCALES. TypeScript then refuses a translation that misses a string.
//
// Honesty rules (docs/guides/marketing-site.md): no invented prices, customers, testimonials, numbers,
// certifications or service levels. Placeholders say plainly that they are placeholders.
import type { MarketingLocale } from './helpers';

type Feature = { id: string; title: string; summary: string; points: string[] };
type Plan = { id: string; name: string; for: string; includes: string[] };
type LegalSection = { heading: string; body: string[] };

export type MarketingCopy = {
  brand: string;
  nav: {
    product: string;
    pricing: string;
    about: string;
    contact: string;
    signIn: string;
    signUp: string;
  };
  footer: {
    tagline: string;
    product: string;
    company: string;
    legal: string;
    terms: string;
    privacy: string;
    security: string;
    status: string;
    payments: string;
    demo: string;
  };
  landing: {
    badge: string;
    eyebrow: string;
    titleLine: string;
    titleEm: string;
    titleRest: string;
    lead: string;
    floating: { left: string; right: string };
    showcaseLabel: string;
    showcase: Array<{
      kind: 'work' | 'approvals' | 'assistants' | 'alerts' | 'skills';
      title: string;
      label: string;
      rows: Array<{ title: string; meta: string; status?: string }>;
    }>;
    showcaseCta: string;
    primary: string;
    demo: string;
    invite: string;
    pillarsTitle: string;
    pillars: Array<{ title: string; body: string }>;
    howTitle: string;
    how: string[];
    closingTitle: string;
    closingBody: string;
  };
  product: { title: string; lead: string; features: Feature[] };
  pricing: {
    title: string;
    lead: string;
    priceTba: string;
    plans: Plan[];
    note: string;
    cta: string;
  };
  about: {
    title: string;
    lead: string;
    mission: string[];
    foundersTitle: string;
    founders: Array<{ name: string; role: string; bio: string }>;
    founderPlaceholderNote: string;
  };
  contact: {
    title: string;
    lead: string;
    name: string;
    company: string;
    email: string;
    topic: string;
    topics: { demo: string; question: string; partnership: string };
    message: string;
    submit: string;
    privacy: string;
    noAddress: string;
    opened: string;
  };
  demo: {
    title: string;
    lead: string;
    points: string[];
    start: string;
    signUpFirst: string;
    signIn: string;
  };
  invite: {
    title: string;
    lead: string;
    signedOut: string;
    signUp: string;
    signIn: string;
    pick: string;
    none: string;
    create: string;
  };
  payments: {
    title: string;
    lead: string;
    notLive: string;
    providers: Record<'payme' | 'click' | 'paddle', string>;
    status: string;
  };
  firstDay: {
    title: string;
    lead: string;
    demoNotice: string;
    progress: string;
    states: Record<'done' | 'todo' | 'check', string>;
    steps: Record<
      'invite' | 'work' | 'assistant' | 'notifications',
      { title: string; body: string; link: string }
    >;
    inviteTitle: string;
    inviteRefused: string;
  };
  legalDraft: string;
  terms: { title: string; sections: LegalSection[] };
  privacy: { title: string; sections: LegalSection[] };
};

const en: MarketingCopy = {
  brand: 'Ensemus',
  nav: {
    home: 'Home',
    product: 'Product',
    pricing: 'Pricing',
    about: 'About',
    contact: 'Contact',
    signIn: 'Sign in',
    signUp: 'Get started',
  },
  footer: {
    tagline: 'Governed AI assistants that work beside your people.',
    product: 'Product',
    company: 'Company',
    legal: 'Legal',
    terms: 'Terms (draft)',
    privacy: 'Privacy (draft)',
    security: 'Security',
    status: 'Service status',
    payments: 'Payments',
    demo: 'Try a demo company',
  },
  landing: {
    badge: 'Early access',
    eyebrow: 'Governed AI for companies',
    titleLine: 'Your people and AI assistants,',
    titleEm: 'working',
    titleRest: ' as one team',
    lead: 'Ensemus is where your company gives work to people and assistants, sees who did what, and decides what needs a person’s approval before it happens.',
    floating: { left: 'Reviewer', right: 'Assistant' },
    showcaseLabel: 'What Ensemus covers',
    showcase: [
      {
        kind: 'work',
        title: 'Work',
        label: 'Every task has an owner',
        rows: [
          { title: 'Write the campaign brief', meta: 'Owner · Due Friday', status: 'running' },
          { title: 'Plan the launch week', meta: 'Owner · Due next week', status: 'queued' },
        ],
      },
      {
        kind: 'approvals',
        title: 'Approvals',
        label: 'People decide',
        rows: [
          { title: 'Send this email?', meta: 'Asked by an assistant', status: 'pending' },
          { title: 'Publish the price list', meta: 'Decided by a person', status: 'approved' },
        ],
      },
      {
        kind: 'assistants',
        title: 'Assistants',
        label: 'Governed AI teammates',
        rows: [
          { title: 'Drafts replies', meta: 'A person reviews before sending' },
          { title: 'Sorts documents', meta: 'Inside the limits you set' },
          { title: 'Asks before acting', meta: 'Approval rules apply' },
        ],
      },
      {
        kind: 'alerts',
        title: 'Alerts',
        label: 'What needs you',
        rows: [
          { title: 'Photos for the website', meta: 'Waiting on a supplier', status: 'blocked' },
          { title: 'Two approvals waiting', meta: 'In your inbox', status: 'awaiting_approval' },
        ],
      },
      {
        kind: 'skills',
        title: 'Skills',
        label: 'Company knowledge',
        rows: [
          { title: 'Policies', meta: 'Knowledge source' },
          { title: 'Templates', meta: 'Skill pack' },
        ],
      },
    ],
    showcaseCta: 'Get started',
    primary: 'Get started',
    demo: 'Try a demo company',
    invite: 'Invite your team',
    pillarsTitle: 'Built around control, not hype',
    pillars: [
      {
        title: 'Every task has an owner',
        body: 'Work is a record with an owner, a due date and a clear result. An assistant never holds work nobody is responsible for.',
      },
      {
        title: 'People approve what matters',
        body: 'You decide which actions wait for a person. An email, a payment or a change to a record can stop for review first.',
      },
      {
        title: 'Your data stays yours',
        body: 'Each organization is kept separate. Choose hosted, your own AI models, or a deployment you run yourself.',
      },
    ],
    howTitle: 'How a first week looks',
    how: [
      'Create your organization and invite the people who will use it.',
      'Describe the work you want done, once or on a schedule.',
      'Publish an assistant with the skills and limits you choose.',
      'Review approvals and alerts as work moves.',
    ],
    closingTitle: 'See it with sample data first',
    closingBody:
      'Open a demo company filled with clearly labelled sample work, and look around before you set up your own.',
  },
  product: {
    title: 'What Ensemus does',
    lead: 'One place for the work your company does, whether a person or an assistant does it.',
    features: [
      {
        id: 'assistants',
        title: 'Assistants',
        summary: 'AI assistants that take on defined work inside the limits you set.',
        points: [
          'Each assistant has a published version, so you know exactly what is running.',
          'Budgets, safety rules and allowed destinations are set per organization.',
          'An assistant can hand a step back to a person whenever a rule asks for one.',
        ],
      },
      {
        id: 'work',
        title: 'Work',
        summary: 'Every task is a record with an owner, a due date and a definition of done.',
        points: [
          'Assign work to people or assistants and see its status at a glance.',
          'Attach files and results to the work itself.',
          'Dependencies show what is waiting on what.',
        ],
      },
      {
        id: 'repeating-work',
        title: 'Repeating work',
        summary: 'Workflows for the jobs your company does every week or every month.',
        points: [
          'Start from a ready-made workflow or build your own.',
          'Each run is recorded, step by step, so you can see what happened.',
        ],
      },
      {
        id: 'approvals',
        title: 'Approvals',
        summary: 'Consequential actions wait for a person before they happen.',
        points: [
          'Review requests collect in one place.',
          'External actions such as sending an email can require approval first.',
          'Every decision is kept with who made it and when.',
        ],
      },
      {
        id: 'alerts',
        title: 'Alerts',
        summary: 'An inbox that tells each person what needs their attention.',
        points: [
          'Approvals waiting for you, work that is blocked, and changes you follow.',
          'Company Pulse gives an overview of how work is moving.',
        ],
      },
      {
        id: 'skills',
        title: 'Skills',
        summary: 'Reusable abilities and company knowledge your assistants draw on.',
        points: [
          'Add knowledge sources your organization controls.',
          'Install packs of skills and workflows, and decide who may use them.',
        ],
      },
    ],
  },
  pricing: {
    title: 'Pricing',
    lead: 'Three ways to run Ensemus. Prices are not published yet.',
    priceTba: 'Price to be announced',
    plans: [
      {
        id: 'cloud',
        name: 'Ensemus Cloud',
        for: 'For teams that want to start quickly.',
        includes: [
          'Hosted by Ensemus',
          'AI model providers supplied by Ensemus',
          'People, work, approvals and assistants',
        ],
      },
      {
        id: 'byom',
        name: 'Your own models',
        for: 'For companies with existing AI provider agreements.',
        includes: [
          'Hosted by Ensemus',
          'Use the AI model providers you choose, with your own keys',
          'You pay those providers directly',
        ],
      },
      {
        id: 'sovereign',
        name: 'Ensemus Sovereign',
        for: 'For organizations that must run everything themselves.',
        includes: [
          'Runs on infrastructure you control',
          'Your database, file storage and AI models',
          'You operate, secure and back up the deployment',
        ],
      },
    ],
    note: 'Plan contents may change before launch. Payments are not live yet.',
    cta: 'Ask about pricing',
  },
  about: {
    title: 'About Ensemus',
    lead: 'We are building the place where companies put AI to work without giving up control.',
    mission: [
      'We believe AI assistants belong beside people, not in place of the judgement that keeps a company safe.',
      'So we build software where every task has an owner, every consequential action can wait for a person, and every organization keeps its data its own.',
      'We are starting in Uzbekistan and building for companies everywhere.',
    ],
    foundersTitle: 'Founders',
    founders: [
      {
        name: '[Founder name]',
        role: 'Co-founder',
        bio: '[A sentence or two about this founder.]',
      },
      {
        name: '[Founder name]',
        role: 'Co-founder',
        bio: '[A sentence or two about this founder.]',
      },
    ],
    founderPlaceholderNote:
      'Placeholder: founder names and biographies are filled in before launch.',
  },
  contact: {
    title: 'Contact us',
    lead: 'Ask for a demo or send us a question. This opens your own email program with your message filled in; nothing is sent or stored until you send it.',
    name: 'Your name',
    company: 'Company',
    email: 'Your email',
    topic: 'Topic',
    topics: { demo: 'Request a demo', question: 'Ask a question', partnership: 'Partnership' },
    message: 'Message',
    submit: 'Write the email',
    privacy: 'We use what you send only to answer you.',
    opened: 'Your email program should open with your message. Send it from there.',
    noAddress:
      'Our contact address is not published yet. Until it is, sign up and use your organization’s Account → Support page, or try the demo company.',
  },
  demo: {
    title: 'Try a demo company',
    lead: 'We create a separate organization for you, filled with sample work, so you can look around without touching real data.',
    points: [
      'Its name starts with “Demo company (sample data)”, and every sample item says “Sample”.',
      'It is yours alone. Delete or leave it whenever you want.',
      'Nothing in it is sent to anyone.',
    ],
    start: 'Open a demo company',
    signUpFirst: 'Create a free account to open the demo',
    signIn: 'I already have an account',
  },
  invite: {
    title: 'Invite your team',
    lead: 'People join your organization by invitation. Each invitation link works once, for the address you invited, and expires in 7 days.',
    signedOut: 'Create your organization first, then invite people from its first-day checklist.',
    signUp: 'Create an account',
    signIn: 'Sign in',
    pick: 'Choose the organization to invite people to:',
    none: 'You do not belong to an organization yet.',
    create: 'Set up your organization',
  },
  payments: {
    title: 'Payments',
    lead: 'How you will pay for Ensemus.',
    notLive:
      'Payments are not live yet. Nothing on this page takes a payment, and no card or account details are collected.',
    providers: {
      payme: 'Pay in Uzbek soum with Payme.',
      click: 'Pay in Uzbek soum with Click.',
      paddle: 'Pay by international card through Paddle.',
    },
    status: 'Not connected yet',
  },
  firstDay: {
    title: 'Your first day',
    lead: 'Four steps that get your organization working. Do them in any order.',
    demoNotice:
      'This is a demo company. Everything in it is sample data, and you can leave it whenever you want.',
    progress: '{done} of {total} confirmed',
    states: { done: 'Done', todo: 'To do', check: 'Check yourself' },
    steps: {
      invite: {
        title: 'Invite people',
        body: 'Bring in the people who will give and review work.',
        link: 'Open people and teams',
      },
      work: {
        title: 'Create your first work',
        body: 'Describe an outcome you want, with an owner and a due date.',
        link: 'Describe an outcome',
      },
      assistant: {
        title: 'Publish an assistant',
        body: 'Choose what an assistant may do, then publish a version.',
        link: 'Open assistants',
      },
      notifications: {
        title: 'Set up notifications',
        body: 'See what reaches your inbox: approvals, blocked work and changes you follow.',
        link: 'Open your inbox',
      },
    },
    inviteTitle: 'Invite your team',
    inviteRefused:
      'Only owners and administrators can invite people. Ask one of them to send an invitation.',
  },
  legalDraft: 'Draft for lawyer review. This text is not yet in force and is not legal advice.',
  terms: {
    title: 'Terms of service',
    sections: [
      {
        heading: 'Who these terms are between',
        body: [
          'These terms are between the organization that uses Ensemus and the Ensemus legal entity named here once it is confirmed: [legal entity name and registered address].',
        ],
      },
      {
        heading: 'Your organization and its data',
        body: [
          'Your organization owns the content it puts into Ensemus. We process it to provide the service and as your organization’s settings and policies direct.',
          'Organization owners and administrators decide who has access and which actions need approval.',
        ],
      },
      {
        heading: 'AI assistants',
        body: [
          'Assistants act within the limits your organization sets. People in your organization remain responsible for decisions they approve.',
          'AI output can be wrong. Review it before relying on it.',
        ],
      },
      {
        heading: 'Acceptable use',
        body: [
          'Do not use Ensemus to break the law, to harm others, or to access another organization’s data.',
        ],
      },
      {
        heading: 'Payments',
        body: [
          'Prices, billing periods and refund terms will be added here before payments go live.',
        ],
      },
      {
        heading: 'Liability, termination and governing law',
        body: ['[To be drafted with counsel, including the governing law and courts.]'],
      },
    ],
  },
  privacy: {
    title: 'Privacy notice',
    sections: [
      {
        heading: 'What we collect',
        body: [
          'Account details such as your name and email address, the content your organization puts into Ensemus, and technical records needed to run and secure the service.',
        ],
      },
      {
        heading: 'How we use it',
        body: [
          'To provide the service, keep it secure, answer support requests and meet legal obligations. We do not sell personal data.',
        ],
      },
      {
        heading: 'AI model providers',
        body: [
          'When AI features are in use, content may be sent to the AI model providers your organization’s mode and policy allow. Your organization can see and limit those destinations.',
        ],
      },
      {
        heading: 'Where data is kept and for how long',
        body: [
          '[Hosting locations, retention periods and cross-border transfer terms, to be confirmed with counsel under the laws of Uzbekistan and other applicable laws.]',
        ],
      },
      {
        heading: 'Your rights and contact',
        body: [
          'You can ask to see, correct or delete your personal data. [Data protection contact to be published.]',
        ],
      },
    ],
  },
};

export const MARKETING_COPY: Record<MarketingLocale, MarketingCopy> = { en };

export function marketingCopy(locale: MarketingLocale = 'en'): MarketingCopy {
  return MARKETING_COPY[locale];
}
