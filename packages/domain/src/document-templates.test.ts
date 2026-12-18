import { describe, expect, it } from 'vitest';
import {
  DOCUMENT_KINDS,
  DOCUMENT_LANGUAGES,
  documentFileName,
  fieldsOf,
  renderDocument,
} from './document-templates';

describe('document templates', () => {
  it.each(
    DOCUMENT_KINDS.flatMap((kind) => DOCUMENT_LANGUAGES.map((lang) => [kind, lang] as const)),
  )('%s in %s fills every field it names, and leaves no placeholder behind', (kind, language) => {
    const values = Object.fromEntries(fieldsOf(kind).map((field) => [field, `V-${field}`]));
    const { text } = renderDocument(kind, language, values);
    for (const field of fieldsOf(kind)) expect(text).toContain(`V-${field}`);
    expect(text).not.toMatch(/\{[a-zA-Z]+\}/);
  });

  it('leaves a blank to fill by hand rather than guessing', () => {
    const { text } = renderDocument('invoice', 'ru', { provider: 'ООО Пример' });
    expect(text).toContain('Поставщик: ООО Пример, ИНН __________');
    expect(text).toContain('Сумма к оплате: __________ __________');
  });

  it('says it is a draft to check, in its own language', () => {
    expect(renderDocument('act', 'uz', {}).text).toContain('qoralama');
    expect(renderDocument('act', 'ru', {}).text).toContain('черновик');
  });

  it('keeps control characters out, and names the file plainly', () => {
    const { title } = renderDocument('contract', 'ru', { number: '12\u0007/A' });
    expect(title).toBe('Договор оказания услуг № 12 /A');
    expect(documentFileName('contract', 'uz', '2026-12-18')).toBe('contract-uz-2026-12-18.txt');
    expect(documentFileName('contract', 'uz', '../x')).toBe('contract-uz-draft.txt');
  });
});
