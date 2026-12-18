import { describe, expect, it } from 'vitest';
import {
  canReplyTo,
  detectLanguage,
  draftReply,
  triageMessage,
  workObjective,
} from './inbox-triage';

describe('triage', () => {
  it('reads the kind of message from the subject first, in three languages', () => {
    expect(triageMessage({ subject: 'Invoice 42 for March', text: '' }).category).toBe('invoice');
    expect(triageMessage({ subject: 'Счёт на оплату', text: '' })).toMatchObject({
      category: 'invoice',
      language: 'ru',
    });
    expect(triageMessage({ subject: 'Buyurtma', text: 'Assalomu alaykum' })).toMatchObject({
      category: 'order',
      language: 'uz',
    });
    expect(
      triageMessage({ subject: 'Hello', text: 'The device arrived broken, I want a refund' })
        .category,
    ).toBe('complaint');
    expect(triageMessage({ subject: 'Hi', text: 'When do you open?' }).category).toBe('question');
    expect(triageMessage({ subject: 'Hi', text: 'Regards' }).category).toBe('other');
  });

  it('marks urgent mail in the title', () => {
    const t = triageMessage({ subject: 'URGENT: order 7', text: '' });
    expect(t.urgent).toBe(true);
    expect(t.title).toBe('! Order: URGENT: order 7');
  });

  it('tells Uzbek Cyrillic from Russian', () => {
    expect(detectLanguage('Ассалому алайкум, буюртма қилмоқчиман')).toBe('uz');
    expect(detectLanguage('Здравствуйте, хочу заказать')).toBe('ru');
    expect(detectLanguage('Hello there')).toBe('en');
  });
});

describe('the drafted reply', () => {
  it('answers in the sender’s language, signs, and promises nothing', () => {
    const triage = triageMessage({ subject: 'Заказ', text: '' });
    const reply = draftReply(triage, 'Заказ', 'Отдел продаж');
    expect(reply.subject).toBe('Re: Заказ');
    expect(reply.text).toContain('Спасибо за заказ');
    expect(reply.text.endsWith('Отдел продаж')).toBe(true);
    expect(draftReply(triage, 'Re: Заказ', '').subject).toBe('Re: Заказ');
  });

  it('never replies to a robot', () => {
    expect(canReplyTo('client@example.test')).toBe(true);
    expect(canReplyTo('no-reply@example.test')).toBe(false);
    expect(canReplyTo('MAILER-DAEMON@example.test')).toBe(false);
    expect(canReplyTo('not an address')).toBe(false);
  });

  it('keeps who wrote it on the work', () => {
    expect(workObjective({ from: 'a@b.test', name: 'Ali', text: 'Hi\u0000there' })).toBe(
      'From: Ali <a@b.test>\n\nHi there',
    );
  });
});
