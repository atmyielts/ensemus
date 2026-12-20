// UX-11: what the web app shows is for people who are not developers. A page or a message never shows the
// name of a setting, a decision record, a ticket, or a code from a record or an error. Reasons have words
// instead, and an unknown one gets a plain sentence.
import { describe, expect, it } from 'vitest';
import { AppError } from '@ensemus/application';
import { AI_REASON_CODES } from '@ensemus/domain/ai';
import { SYNC_ERROR_CODES } from '@ensemus/domain/connector';
import { creditAmount, creditText } from '../../apps/web/src/lib/credits';
import {
  connectionReason,
  documentReason,
  pulseReason,
  rehearsalReason,
  removalReason,
  sharingReason,
} from '../../apps/web/src/lib/reason-words';
import { messageFor } from '../../apps/web/src/lib/messages';
import { repoRoot } from '../helpers/stack';
import { visibleWords, webSources, type VisibleWords } from '../helpers/visible-words';

const SETTING = /\b(?:ENSEMUS|NEXT|NODE|TEMPORAL|DATABASE|S3)_[A-Z0-9_]+\b/;
const RECORD = /\bADR-\d+/;
// Standards that read like a ticket. They are the names people know them by.
const STANDARD = /^(?:AES|SHA|UTF|ISO|RFC|MP|A|RSA|TLS|GPT)-\d+$/;
const TICKET = /\b[A-Z]{2,8}-\d{1,4}\b/g;
const CODE = /\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b/;
/** A value drawn on the page whose name says it is a code, such as `row.lastErrorCode`. */
const CODE_VALUE = /(?:^|\.)(?:code|(?!country|currency|language|postal)\w+Code)$/;

/**
 * Places a code is what the person needs. Recovery codes are theirs to write down, and these addresses
 * are never drawn. Keep this short: a reason belongs in `reason-words.ts`.
 */
const ALLOWED = new Set([
  'apps/web/src/components/security/enrollment-form.tsx value code',
  // The AI model pages are being reworded with the rest of their settings. Remove this line once
  // their qualification panel says why a check failed in words.
  'apps/web/src/app/o/[organizationId]/settings/models/qualification-panel.tsx value q.job.code',
]);

function problem({ file, kind, text }: VisibleWords): string | null {
  if (ALLOWED.has(`${file} ${kind} ${text}`)) return null;
  if (kind === 'value') return CODE_VALUE.test(text) ? 'a raw code' : null;
  if (SETTING.test(text)) return 'the name of a setting';
  if (RECORD.test(text)) return 'a decision record';
  if ([...text.matchAll(TICKET)].some(([match]) => !STANDARD.test(match))) return 'a ticket';
  // An address or a class can hold a code. A sentence cannot.
  return CODE.test(text) && /[a-z] [a-z]/.test(text) && !text.includes('?error=')
    ? 'a raw code'
    : null;
}

const read = (source: string) =>
  visibleWords('apps/web/src/example.tsx', source).map(problem).filter(Boolean);

describe('what the web app shows people', () => {
  it('names no setting, decision record, ticket or raw code on any page or in any message', () => {
    const sources = webSources(repoRoot);
    expect(sources.length).toBeGreaterThan(200);
    const found = sources
      .filter(({ file }) => !/\/server\/(?!.*words)/.test(file) && !file.endsWith('/route.ts'))
      .flatMap(({ file, source }) => visibleWords(file, source))
      .flatMap((words) => {
        const what = problem(words);
        return what
          ? [`${words.file}:${words.line} shows ${what}: ${words.text.slice(0, 90)}`]
          : [];
      });
    expect(found).toEqual([]);
  }, 60_000);

  it('never puts a date and time, which is an element, inside plain text', () => {
    const inText = /`[^`]*\$\{\s*formatDateTime\(/;
    const found = webSources(repoRoot).filter(({ source }) => inText.test(source));
    expect(found.map(({ file }) => file)).toEqual([]);
    // Read as text it says [object Object].
    expect(inText.test('`Works until ${formatDateTime(key.expiresAt)}.`')).toBe(true);
  });

  it.each([
    '<p>Ask someone to set ENSEMUS_LICENSE_TRUST_ROOT_FILE first.</p>',
    '<p>Decided in ADR-029.</p>',
    '<p>This arrives with BILL-03.</p>',
    '<p>It failed with SYNC_AUTH_FAILED last time.</p>',
    'const words = { gone: "It failed with SYNC_AUTH_FAILED last time." };',
    '<p>{row.reasonCode}</p>',
    '<code>{run.stopCode}</code>',
    '<p>{row.ok ? "Fine" : row.lastErrorCode}</p>',
    '<p>{`Because of ${item.code}`}</p>',
    '<img alt="Shown by ENSEMUS_LICENSE_FILE here" />',
  ])('refuses %s', (source) => {
    expect(read(source)).not.toEqual([]);
  });

  it.each([
    '<p>{sharingReason(row.reasonCode)}</p>',
    '<ErrorNotice code={state.code} />',
    '<p>{row.code && <strong>It stopped.</strong>}</p>',
    '<p>Encrypted with AES-256, in UTF-8.</p>',
    '<a href={`/o/${id}?error=NOT_FOUND`}>Back</a>',
    '<p className="notice warn">All well.</p>',
  ])('allows %s', (source) => {
    expect(read(source)).toEqual([]);
  });
});

describe('the words for a recorded reason', () => {
  const unknown = 'A_CODE_NOBODY_WROTE';
  it.each([
    sharingReason,
    rehearsalReason,
    pulseReason,
    documentReason,
    connectionReason,
    removalReason,
  ])('never repeats a code, even one it does not know', (reason) => {
    for (const code of [unknown, '__proto__', 'constructor']) {
      expect(reason(code)).toMatch(/^[A-Z][^_]+\.$/);
      expect(reason(code)).toBe(reason(unknown));
    }
  });
  it('says something particular for every reason the policy and the connectors give', () => {
    for (const code of AI_REASON_CODES)
      expect(sharingReason(code)).not.toBe(sharingReason(unknown));
    for (const code of SYNC_ERROR_CODES)
      if (code !== 'SYNC_FAILED')
        expect(connectionReason(code)).not.toBe(connectionReason(unknown));
  });
});

describe('credits', () => {
  it('are counted in credits, exactly', () => {
    expect(creditText(12_500_000n)).toBe('12.5');
    expect(creditText(1_234_000_000n)).toBe('1,234');
    expect(creditText(-1n)).toBe('-0.000001');
    expect(creditAmount(1_000_000n)).toBe('1 credit');
    expect(creditAmount(0n)).toBe('0 credits');
  });
});

describe('the words for a refusal', () => {
  const unknownCode = 'A_CODE_NOBODY_WROTE';
  it('use no word only an installer would know', () => {
    const codes = [
      'CONNECTOR_NOT_AVAILABLE',
      'FEATURE_NOT_ENABLED',
      'RESIDENCY_REGION_NOT_OFFERED',
      'TENANCY_SINGLE_ORGANIZATION',
      'OAUTH_CLIENT_NOT_CONFIGURED',
      'RESTRICTED_NOT_ALLOWED',
    ] as const;
    for (const code of codes) {
      expect(new AppError(code).code).toBe(code);
      expect(messageFor(code)).not.toBe(messageFor(unknownCode));
      expect(messageFor(code)).not.toMatch(/\b(?:operator|deployment|tenant|manifest|UTC)\b/i);
    }
  });
});
