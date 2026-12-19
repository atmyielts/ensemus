// Read-only business sources (ADR-068): 1C:Enterprise (OData), Bitrix24 (REST), Google Workspace (Calendar
// and Drive) and Microsoft 365 (Graph). Each adapter only ever issues GET requests to an allowlisted path on
// its own pinned host, pages through results, and maps each record to one shape. It holds no credential: the
// transport it is given adds authorization, and is the only thing that reaches the network. Nothing here
// writes to any of these systems.

export type ReadOnlyRecord = {
  source: ReadOnlySourceKind;
  stream: string;
  externalId: string;
  title: string;
  updatedAt: string | null;
  fields: Record<string, string>;
};

export type ReadOnlyPage = { records: ReadOnlyRecord[]; next: string | null };

/** The one door to the network. It must add authorization itself, and must refuse redirects. */
export type ReadOnlyTransport = (request: {
  method: 'GET';
  url: string;
}) => Promise<{ status: number; json: unknown }>;

export const READONLY_SOURCES = ['onec', 'bitrix24', 'google', 'microsoft'] as const;
export type ReadOnlySourceKind = (typeof READONLY_SOURCES)[number];

export type ReadOnlySource = {
  kind: ReadOnlySourceKind;
  streams: readonly string[];
  list(stream: string, cursor: string | null): Promise<ReadOnlyPage>;
};

export class ReadOnlyRefused extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = 'ReadOnlyRefused';
  }
}

export const PAGE_SIZE = 100;

const text = (value: unknown, max = 300) =>
  typeof value === 'string'
    ? value
        .replace(/\p{Cc}/gu, ' ')
        .trim()
        .slice(0, max)
    : typeof value === 'number' && Number.isFinite(value)
      ? String(value)
      : '';
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

async function getJson(transport: ReadOnlyTransport, url: URL): Promise<unknown> {
  const response = await transport({ method: 'GET', url: url.toString() });
  if (response.status === 401 || response.status === 403) throw new ReadOnlyRefused('NOT_ALLOWED');
  if (response.status === 429 || response.status >= 500) throw new ReadOnlyRefused('UNAVAILABLE');
  if (response.status < 200 || response.status >= 300) throw new ReadOnlyRefused('REFUSED');
  return response.json;
}

function pinned(base: string, hostPattern: RegExp): URL {
  let url: URL;
  try {
    url = new URL(base);
  } catch {
    throw new ReadOnlyRefused('ADDRESS_REFUSED');
  }
  if (url.protocol !== 'https:' || url.username || url.password || !hostPattern.test(url.hostname))
    throw new ReadOnlyRefused('ADDRESS_REFUSED');
  return url;
}

function streamOf(streams: readonly string[], stream: string) {
  if (!streams.includes(stream)) throw new ReadOnlyRefused('STREAM_UNKNOWN');
  return stream;
}

// --- 1C:Enterprise, through its standard OData interface, on the company's own published base.

const ONEC_STREAMS = {
  counterparties: 'Catalog_Контрагенты',
  invoices: 'Document_СчетНаОплатуПокупателю',
} as const;

/**
 * `base` is the published base's OData root, such as https://1c.example.uz/base/odata/standard.odata/. The
 * host must be the company's own public name: never an address, never an internal suffix.
 */
export function createOneCSource(base: string, transport: ReadOnlyTransport): ReadOnlySource {
  const root = pinned(
    base,
    /^(?!localhost$)(?!.*\.(local|internal|lan)$)[a-z0-9.-]+\.[a-z]{2,63}$/i,
  );
  const streams = Object.keys(ONEC_STREAMS);
  return {
    kind: 'onec',
    streams,
    async list(stream, cursor) {
      const entity = ONEC_STREAMS[streamOf(streams, stream) as keyof typeof ONEC_STREAMS];
      const skip = cursor && /^\d{1,7}$/.test(cursor) ? Number(cursor) : 0;
      const url = new URL(encodeURI(entity), root.toString().endsWith('/') ? root : `${root}/`);
      url.searchParams.set('$format', 'json');
      url.searchParams.set('$top', String(PAGE_SIZE));
      url.searchParams.set('$skip', String(skip));
      const json = await getJson(transport, url);
      const rows = isRecord(json) && Array.isArray(json.value) ? json.value.filter(isRecord) : [];
      return {
        records: rows.map((row) => ({
          source: 'onec',
          stream,
          externalId: text(row.Ref_Key, 64),
          title: text(row.Description) || text(row.Number),
          updatedAt: null,
          fields:
            stream === 'counterparties'
              ? { taxId: text(row['ИНН'], 20), fullName: text(row['НаименованиеПолное']) }
              : {
                  number: text(row.Number, 40),
                  date: text(row.Date, 40),
                  amount: text(row['СуммаДокумента'], 40),
                },
        })),
        next: rows.length === PAGE_SIZE ? String(skip + PAGE_SIZE) : null,
      };
    },
  };
}

// --- Bitrix24, through an inbound webhook address the company makes with read rights only.

const BITRIX_STREAMS = { deals: 'crm.deal.list', contacts: 'crm.contact.list' } as const;

/** `base` is the webhook root, https://<portal>.bitrix24.<tld>/rest/<user>/<key>/. Only list methods. */
export function createBitrix24Source(base: string, transport: ReadOnlyTransport): ReadOnlySource {
  const root = pinned(base, /^[a-z0-9-]+\.bitrix24\.(ru|uz|kz|by|com|de|eu)$/i);
  if (!/^\/rest\/\d{1,10}\/[A-Za-z0-9]{8,64}\/?$/.test(root.pathname))
    throw new ReadOnlyRefused('ADDRESS_REFUSED');
  const streams = Object.keys(BITRIX_STREAMS);
  return {
    kind: 'bitrix24',
    streams,
    async list(stream, cursor) {
      const method = BITRIX_STREAMS[streamOf(streams, stream) as keyof typeof BITRIX_STREAMS];
      const start = cursor && /^\d{1,7}$/.test(cursor) ? cursor : '0';
      const url = new URL(`${method}.json`, root.toString().endsWith('/') ? root : `${root}/`);
      url.searchParams.set('start', start);
      const json = await getJson(transport, url);
      const rows = isRecord(json) && Array.isArray(json.result) ? json.result.filter(isRecord) : [];
      const next = isRecord(json) && typeof json.next === 'number' ? String(json.next) : null;
      return {
        records: rows.map((row) => ({
          source: 'bitrix24',
          stream,
          externalId: text(row.ID, 40),
          title:
            stream === 'deals'
              ? text(row.TITLE)
              : [text(row.NAME), text(row.LAST_NAME)].filter(Boolean).join(' '),
          updatedAt: text(row.DATE_MODIFY, 40) || null,
          fields:
            stream === 'deals'
              ? {
                  stage: text(row.STAGE_ID, 60),
                  amount: text(row.OPPORTUNITY, 40),
                  currency: text(row.CURRENCY_ID, 8),
                }
              : { company: text(row.COMPANY_TITLE) },
        })),
        next,
      };
    },
  };
}

// --- Google Workspace: the person's calendar and Drive file list, never file contents.

export function createGoogleSource(transport: ReadOnlyTransport): ReadOnlySource {
  const streams = ['calendar_events', 'drive_files'];
  return {
    kind: 'google',
    streams,
    async list(stream, cursor) {
      streamOf(streams, stream);
      const url =
        stream === 'calendar_events'
          ? new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events')
          : new URL('https://www.googleapis.com/drive/v3/files');
      url.searchParams.set(
        stream === 'calendar_events' ? 'maxResults' : 'pageSize',
        String(PAGE_SIZE),
      );
      if (stream === 'drive_files')
        url.searchParams.set('fields', 'nextPageToken,files(id,name,mimeType,modifiedTime)');
      if (cursor && /^[A-Za-z0-9_\-=.]{1,500}$/.test(cursor))
        url.searchParams.set('pageToken', cursor);
      const json = await getJson(transport, url);
      const items = isRecord(json)
        ? (Array.isArray(json.items)
            ? json.items
            : Array.isArray(json.files)
              ? json.files
              : []
          ).filter(isRecord)
        : [];
      return {
        records: items.map((item) => ({
          source: 'google',
          stream,
          externalId: text(item.id, 200),
          title: text(item.summary) || text(item.name),
          updatedAt: text(item.updated, 40) || text(item.modifiedTime, 40) || null,
          fields:
            stream === 'calendar_events'
              ? {
                  start: text(
                    isRecord(item.start) ? (item.start.dateTime ?? item.start.date) : '',
                    40,
                  ),
                  end: text(isRecord(item.end) ? (item.end.dateTime ?? item.end.date) : '', 40),
                }
              : { mimeType: text(item.mimeType, 120) },
        })),
        next: isRecord(json) && typeof json.nextPageToken === 'string' ? json.nextPageToken : null,
      };
    },
  };
}

// --- Microsoft 365: the person's calendar and OneDrive file list, through Graph, never file contents.

export function createMicrosoftSource(transport: ReadOnlyTransport): ReadOnlySource {
  const streams = ['calendar_events', 'drive_files'];
  const graph = 'https://graph.microsoft.com/v1.0/';
  return {
    kind: 'microsoft',
    streams,
    async list(stream, cursor) {
      streamOf(streams, stream);
      let url: URL;
      if (cursor) {
        // Graph pages with a full next link. Only one on Graph itself, for the same resource, is followed.
        url = pinned(cursor, /^graph\.microsoft\.com$/);
        const want =
          stream === 'calendar_events' ? '/v1.0/me/events' : '/v1.0/me/drive/root/children';
        if (url.pathname !== want) throw new ReadOnlyRefused('ADDRESS_REFUSED');
      } else {
        url = new URL(stream === 'calendar_events' ? 'me/events' : 'me/drive/root/children', graph);
        url.searchParams.set('$top', String(PAGE_SIZE));
      }
      const json = await getJson(transport, url);
      const rows = isRecord(json) && Array.isArray(json.value) ? json.value.filter(isRecord) : [];
      return {
        records: rows.map((row) => ({
          source: 'microsoft',
          stream,
          externalId: text(row.id, 200),
          title: text(row.subject) || text(row.name),
          updatedAt: text(row.lastModifiedDateTime, 40) || null,
          fields:
            stream === 'calendar_events'
              ? {
                  start: text(isRecord(row.start) ? row.start.dateTime : '', 40),
                  end: text(isRecord(row.end) ? row.end.dateTime : '', 40),
                }
              : { size: text(row.size, 20) },
        })),
        next:
          isRecord(json) && typeof json['@odata.nextLink'] === 'string'
            ? json['@odata.nextLink']
            : null,
      };
    },
  };
}
