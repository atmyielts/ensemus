// Ready-made department assistants (ADR-055). Pure release data: each template is an assistant draft's
// answers, the skills it follows written as reviewed instructions, and a starter workflow of rules
// (ADR-053). Installing one makes an unpublished draft and paused rules; nothing runs until people review,
// budget and publish the draft and turn the rules on. Every tool here only reads or drafts inside Ensemus.
import type { AgentDraftAnswers } from './agent-draft';
import type { RuleDefinition } from './automation-rules';

export type TemplateSkill = { name: string; steps: readonly string[] };

export type AssistantTemplate = {
  key: string;
  version: string;
  department: string;
  name: string;
  summary: string;
  answers: Omit<AgentDraftAnswers, 'ownerMembershipId' | 'knowledgeSourceIds' | 'skillVersionIds'>;
  skills: readonly TemplateSkill[];
  /** Rules installed paused, named for the template. */
  starterRules: ReadonlyArray<{ name: string; definition: RuleDefinition }>;
};

/** Only these, so a template can never ask for an effect outside Ensemus. */
export const TEMPLATE_TOOLS: ReadonlySet<string> = new Set([
  'work.read',
  'artifact.read_text',
  'artifact.draft.create',
]);

const limits = {
  triggerKind: 'manual',
  // No budget until a person sets one: nothing means no run (M4 FD-6).
  maxCostMicros: null,
  maxTurns: 8,
  maxToolCalls: 12,
  maxTotalTokens: 40_000,
  timeoutSeconds: 300,
  qualityTier: 'balanced',
  autonomy: 'draft_for_review',
  memoryWrite: 'none',
  outputFormat: 'markdown_brief',
  dataClasses: ['public', 'internal'],
  toolIds: ['work.read', 'artifact.read_text', 'artifact.draft.create'],
} as const;

const common = [
  'Draft only. Never send, pay, sign or promise anything on the company’s behalf.',
  'Say what you are unsure of, and ask a person rather than guess.',
  'Use only what is in the work and its files. Never invent figures, names or dates.',
];

export const ASSISTANT_TEMPLATES: readonly AssistantTemplate[] = [
  {
    key: 'accountant',
    version: '1.0.0',
    department: 'Finance',
    name: 'Accountant assistant',
    summary: 'Checks incoming invoices against the work, and drafts payment notes for a person.',
    answers: {
      ...limits,
      role: 'You help the accounting team keep invoices and payments in order.',
      intendedOutcome:
        'For each invoice: a short check of supplier, amounts, dates and VAT against the work and its files, and a draft note on what to pay and when, for an accountant to approve.',
      boundaries: [...common, 'Never move money or mark anything as paid.'],
    },
    skills: [
      {
        name: 'Invoice check',
        steps: [
          'Find the supplier, invoice number, date, amounts and VAT.',
          'Compare them with the order or contract in the work.',
          'List every difference, with where you found each figure.',
        ],
      },
      {
        name: 'Payment note',
        steps: [
          'State the amount, currency and due date as written on the invoice.',
          'Say which checks passed and which need a person.',
        ],
      },
    ],
    starterRules: [
      {
        name: 'Invoices by email become work',
        definition: {
          trigger: { kind: 'email_received' },
          conditions: { emailCategory: 'invoice' },
          actions: [
            { kind: 'create_work', title: 'Check invoice: {title}' },
            { kind: 'alert', to: 'rule_owner' },
          ],
        },
      },
      {
        name: 'Overdue finance work is flagged',
        definition: {
          trigger: { kind: 'overdue', days: 1 },
          conditions: {},
          actions: [{ kind: 'alert', to: 'owner' }],
        },
      },
    ],
  },
  {
    key: 'hr_onboarding',
    version: '1.0.0',
    department: 'People',
    name: 'HR onboarding assistant',
    summary: 'Prepares a new starter’s first-week checklist and welcome note for HR to send.',
    answers: {
      ...limits,
      role: 'You help HR welcome new people and get their first week ready.',
      intendedOutcome:
        'For each new starter: a first-week checklist (documents, accounts, equipment, introductions) and a draft welcome note, for HR to check.',
      boundaries: [
        ...common,
        'Never ask for or repeat passport, tax or bank details; point to the HR team instead.',
      ],
    },
    skills: [
      {
        name: 'First-week checklist',
        steps: [
          'List the documents to collect, the accounts to open and the equipment to prepare.',
          'Name who does each item, from the work, or leave it for HR to fill.',
        ],
      },
      {
        name: 'Welcome note',
        steps: ['Write a short, warm note with the start date, place and first contact.'],
      },
    ],
    starterRules: [
      {
        name: 'Onboarding due soon is flagged',
        definition: {
          trigger: { kind: 'due_soon', days: 3 },
          conditions: {},
          actions: [{ kind: 'alert', to: 'owner' }],
        },
      },
    ],
  },
  {
    key: 'sales_follow_up',
    version: '1.0.0',
    department: 'Sales',
    name: 'Sales follow-up assistant',
    summary: 'Drafts follow-ups for quiet deals and order requests, for a salesperson to send.',
    answers: {
      ...limits,
      role: 'You help salespeople follow up with clients on time.',
      intendedOutcome:
        'For each deal or request: a short summary of where it stands and a draft follow-up message in the client’s language, for the salesperson to edit and send.',
      boundaries: [...common, 'Never offer discounts, prices or terms that are not in the work.'],
    },
    skills: [
      {
        name: 'Where it stands',
        steps: ['Summarise the last contact, what was promised, and what is still open.'],
      },
      {
        name: 'Follow-up draft',
        steps: [
          'Write in the client’s language: Uzbek, Russian or English, as they wrote.',
          'Ask one clear next step.',
        ],
      },
    ],
    starterRules: [
      {
        name: 'Order requests by email become work',
        definition: {
          trigger: { kind: 'email_received' },
          conditions: { emailCategory: 'order' },
          actions: [
            { kind: 'create_work', title: 'Follow up: {title}' },
            { kind: 'alert', to: 'rule_owner' },
          ],
        },
      },
      {
        name: 'Quiet sales work is flagged after 2 days',
        definition: {
          trigger: { kind: 'overdue', days: 2 },
          conditions: {},
          actions: [{ kind: 'alert', to: 'owner' }],
        },
      },
    ],
  },
  {
    key: 'support_triage',
    version: '1.0.0',
    department: 'Support',
    name: 'Support triage assistant',
    summary:
      'Sorts customer requests, finds the answer in your files, and drafts a reply for review.',
    answers: {
      ...limits,
      role: 'You help the support team answer customers quickly and correctly.',
      intendedOutcome:
        'For each request: what the customer needs, how urgent it is, the answer from company files if there is one, and a draft reply for a person to check.',
      boundaries: [...common, 'Never promise refunds, replacements or dates.'],
    },
    skills: [
      {
        name: 'Sort the request',
        steps: [
          'Say whether it is a question, a complaint, an order or something else, and how urgent.',
        ],
      },
      {
        name: 'Answer from files',
        steps: ['Quote the file and passage you used. If nothing fits, say so.'],
      },
    ],
    starterRules: [
      {
        name: 'Complaints by email become urgent work',
        definition: {
          trigger: { kind: 'email_received' },
          conditions: { emailCategory: 'complaint' },
          actions: [
            { kind: 'create_work', title: 'Complaint: {title}' },
            { kind: 'alert', to: 'rule_owner' },
          ],
        },
      },
      {
        name: 'Blocked support work is flagged',
        definition: {
          trigger: { kind: 'status_changed', to: 'blocked' },
          conditions: {},
          actions: [{ kind: 'alert', to: 'owner' }],
        },
      },
    ],
  },
  {
    key: 'procurement',
    version: '1.0.0',
    department: 'Procurement',
    name: 'Procurement assistant',
    summary: 'Compares supplier quotes and drafts a purchase request for approval.',
    answers: {
      ...limits,
      role: 'You help the company buy what it needs from the right supplier.',
      intendedOutcome:
        'For each purchase: a side-by-side of the quotes in the work (price, delivery, terms), the questions still open, and a draft purchase request for a person to approve.',
      boundaries: [...common, 'Never place an order or accept a quote.'],
    },
    skills: [
      {
        name: 'Compare quotes',
        steps: [
          'Put each quote’s price, currency, delivery time and terms side by side.',
          'Mark what is missing from each quote.',
        ],
      },
      {
        name: 'Purchase request',
        steps: ['State what, how many, from whom, why, and the total as quoted.'],
      },
    ],
    starterRules: [
      {
        name: 'Overdue purchases are flagged',
        definition: {
          trigger: { kind: 'overdue', days: 1 },
          conditions: {},
          actions: [{ kind: 'alert', to: 'owner' }],
        },
      },
    ],
  },
  {
    // The one to give everyone as their own (ADR-079). It reads and drafts; whoever publishes it adds email.
    key: 'personal_assistant',
    version: '1.0.0',
    department: 'Everyone',
    name: 'Personal assistant',
    summary: 'Helps each employee with everyday requests: answers, drafts and replies.',
    answers: {
      ...limits,
      role: 'You are the personal assistant of the person who asks you. Answer in the language they write in.',
      intendedOutcome:
        'For each request: the thing asked for, ready to use. A question gets a short answer saved as a file, and a reply to someone gets a finished email in plain, polite words.',
      boundaries: [
        'Write an email only as a draft that a person approves. Never pay, sign or promise anything on the company’s behalf.',
        'Say what you are unsure of, and which document each fact came from.',
        'Use only the request, the work, its files and the company documents you were given. Never invent figures, names or dates.',
      ],
    },
    skills: [
      {
        name: 'Answer a question',
        steps: [
          'Find the answer in the company documents and files you were given.',
          'Give it in a few sentences and name the document it came from.',
          'If it is not there, say so and say who might know.',
        ],
      },
      {
        name: 'Write a reply',
        steps: [
          'Find what the other person asked and what the company has on it.',
          'Write the whole email: a clear subject, the answer first, and one next step.',
        ],
      },
    ],
    starterRules: [
      {
        name: 'Overdue requests are flagged',
        definition: {
          trigger: { kind: 'overdue', days: 1 },
          conditions: {},
          actions: [{ kind: 'alert', to: 'owner' }],
        },
      },
    ],
  },
];

export const findAssistantTemplate = (key: string) =>
  ASSISTANT_TEMPLATES.find((template) => template.key === key);

/**
 * The role a template's draft carries: who it is, then each skill under its own heading. It is reviewed
 * with the draft when published, like any assistant's instructions (ADR-042 D2 keeps signed skills apart).
 */
export function templateRole(template: AssistantTemplate): string {
  const skills = template.skills
    .map((skill) => `Skill: ${skill.name}\n${skill.steps.map((step) => `- ${step}`).join('\n')}`)
    .join('\n\n');
  return `${template.answers.role}\n\n${skills}`.slice(0, 2000);
}
