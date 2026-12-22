// Tables a company can start from instead of building one (ADR-083). The words become the company's own as soon as
// it is made, in the language of whoever made it, and every one of them can be changed.
import type { ObjectField } from '@ensemus/domain/custom-object';
import { phrase, type Text } from './text';

type TemplateField = {
  key: string;
  label: string;
  kind: ObjectField['kind'];
  options?: readonly string[];
  /** Columns people sort by. A type has room for eight. */
  indexed?: true;
};
export type TableTemplate = {
  id: string;
  name: string;
  about: string;
  fields: readonly TemplateField[];
};

export const TABLE_TEMPLATES: readonly TableTemplate[] = [
  {
    id: 'orders',
    name: phrase('Orders'),
    about: phrase('Who ordered what, for how much, and where it stands.'),
    fields: [
      { key: 'customer', label: phrase('Customer'), kind: 'text', indexed: true },
      {
        key: 'status',
        label: phrase('Stage'),
        kind: 'enum',
        options: [phrase('New order'), phrase('In progress'), phrase('Delivered')],
        indexed: true,
      },
      { key: 'amount', label: phrase('Amount'), kind: 'number', indexed: true },
      { key: 'deliver_on', label: phrase('Deliver on'), kind: 'date', indexed: true },
      { key: 'paid', label: phrase('Paid'), kind: 'boolean', indexed: true },
      { key: 'note', label: phrase('Note'), kind: 'long_text' },
    ],
  },
  {
    id: 'materials',
    name: phrase('Materials'),
    about: phrase('What is in stock, what it costs, and when to order more.'),
    fields: [
      { key: 'in_stock', label: phrase('In stock'), kind: 'number', indexed: true },
      { key: 'unit', label: phrase('Unit'), kind: 'text' },
      { key: 'order_below', label: phrase('Order more below'), kind: 'number', indexed: true },
      { key: 'unit_price', label: phrase('Price for one'), kind: 'number', indexed: true },
      { key: 'supplier', label: phrase('Supplier'), kind: 'text', indexed: true },
    ],
  },
  {
    id: 'finance',
    name: phrase('Income and expenses'),
    about: phrase('Every payment in and out, with its date and reason.'),
    fields: [
      {
        key: 'direction',
        label: phrase('Income or expense'),
        kind: 'enum',
        options: [phrase('Income'), phrase('Expense')],
        indexed: true,
      },
      { key: 'amount', label: phrase('Amount'), kind: 'number', indexed: true },
      { key: 'paid_on', label: phrase('Date'), kind: 'date', indexed: true },
      { key: 'category', label: phrase('Category'), kind: 'text', indexed: true },
      { key: 'note', label: phrase('Note'), kind: 'long_text' },
    ],
  },
];

export function templateShape(template: TableTemplate, t: Text): ObjectField[] {
  return template.fields.map(({ key, label, kind, options, indexed }) => ({
    key,
    label: t(label),
    kind,
    required: false,
    indexed: indexed ?? false,
    ...(options ? { options: options.map((option) => t(option)) } : {}),
  }));
}
