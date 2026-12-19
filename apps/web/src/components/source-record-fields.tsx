import type { RecordFields } from '@ensemus/domain/business-connector';
import { ENGLISH, phrase, phrases, type Text } from '@/lib/text';
/** In English: whoever shows one asks for it in the reader's language. */
export const sourceStreamLabels: Readonly<Record<string, string>> = phrases({
  'crm.accounts': 'CRM accounts',
  'crm.contacts': 'CRM contacts',
  'crm.deals': 'CRM deals',
  'ticketing.tickets': 'Support tickets',
  'ticketing.comments': 'Internal ticket notes',
  'accounting.invoices': 'Accounting invoices',
  'accounting.bills': 'Accounting bills',
  'accounting.payments': 'Accounting payments',
});
const fieldLabels: Readonly<Record<string, string>> = phrases({
  name: 'Name',
  status: phrase('Status'),
  owner_ref: 'Owner reference',
  next_step: 'Next step',
  email: 'Email',
  phone: 'Phone',
  company_ref: 'Company reference',
  job_title: 'Job title',
  stage: 'Stage',
  amount: 'Amount',
  currency: 'Currency',
  close_on: 'Close date',
  subject: 'Subject',
  priority: 'Priority',
  assignee_ref: 'Assignee reference',
  requester_ref: 'Requester reference',
  due_on: 'Due date',
  ticket_ref: 'Ticket reference',
  author_ref: 'Author reference',
  visibility: 'Visibility',
  body: 'Note',
  posted_at: 'Posted at',
  number: 'Number',
  customer_ref: 'Customer reference',
  total: 'Total',
  memo: 'Memo',
  reference: 'Reference',
  vendor_ref: 'Vendor reference',
  direction: 'Direction',
  paid_on: 'Payment date',
});
export function SourceRecordFields({ fields, t = ENGLISH }: { fields: RecordFields; t?: Text }) {
  // The same field holds a person's name in one kind of record and a company's in another, and a number here is
  // a document's. The same words mean something else on other pages.
  const labelOf = (name: string) =>
    name === 'name'
      ? t('Name', undefined, 'record')
      : name === 'number'
        ? t('Number', undefined, 'record')
        : t(fieldLabels[name] ?? name.replaceAll('_', ' '));
  return (
    <dl className="details source-record-fields">
      {Object.entries(fields).map(([name, value]) => (
        <div key={name}>
          <dt>{labelOf(name)}</dt>
          <dd>
            {value === null
              ? t('Not provided')
              : typeof value === 'boolean'
                ? value
                  ? t('Yes')
                  : t('No')
                : String(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
