// Document templates (ADR-066). Pure release data and a renderer: a service contract, an act of completed
// work and an invoice, in Uzbek (Latin) and Russian. A filled template is a starting draft in plain text for
// a person to check; it computes nothing (no tax, no totals) and claims no legal standing.

export const DOCUMENT_KINDS = ['contract', 'act', 'invoice'] as const;
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];
export const DOCUMENT_LANGUAGES = ['uz', 'ru'] as const;
export type DocumentLanguage = (typeof DOCUMENT_LANGUAGES)[number];

export const DOCUMENT_FIELDS = [
  'number',
  'date',
  'city',
  'provider',
  'providerTaxId',
  'client',
  'clientTaxId',
  'subject',
  'amount',
  'currency',
  'dueDate',
] as const;
export type DocumentField = (typeof DOCUMENT_FIELDS)[number];
export type DocumentValues = Partial<Record<DocumentField, string>>;

const LABELS: Record<DocumentLanguage, Record<DocumentField, string>> = {
  uz: {
    number: 'Raqami',
    date: 'Sana',
    city: 'Shahar',
    provider: 'Ijrochi',
    providerTaxId: 'Ijrochining STIR',
    client: 'Buyurtmachi',
    clientTaxId: 'Buyurtmachining STIR',
    subject: 'Ish yoki xizmat',
    amount: 'Summa',
    currency: 'Valyuta',
    dueDate: "To'lov muddati",
  },
  ru: {
    number: 'Номер',
    date: 'Дата',
    city: 'Город',
    provider: 'Исполнитель',
    providerTaxId: 'ИНН исполнителя',
    client: 'Заказчик',
    clientTaxId: 'ИНН заказчика',
    subject: 'Работы или услуги',
    amount: 'Сумма',
    currency: 'Валюта',
    dueDate: 'Срок оплаты',
  },
};

export const fieldLabel = (language: DocumentLanguage, field: DocumentField) =>
  LABELS[language][field];

export const DOCUMENT_TITLES: Record<DocumentKind, Record<DocumentLanguage, string>> = {
  contract: { uz: "Xizmat ko'rsatish shartnomasi", ru: 'Договор оказания услуг' },
  act: { uz: 'Bajarilgan ishlar dalolatnomasi', ru: 'Акт выполненных работ' },
  invoice: { uz: "Hisob-varaq (to'lov uchun)", ru: 'Счёт на оплату' },
};

const NOTE: Record<DocumentLanguage, string> = {
  uz: 'Bu Ensemus tayyorlagan qoralama. Imzolashdan oldin uni yuristingiz yoki buxgalteringiz bilan tekshiring.',
  ru: 'Это черновик, подготовленный Ensemus. Перед подписанием проверьте его с юристом или бухгалтером.',
};

const BODIES: Record<DocumentKind, Record<DocumentLanguage, string>> = {
  contract: {
    uz: [
      '{city}, {date}',
      '',
      '{provider} (STIR {providerTaxId}), keyingi o‘rinlarda «Ijrochi», va {client} (STIR {clientTaxId}), keyingi o‘rinlarda «Buyurtmachi», quyidagilar haqida ushbu shartnomani tuzdilar.',
      '',
      '1. Shartnoma predmeti',
      'Ijrochi Buyurtmachiga quyidagi xizmatlarni ko‘rsatadi: {subject}.',
      '',
      '2. Narx va to‘lov',
      'Xizmatlar narxi: {amount} {currency}. Buyurtmachi to‘lovni {dueDate} gacha amalga oshiradi.',
      '',
      '3. Qabul qilish',
      'Xizmatlar bajarilgan ishlar dalolatnomasi bilan qabul qilinadi.',
      '',
      '4. Tomonlar imzolari',
      'Ijrochi: {provider}            Buyurtmachi: {client}',
    ].join('\n'),
    ru: [
      '{city}, {date}',
      '',
      '{provider} (ИНН {providerTaxId}), далее «Исполнитель», и {client} (ИНН {clientTaxId}), далее «Заказчик», заключили настоящий договор о нижеследующем.',
      '',
      '1. Предмет договора',
      'Исполнитель оказывает Заказчику следующие услуги: {subject}.',
      '',
      '2. Стоимость и порядок оплаты',
      'Стоимость услуг: {amount} {currency}. Заказчик оплачивает услуги до {dueDate}.',
      '',
      '3. Приёмка',
      'Услуги принимаются по акту выполненных работ.',
      '',
      '4. Подписи сторон',
      'Исполнитель: {provider}            Заказчик: {client}',
    ].join('\n'),
  },
  act: {
    uz: [
      '{city}, {date}',
      '',
      'Biz, quyida imzo chekuvchilar, Ijrochi {provider} (STIR {providerTaxId}) va Buyurtmachi {client} (STIR {clientTaxId}), ushbu dalolatnomani quyidagilar haqida tuzdik:',
      '',
      'Ijrochi quyidagi ishlarni bajardi: {subject}.',
      'Bajarilgan ishlar qiymati: {amount} {currency}.',
      'Buyurtmachining ishlar hajmi, sifati va muddatlari bo‘yicha e’tirozlari yo‘q.',
      '',
      'Ijrochi: {provider}            Buyurtmachi: {client}',
    ].join('\n'),
    ru: [
      '{city}, {date}',
      '',
      'Мы, нижеподписавшиеся, Исполнитель {provider} (ИНН {providerTaxId}) и Заказчик {client} (ИНН {clientTaxId}), составили настоящий акт о том, что:',
      '',
      'Исполнитель выполнил следующие работы: {subject}.',
      'Стоимость выполненных работ: {amount} {currency}.',
      'Заказчик претензий по объёму, качеству и срокам работ не имеет.',
      '',
      'Исполнитель: {provider}            Заказчик: {client}',
    ].join('\n'),
  },
  invoice: {
    uz: [
      'Sana: {date}',
      'Yetkazib beruvchi: {provider}, STIR {providerTaxId}',
      'Xaridor: {client}, STIR {clientTaxId}',
      '',
      'Nomi: {subject}',
      'To‘lov uchun summa: {amount} {currency}',
      'To‘lov muddati: {dueDate}',
    ].join('\n'),
    ru: [
      'Дата: {date}',
      'Поставщик: {provider}, ИНН {providerTaxId}',
      'Покупатель: {client}, ИНН {clientTaxId}',
      '',
      'Наименование: {subject}',
      'Сумма к оплате: {amount} {currency}',
      'Срок оплаты: {dueDate}',
    ].join('\n'),
  },
};

const BLANK = '__________';
const clean = (value: string | undefined) =>
  (value ?? '')
    .replace(/\p{Cc}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300);

/** Fields the kind uses, in the order a form asks for them. */
export function fieldsOf(kind: DocumentKind): readonly DocumentField[] {
  const used = new Set<DocumentField>();
  const text = `${BODIES[kind].uz}\n${BODIES[kind].ru}\n${kind === 'invoice' ? '' : '{city}'}{number}`;
  for (const match of text.matchAll(/\{([a-zA-Z]+)\}/g))
    if ((DOCUMENT_FIELDS as readonly string[]).includes(match[1]!))
      used.add(match[1] as DocumentField);
  return DOCUMENT_FIELDS.filter((field) => used.has(field));
}

/** The filled draft. A field left empty is a blank line to fill by hand, never a guess. */
export function renderDocument(
  kind: DocumentKind,
  language: DocumentLanguage,
  values: DocumentValues,
): { title: string; text: string } {
  const number = clean(values.number);
  const title = `${DOCUMENT_TITLES[kind][language]}${number ? ` № ${number}` : ''}`;
  const body = BODIES[kind][language].replace(/\{([a-zA-Z]+)\}/g, (_, name: string) => {
    const value = clean(values[name as DocumentField]);
    return value || BLANK;
  });
  return { title, text: `${title}\n\n${body}\n\n${NOTE[language]}\n` };
}

/** A safe file name for the draft. */
export function documentFileName(
  kind: DocumentKind,
  language: DocumentLanguage,
  date: string,
): string {
  const day = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : 'draft';
  return `${kind}-${language}-${day}.txt`;
}
