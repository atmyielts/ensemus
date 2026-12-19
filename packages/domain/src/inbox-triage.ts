// Shared inbox triage (ADR-054). Pure: what kind of message this is, how urgent, which language it is in,
// what the work is called, and the reply drafted for a person to approve. A fixed reader of words, not a
// model, so no company mail goes anywhere to be read.

export const TRIAGE_CATEGORIES = ['invoice', 'order', 'complaint', 'question', 'other'] as const;
export type TriageCategory = (typeof TRIAGE_CATEGORIES)[number];
export type TriageLanguage = 'en' | 'ru' | 'uz';

export const MAX_MESSAGE_TEXT = 20_000;
export const MAX_SUBJECT = 200;
/** One inbox never files more than this in one pass; the rest wait for the next. */
export const TRIAGE_PER_PASS = 50;

// Words in English, Russian and Uzbek (Latin and Cyrillic), matched as stems at a word start.
const CATEGORY_WORDS: ReadonlyArray<[TriageCategory, RegExp]> = [
  [
    'complaint',
    /(^|[^\p{L}])(complain|unhappy|disappoint|refund|broken|defect|жалоб|недовол|возврат|брак|сломан|shikoyat|norozi|qaytar|buzil|nuqson)/iu,
  ],
  [
    'invoice',
    /(^|[^\p{L}])(invoice|payment|paid|bill|receipt|счет|счёт|оплат|платеж|платёж|квитанц|hisob-faktura|hisob|to'lov|toʻlov|tolov|kvitansiya)/iu,
  ],
  [
    'order',
    /(^|[^\p{L}])(order|purchase|quote|delivery|заказ|закуп|доставк|коммерческ|buyurtma|xarid|yetkazib)/iu,
  ],
  [
    'question',
    /(\?|(^|[^\p{L}])(how|when|where|could you|can you|как|когда|где|можно ли|подскажите|qanday|qachon|qayerda|mumkinmi))/iu,
  ],
];

const URGENT =
  /(^|[^\p{L}])(urgent|asap|immediately|today|срочно|немедленно|сегодня|shoshilinch|zudlik|bugun)/iu;

export function detectLanguage(text: string): TriageLanguage {
  const cyrillic = (text.match(/\p{Script=Cyrillic}/gu) ?? []).length;
  const latin = (text.match(/\p{Script=Latin}/gu) ?? []).length;
  // Uzbek in Cyrillic has letters Russian does not.
  if (/[ўқғҳЎҚҒҲ]/u.test(text)) return 'uz';
  if (cyrillic > latin) return 'ru';
  if (/(^|[^\p{L}])(assalomu|rahmat|iltimos|hurmatli|salom|kerak|uchun)/iu.test(text)) return 'uz';
  return 'en';
}

export type Triage = {
  category: TriageCategory;
  urgent: boolean;
  language: TriageLanguage;
  title: string;
};

const LABELS: Record<TriageCategory, Record<TriageLanguage, string>> = {
  invoice: { en: 'Invoice', ru: 'Счёт', uz: 'Hisob' },
  order: { en: 'Order', ru: 'Заказ', uz: 'Buyurtma' },
  complaint: { en: 'Complaint', ru: 'Жалоба', uz: 'Shikoyat' },
  question: { en: 'Question', ru: 'Вопрос', uz: 'Savol' },
  other: { en: 'Email', ru: 'Письмо', uz: 'Xat' },
};

const oneLine = (text: string) =>
  text
    .replace(/\p{Cc}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Reads one message. The subject counts first; the body only when the subject says nothing. */
export function triageMessage(input: { subject: string; text: string }): Triage {
  const subject = oneLine(input.subject).slice(0, MAX_SUBJECT);
  const body = input.text.slice(0, 4000);
  const language = detectLanguage(`${subject} ${body}`);
  const pick = (text: string) => CATEGORY_WORDS.find(([, words]) => words.test(text))?.[0];
  const category = pick(subject) ?? pick(body) ?? 'other';
  const urgent = URGENT.test(subject) || URGENT.test(body.slice(0, 1000));
  const label = LABELS[category][language];
  const title = `${urgent ? '! ' : ''}${label}: ${subject || '—'}`.slice(0, 200);
  return { category, urgent, language, title };
}

const REPLIES: Record<TriageCategory, Record<TriageLanguage, string>> = {
  invoice: {
    en: 'Thank you for your message about payment. We have passed it to the person responsible and will reply once it is checked.',
    ru: 'Спасибо за письмо об оплате. Мы передали его ответственному сотруднику и ответим после проверки.',
    uz: "To'lov haqidagi xatingiz uchun rahmat. Uni mas'ul xodimga topshirdik va tekshirilgach javob beramiz.",
  },
  order: {
    en: 'Thank you for your order request. We have received it and will confirm the details shortly.',
    ru: 'Спасибо за заказ. Мы его получили и скоро подтвердим детали.',
    uz: 'Buyurtmangiz uchun rahmat. Uni qabul qildik va tafsilotlarini tez orada tasdiqlaymiz.',
  },
  complaint: {
    en: 'Thank you for telling us, and we are sorry for the trouble. The person responsible has your message and will contact you.',
    ru: 'Спасибо, что сообщили, и приносим извинения за неудобства. Ответственный сотрудник получил ваше письмо и свяжется с вами.',
    uz: "Xabar berganingiz uchun rahmat, noqulaylik uchun uzr so'raymiz. Mas'ul xodim xatingizni oldi va siz bilan bog'lanadi.",
  },
  question: {
    en: 'Thank you for your question. We have received it and will answer soon.',
    ru: 'Спасибо за вопрос. Мы его получили и скоро ответим.',
    uz: 'Savolingiz uchun rahmat. Uni qabul qildik va tez orada javob beramiz.',
  },
  other: {
    en: 'Thank you for your message. We have received it and will reply soon.',
    ru: 'Спасибо за письмо. Мы его получили и скоро ответим.',
    uz: 'Xatingiz uchun rahmat. Uni qabul qildik va tez orada javob beramiz.',
  },
};

const RE: Record<TriageLanguage, string> = { en: 'Re: ', ru: 'Re: ', uz: 'Re: ' };

/** The reply a person approves before it is sent. It promises nothing the company has not done. */
export function draftReply(
  triage: Triage,
  subject: string,
  signature: string,
): { subject: string; text: string } {
  const plain = oneLine(subject);
  const replySubject = (
    /^re:/i.test(plain) ? plain : `${RE[triage.language]}${plain || '—'}`
  ).slice(0, 200);
  const sign = oneLine(signature).slice(0, 120);
  return {
    subject: replySubject,
    text: `${REPLIES[triage.category][triage.language]}${sign ? `\n\n${sign}` : ''}`,
  };
}

/** A sender address worth replying to. Never a no-reply box or a mailer daemon. */
export function canReplyTo(address: string): boolean {
  const lower = address.toLowerCase();
  return (
    /^[^\s@<>"]{1,64}@[a-z0-9.-]{1,253}\.[a-z]{2,63}$/.test(lower) &&
    !/^(no-?reply|do-?not-?reply|mailer-daemon|postmaster|bounce)/.test(lower)
  );
}

/** What the work says about the message: who sent it, then the text, cut to fit. */
export function workObjective(input: { from: string; name?: string | null; text: string }): string {
  const who = input.name ? `${oneLine(input.name)} <${input.from}>` : input.from;
  return `From: ${who}\n\n${input.text.replace(/[^\P{Cc}\n\t]/gu, ' ').slice(0, 9000)}`;
}
