// Ready-made example companies (ADR-047): made-up clients, a project and work, so a new organization can see
// how Ensemus looks with something in it. Every name says it is an example. No real person, company,
// address or number appears here, and nothing is sent anywhere. Removing a set cancels its open work and
// archives its project and clients, through the same rules as doing that by hand.

export const STARTER_KINDS = ['agency', 'clinic', 'shop'] as const;
export type StarterKind = (typeof STARTER_KINDS)[number];

export type StarterWork = {
  title: string;
  objective: string;
  /** Days from the day it is added. */
  dueInDays: number;
  criteria: readonly ('artifact_exists' | 'reviewer_approved')[];
};

export type StarterSet = {
  kind: StarterKind;
  label: string;
  description: string;
  clients: readonly string[];
  project: string;
  work: readonly StarterWork[];
};

export const STARTER_SETS: Record<StarterKind, StarterSet> = {
  agency: {
    kind: 'agency',
    label: 'Marketing agency',
    description: 'Two example clients and a campaign launch, from brief to report.',
    clients: ['Example client: Northwind Bakery', 'Example client: Bluepeak Fitness'],
    project: 'Example: Spring campaign launch',
    work: [
      {
        title: 'Example: Write the campaign brief',
        objective: 'Agree the goal, audience, budget and dates with the client.',
        dueInDays: 2,
        criteria: ['artifact_exists', 'reviewer_approved'],
      },
      {
        title: 'Example: Draft three social posts',
        objective: 'Draft posts from the brief for the client to review.',
        dueInDays: 5,
        criteria: ['artifact_exists', 'reviewer_approved'],
      },
      {
        title: 'Example: Plan the launch week',
        objective: 'Set the posting dates and who checks the replies each day.',
        dueInDays: 7,
        criteria: ['artifact_exists'],
      },
      {
        title: 'Example: Send the first-week report',
        objective: 'Summarise reach and replies for the client after the first week.',
        dueInDays: 14,
        criteria: ['artifact_exists', 'reviewer_approved'],
      },
    ],
  },
  clinic: {
    kind: 'clinic',
    label: 'Clinic',
    description:
      'An example of running a clinic’s admin: new-patient forms and supplies. It holds no patient data.',
    clients: ['Example partner: Riverside Laboratory'],
    project: 'Example: Front desk and supplies',
    work: [
      {
        title: 'Example: Update the new-patient form',
        objective: 'Review the intake form so it asks only what the clinic needs.',
        dueInDays: 3,
        criteria: ['artifact_exists', 'reviewer_approved'],
      },
      {
        title: 'Example: Check the weekly appointment reminders',
        objective: 'Make sure next week’s reminder wording and times are right.',
        dueInDays: 4,
        criteria: ['reviewer_approved'],
      },
      {
        title: 'Example: Order next month’s supplies',
        objective: 'Count stock and draft the order for approval.',
        dueInDays: 6,
        criteria: ['artifact_exists', 'reviewer_approved'],
      },
      {
        title: 'Example: Reconcile last month’s lab invoices',
        objective: 'Match the partner laboratory’s invoices against requests sent.',
        dueInDays: 10,
        criteria: ['artifact_exists'],
      },
    ],
  },
  shop: {
    kind: 'shop',
    label: 'Online shop',
    description: 'An example online shop: a new product line, stock and customer replies.',
    clients: ['Example supplier: Silk Road Textiles'],
    project: 'Example: Autumn product line',
    work: [
      {
        title: 'Example: Write the product descriptions',
        objective: 'Draft descriptions and sizes for the five new items.',
        dueInDays: 3,
        criteria: ['artifact_exists', 'reviewer_approved'],
      },
      {
        title: 'Example: Confirm the supplier delivery',
        objective: 'Agree quantities and the delivery date with the supplier.',
        dueInDays: 4,
        criteria: ['artifact_exists'],
      },
      {
        title: 'Example: Answer this week’s customer questions',
        objective: 'Reply to open questions about sizes and delivery.',
        dueInDays: 2,
        criteria: ['reviewer_approved'],
      },
      {
        title: 'Example: Plan the launch discount',
        objective: 'Choose the discount and dates, and check it against the margin.',
        dueInDays: 8,
        criteria: ['artifact_exists', 'reviewer_approved'],
      },
    ],
  },
};
