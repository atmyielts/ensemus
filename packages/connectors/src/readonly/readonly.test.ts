// ADR-068: the read-only sources against generated data and a mock transport. No network, no credential.
import { describe, expect, it } from 'vitest';
import { createMockTransport } from './fixtures';
import {
  ReadOnlyRefused,
  createBitrix24Source,
  createGoogleSource,
  createMicrosoftSource,
  createOneCSource,
  type ReadOnlySource,
} from './index';

async function readAll(source: ReadOnlySource, stream: string) {
  const all = [];
  let cursor: string | null = null;
  for (let page = 0; page < 20; page += 1) {
    const result = await source.list(stream, cursor);
    all.push(...result.records);
    cursor = result.next;
    if (!cursor) break;
  }
  return all;
}

const refused = (code: string, work: () => unknown) =>
  expect(work).toThrow(expect.objectContaining({ name: 'ReadOnlyRefused', code }));

describe('read-only sources', () => {
  it('1C reads counterparties and invoices page by page, with GET only', async () => {
    const transport = createMockTransport(250);
    const source = createOneCSource('https://1c.example.uz/base/odata/standard.odata/', transport);
    const counterparties = await readAll(source, 'counterparties');
    expect(counterparties).toHaveLength(250);
    expect(counterparties[0]).toMatchObject({
      source: 'onec',
      externalId: 'gen-0000',
      fields: { taxId: '300000000' },
    });
    const invoices = await readAll(source, 'invoices');
    expect(invoices[1]?.fields.amount).toBe('2000');
    expect(transport.calls.every((call) => call.startsWith('GET https://1c.example.uz/'))).toBe(
      true,
    );
  });

  it('Bitrix24 reads deals and contacts through the webhook root only', async () => {
    const transport = createMockTransport(120);
    const source = createBitrix24Source('https://acme.bitrix24.uz/rest/1/abcdefgh1234/', transport);
    const deals = await readAll(source, 'deals');
    expect(deals).toHaveLength(120);
    expect(deals[0]?.fields).toMatchObject({ currency: 'UZS' });
    expect(transport.calls.every((call) => /crm\.(deal|contact)\.list\.json/.test(call))).toBe(
      true,
    );
  });

  it('Google and Microsoft read calendars and file lists, never contents', async () => {
    const google = createGoogleSource(createMockTransport(150));
    expect(await readAll(google, 'calendar_events')).toHaveLength(150);
    expect((await readAll(google, 'drive_files'))[0]?.fields.mimeType).toBe('application/pdf');
    const microsoft = createMicrosoftSource(createMockTransport(150));
    expect(await readAll(microsoft, 'calendar_events')).toHaveLength(150);
    expect(await readAll(microsoft, 'drive_files')).toHaveLength(150);
  });

  it('refuses any other host, an address, or a stream it does not know', async () => {
    const t = createMockTransport(1);
    refused('ADDRESS_REFUSED', () => createOneCSource('http://1c.example.uz/odata/', t));
    refused('ADDRESS_REFUSED', () => createOneCSource('https://10.0.0.5/odata/', t));
    refused('ADDRESS_REFUSED', () => createOneCSource('https://erp.internal/odata/', t));
    refused('ADDRESS_REFUSED', () =>
      createBitrix24Source('https://evil.example.com/rest/1/abcdefgh/', t),
    );
    refused('ADDRESS_REFUSED', () =>
      createBitrix24Source('https://acme.bitrix24.uz/rest/1/abc/crm.deal.add', t),
    );
    await expect(createGoogleSource(t).list('gmail_messages', null)).rejects.toBeInstanceOf(
      ReadOnlyRefused,
    );
    // A next link that leaves Graph, or Graph's own other resources, is never followed.
    await expect(
      createMicrosoftSource(t).list(
        'drive_files',
        'https://evil.example.com/v1.0/me/drive/root/children',
      ),
    ).rejects.toMatchObject({ code: 'ADDRESS_REFUSED' });
    await expect(
      createMicrosoftSource(t).list('drive_files', 'https://graph.microsoft.com/v1.0/me/messages'),
    ).rejects.toMatchObject({ code: 'ADDRESS_REFUSED' });
  });

  it('says what went wrong as a code, never as what the far end said', async () => {
    const source = createGoogleSource(async () => ({
      status: 403,
      json: { error: 'secret detail' },
    }));
    await expect(source.list('drive_files', null)).rejects.toMatchObject({
      code: 'NOT_ALLOWED',
      message: 'NOT_ALLOWED',
    });
  });
});
