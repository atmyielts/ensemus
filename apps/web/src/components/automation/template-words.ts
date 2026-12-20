// The words of the ready-made assistants (packages/domain/src/assistant-templates.ts), marked here so each has a
// translation. One that is not in this list, such as a template added later, is shown as it is written.
import { phrases, type Text } from '@/lib/text';

const KNOWN: ReadonlySet<string> = new Set(
  phrases([
    'Finance',
    'Accountant assistant',
    'Checks incoming invoices against the work, and drafts payment notes for a person.',
    'Invoice check',
    'Payment note',
    'Invoices by email become work',
    'Overdue finance work is flagged',
    'HR onboarding assistant',
    'Prepares a new starter’s first-week checklist and welcome note for HR to send.',
    'First-week checklist',
    'Welcome note',
    'Onboarding due soon is flagged',
    'Sales',
    'Sales follow-up assistant',
    'Drafts follow-ups for quiet deals and order requests, for a salesperson to send.',
    'Where it stands',
    'Follow-up draft',
    'Order requests by email become work',
    'Quiet sales work is flagged after 2 days',
    'Support',
    'Support triage assistant',
    'Sorts customer requests, finds the answer in your files, and drafts a reply for review.',
    'Sort the request',
    'Answer from files',
    'Complaints by email become urgent work',
    'Blocked support work is flagged',
    'Procurement',
    'Procurement assistant',
    'Compares supplier quotes and drafts a purchase request for approval.',
    'Compare quotes',
    'Purchase request',
    'Overdue purchases are flagged',
    'Everyone',
    'Personal assistant',
    'Helps each employee with everyday requests: answers, drafts and replies.',
    'Answer a question',
    'Write a reply',
    'Overdue requests are flagged',
  ]),
);

export function templateWords(english: string, t: Text): string {
  // The department that looks after staff, not the people themselves.
  if (english === 'People') return t('People', undefined, 'department');
  return KNOWN.has(english) ? t(english) : english;
}
