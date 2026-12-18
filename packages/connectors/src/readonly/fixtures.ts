// Generated test data for the read-only sources (ADR-068). Nothing here is a real company, person or
// record: names are built from a fixed word list and a seed, and every address is example.test. The mock
// transport answers each source's own request shapes, so adapters are proven without any network.
import type { ReadOnlyTransport } from './index';

const WORDS = ['Alfa', 'Bravo', 'Charli', 'Delta', 'Eko', 'Foxtrot', 'Golf', 'Hotel'];
const name = (i: number) => `${WORDS[i % WORDS.length]} ${WORDS[(i * 3 + 1) % WORDS.length]} ${i}`;
const day = (i: number) => new Date(Date.UTC(2026, 0, 1 + (i % 300))).toISOString();

export function generated(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: `gen-${String(i).padStart(4, '0')}`,
    name: name(i),
    taxId: String(300000000 + i),
    amount: String((i + 1) * 1000),
    at: day(i),
  }));
}

/** Answers like each service would, from `count` generated rows per stream, paging as each one does. */
export function createMockTransport(count = 250): ReadOnlyTransport & { calls: string[] } {
  const rows = generated(count);
  const calls: string[] = [];
  const transport = (async ({ method, url }) => {
    calls.push(`${method} ${url}`);
    if (method !== 'GET') return { status: 405, json: null };
    const u = new URL(url);
    if (u.pathname.includes('/odata/')) {
      const top = Number(u.searchParams.get('$top') ?? 100);
      const skip = Number(u.searchParams.get('$skip') ?? 0);
      const invoices = decodeURI(u.pathname).includes('Document_');
      return {
        status: 200,
        json: {
          value: rows.slice(skip, skip + top).map((r) =>
            invoices
              ? { Ref_Key: r.id, Number: `INV-${r.id}`, Date: r.at, ['СуммаДокумента']: r.amount }
              : {
                  Ref_Key: r.id,
                  Description: r.name,
                  ['ИНН']: r.taxId,
                  ['НаименованиеПолное']: r.name,
                },
          ),
        },
      };
    }
    if (u.hostname.endsWith('.bitrix24.uz')) {
      const start = Number(u.searchParams.get('start') ?? 0);
      const page = rows.slice(start, start + 50);
      const deals = u.pathname.endsWith('crm.deal.list.json');
      return {
        status: 200,
        json: {
          result: page.map((r) =>
            deals
              ? {
                  ID: r.id,
                  TITLE: r.name,
                  STAGE_ID: 'NEW',
                  OPPORTUNITY: r.amount,
                  CURRENCY_ID: 'UZS',
                  DATE_MODIFY: r.at,
                }
              : {
                  ID: r.id,
                  NAME: r.name,
                  LAST_NAME: '',
                  COMPANY_TITLE: 'Example LLC',
                  DATE_MODIFY: r.at,
                },
          ),
          ...(start + 50 < rows.length ? { next: start + 50 } : {}),
          total: rows.length,
        },
      };
    }
    if (u.hostname === 'www.googleapis.com') {
      const size = Number(
        u.searchParams.get('maxResults') ?? u.searchParams.get('pageSize') ?? 100,
      );
      const from = Number(u.searchParams.get('pageToken') ?? 0);
      const page = rows.slice(from, from + size);
      const next = from + size < rows.length ? String(from + size) : undefined;
      return u.pathname.includes('/calendar/')
        ? {
            status: 200,
            json: {
              items: page.map((r) => ({
                id: r.id,
                summary: r.name,
                updated: r.at,
                start: { dateTime: r.at },
                end: { dateTime: r.at },
              })),
              ...(next ? { nextPageToken: next } : {}),
            },
          }
        : {
            status: 200,
            json: {
              files: page.map((r) => ({
                id: r.id,
                name: `${r.name}.pdf`,
                mimeType: 'application/pdf',
                modifiedTime: r.at,
              })),
              ...(next ? { nextPageToken: next } : {}),
            },
          };
    }
    if (u.hostname === 'graph.microsoft.com') {
      const top = Number(u.searchParams.get('$top') ?? 100);
      const skip = Number(u.searchParams.get('$skip') ?? 0);
      const page = rows.slice(skip, skip + top);
      const nextLink =
        skip + top < rows.length
          ? `https://graph.microsoft.com${u.pathname}?$top=${top}&$skip=${skip + top}`
          : undefined;
      return {
        status: 200,
        json: {
          value: u.pathname.endsWith('/events')
            ? page.map((r) => ({
                id: r.id,
                subject: r.name,
                lastModifiedDateTime: r.at,
                start: { dateTime: r.at },
                end: { dateTime: r.at },
              }))
            : page.map((r) => ({
                id: r.id,
                name: `${r.name}.docx`,
                size: 1024,
                lastModifiedDateTime: r.at,
              })),
          ...(nextLink ? { '@odata.nextLink': nextLink } : {}),
        },
      };
    }
    return { status: 404, json: null };
  }) as ReadOnlyTransport & { calls: string[] };
  transport.calls = calls;
  return transport;
}
