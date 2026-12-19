// What a reviewer sees of a change an agent wants to make through Google Workspace or Microsoft 365
// (ADR-038 D6). One view per suite tool that writes or drafts, built only from the payload the approval
// binds and this organization's own rows: never from anything a provider said. Pure, so every tool's view
// is tested without a page. The page writes each text out with `showInvisible`, and React keeps it text.
import {
  connectedToolPayloadSchema,
  isConnectedToolId,
  parseSuiteActionPayload,
} from '@ensemus/contracts/ai-tools';
import { looksLikeFormula, type SuiteToolArgs } from '@ensemus/contracts/suite-tools';
import { toolManifest } from '@ensemus/domain/ai-tools';
import type { SuiteToolId } from '@ensemus/domain/suite-tools';
import { numberText, zonedText } from './moment-words';
import { ENGLISH, phrase, phrases, type Text } from './text';

/** One address, and whether it belongs to no active member here. */
export type ViewAddress = { address: string; outside: boolean };

export type ViewField =
  | { kind: 'text'; label: string; text: string }
  | { kind: 'addresses'; label: string; addresses: readonly ViewAddress[] }
  /** Longer text, shown as written, line breaks and all. */
  | { kind: 'body'; label: string; text: string }
  /** Cells as text, bounded. What is left out is counted, and the stored action below holds it all. */
  | {
      kind: 'table';
      label: string;
      rows: readonly (readonly string[])[];
      hiddenRows: number;
      hiddenColumns: number;
    }
  /** Something a reviewer must not miss, shown prominently, with each item written out in full. */
  | { kind: 'warning'; label: string; text: string; items: readonly string[] };

export type SuiteActionView = {
  /** The heading over the payload. */
  heading: string;
  /** One or two sentences on what this reaches, for the risk line. */
  reach: string;
  fields: readonly ViewField[];
};

/** What only this organization's rows can say. */
export type SuiteViewFacts = {
  connection: {
    connectorType: string;
    displayName: string;
    ownerKind: 'organization' | 'member';
    ownerName: string | null;
  } | null;
  /** Lower-cased addresses of active members here. Anyone else is outside the organization. */
  memberAddresses: ReadonlySet<string>;
  /**
   * For a new file, its parent folder's name as this organization's sync recorded it on that connection.
   * Null or absent when the sync never saw it.
   */
  parentFolderName?: string | null;
};

/** Every suite tool that changes something or drafts, each with the view a reviewer relies on. */
export type SuiteWriteToolId = Exclude<
  SuiteToolId,
  | 'gmail.search'
  | 'gmail.read_thread'
  | 'drive.search'
  | 'docs.read'
  | 'sheets.read_range'
  | 'calendar.list_events'
  | 'outlook.search'
  | 'outlook.read_thread'
  | 'onedrive.search'
  | 'word.read'
  | 'excel.read_range'
>;

type Payload<Id extends SuiteWriteToolId> = Omit<SuiteToolArgs<Id>, 'connection_id'>;
type Build<Id extends SuiteWriteToolId> = (
  payload: Payload<Id>,
  facts: SuiteViewFacts,
  t: Text,
) => Omit<SuiteActionView, 'fields'> & { fields: ViewField[] };

export const TABLE_MAX_ROWS = 50;
export const TABLE_MAX_COLUMNS = 20;
const CELL_MAX = 500;

const PROVIDERS: Readonly<Record<string, string>> = {
  google_workspace: 'Google Workspace',
  microsoft_365: 'Microsoft 365',
};

/** What each kind of file is called in the reader's language. In English it is shown as stored. */
const FILE_KINDS: Readonly<Record<string, string>> = {
  'text/plain': phrase('text/plain'),
  'text/markdown': phrase('text/markdown'),
  'text/csv': phrase('text/csv'),
};

const text = (label: string, value: string): ViewField => ({ kind: 'text', label, text: value });
const body = (label: string, value: string): ViewField => ({ kind: 'body', label, text: value });

function addresses(label: string, list: readonly string[] | undefined, facts: SuiteViewFacts) {
  if (!list || list.length === 0) return [];
  return [
    {
      kind: 'addresses' as const,
      label,
      addresses: list.map((address) => ({
        address,
        outside: !facts.memberAddresses.has(address.toLowerCase()),
      })),
    },
  ];
}

function outsideCount(list: readonly string[], facts: SuiteViewFacts) {
  return list.filter((address) => !facts.memberAddresses.has(address.toLowerCase())).length;
}

const people = (count: number, t: Text) => t.count(count, 'one person', '{count} people');

function outsideWords(list: readonly string[], facts: SuiteViewFacts, t: Text) {
  const outside = outsideCount(list, facts);
  if (outside === 0) return t('all of them members here');
  if (outside === list.length)
    return list.length === 1 ? t('not a member here') : t('none of them members here');
  return t('{outside} of them not members here', { outside });
}

/** Whose account it is, from this organization's own record of the connection. */
function connectionField(facts: SuiteViewFacts, t: Text): ViewField {
  const connection = facts.connection;
  if (!connection)
    return text(t('Through'), t('A connection you cannot see. Deny it if you are not sure.'));
  const provider = PROVIDERS[connection.connectorType] ?? t('An unknown provider');
  const whose =
    connection.ownerKind === 'organization'
      ? t('the organization’s connection')
      : t('{name}’s own account', { name: connection.ownerName ?? t('someone no longer here') });
  return text(
    t('Through'),
    t('{provider}, {whose}, named “{name}”', { provider, whose, name: connection.displayName }),
  );
}

function ownerWords(facts: SuiteViewFacts, t: Text) {
  const connection = facts.connection;
  if (!connection || connection.ownerKind === 'organization') return t('the connected account’s');
  return t('{name}’s', { name: connection.ownerName ?? t('someone no longer here') });
}

/** An instant as the payload gives it, and as a clock in the event's own zone reads it. */
export function timeWords(instant: string, zone: string | undefined, t: Text = ENGLISH): string {
  if (!zone) return t('{instant}, in the event’s current time zone', { instant });
  try {
    return `${zonedText(instant, zone, t.language)} (${instant}, ${zone})`;
  } catch {
    return t('{instant} ({zone}, a time zone this server does not know)', { instant, zone });
  }
}

const SEND_UPDATES_WORDS = phrases({
  all: 'Everyone invited is told by the provider',
  external_only: 'Only guests who do not use Google Calendar are told',
  none: 'Nobody is told',
} as const);

function calendarWords(calendarId: string, t: Text) {
  return calendarId === 'primary'
    ? t('Their main calendar')
    : t('Calendar {calendarId}', { calendarId });
}

function table(label: string, values: readonly (readonly unknown[])[], t: Text) {
  const width = Math.max(0, ...values.map((row) => row.length));
  const cell = (value: unknown) => {
    if (value === null || value === undefined) return t('(left as it is)');
    const words = String(value);
    return words.length > CELL_MAX
      ? t('{words}… (cut here, not in the change)', { words: words.slice(0, CELL_MAX) })
      : words;
  };
  return {
    kind: 'table' as const,
    label,
    rows: values.slice(0, TABLE_MAX_ROWS).map((row) => row.slice(0, TABLE_MAX_COLUMNS).map(cell)),
    hiddenRows: Math.max(0, values.length - TABLE_MAX_ROWS),
    hiddenColumns: Math.max(0, width - TABLE_MAX_COLUMNS),
  };
}

/** How many formula cells a warning writes out in full. The count covers every one. */
export const FORMULA_EXAMPLES = 5;

/** Column letters for a zero-based index: 0 is A, 25 is Z, 26 is AA. */
export function columnName(index: number): string {
  let name = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  }
  return name;
}

/**
 * Where a range's values start: its sheet, if it names one, and its first cell. A range of whole columns
 * starts at row 1, and one of whole rows at column A, as the provider writes them.
 */
export function rangeStart(range: string): { sheet: string | null; column: number; row: number } {
  const bang = range.lastIndexOf('!');
  const sheet = bang >= 0 ? range.slice(0, bang) : null;
  const first = (bang >= 0 ? range.slice(bang + 1) : range).split(':')[0] ?? '';
  const match = /^([A-Za-z]{0,3})(\d{0,7})$/.exec(first);
  const letters = (match?.[1] ?? '').toUpperCase();
  const column = [...letters].reduce((sum, char) => sum * 26 + (char.charCodeAt(0) - 64), 0);
  const row = Number(match?.[2] || '1');
  return { sheet, column: Math.max(0, column - 1), row: Math.max(1, row) };
}

/**
 * Every cell of the whole payload a spreadsheet may read as a formula, not only the part the table shows:
 * how many, and the first few by address with their text in full.
 */
export function formulaCells(range: string, values: readonly (readonly unknown[])[]) {
  const start = rangeStart(range);
  const prefix = start.sheet === null ? '' : `${start.sheet}!`;
  let count = 0;
  const first: { address: string; value: string }[] = [];
  values.forEach((row, r) =>
    row.forEach((cell, c) => {
      if (!looksLikeFormula(cell)) return;
      count += 1;
      if (first.length < FORMULA_EXAMPLES) {
        first.push({
          address: `${prefix}${columnName(start.column + c)}${start.row + r}`,
          value: cell,
        });
      }
    }),
  );
  return { count, first };
}

function formulaWarnings(
  range: string,
  values: readonly (readonly unknown[])[],
  readAsTyped: boolean,
  provider: 'sheet' | 'workbook',
  t: Text,
): ViewField[] {
  const found = formulaCells(range, values);
  const fields: ViewField[] = [];
  if (found.count > 0) {
    fields.push({
      kind: 'warning',
      label: t('Formulas'),
      text: readAsTyped
        ? provider === 'sheet'
          ? t.count(
              found.count,
              'One cell starts with =, +, - or @, so the sheet will read it as a formula and work it out. A formula can calculate, look things up, or show something other than what is written here. Check each one.',
              '{count} cells start with =, +, - or @, so the sheet will read them as a formula and work them out. A formula can calculate, look things up, or show something other than what is written here. Check each one.',
            )
          : t.count(
              found.count,
              'One cell starts with =, +, - or @, so the workbook will read it as a formula and work it out. A formula can calculate, look things up, or show something other than what is written here. Check each one.',
              '{count} cells start with =, +, - or @, so the workbook will read them as a formula and work them out. A formula can calculate, look things up, or show something other than what is written here. Check each one.',
            )
        : t.count(
            found.count,
            'One cell starts with =, +, - or @. It is stored as text, exactly as written, but anyone who edits such a cell later may turn it into a formula.',
            '{count} cells start with =, +, - or @. They are stored as text, exactly as written, but anyone who edits such a cell later may turn it into a formula.',
          ),
      items: found.first.map((cell) => `${cell.address}: ${cell.value}`),
    });
  }
  if (readAsTyped && provider === 'sheet') {
    fields.push({
      kind: 'warning',
      label: t('Read as typed'),
      text: t(
        'Every value is read as if a person typed it, so anything that looks like a formula, a number or a date is worked out by the sheet rather than stored as written.',
      ),
      items: [],
    });
  }
  return fields;
}

function mailView(kind: 'send' | 'draft'): Build<'gmail.send'> {
  return (payload, facts, t) => {
    const { message } = payload;
    const everyone = [...message.to, ...(message.cc ?? []), ...(message.bcc ?? [])];
    const who = { people: people(everyone.length, t), members: outsideWords(everyone, facts, t) };
    const reach =
      kind === 'send'
        ? t('This sends an email to {people}, {members}, and it cannot be recalled.', who)
        : t(
            'This saves a draft in {owner} mailbox, addressed to {people}, {members}. Nobody receives it until someone sends it.',
            { ...who, owner: ownerWords(facts, t) },
          );
    return {
      heading:
        kind === 'send'
          ? t('The exact email that would go')
          : t('The exact draft that would be saved'),
      reach,
      fields: [
        connectionField(facts, t),
        ...addresses(t('To'), message.to, facts),
        ...addresses(t('Copied'), message.cc, facts),
        ...addresses(t('Copied without the others seeing'), message.bcc, facts),
        text(t('Subject'), message.subject),
        ...(message.in_reply_to
          ? [
              text(
                t('Answers'),
                t('The message with ID {id}, in its conversation', { id: message.in_reply_to }),
              ),
            ]
          : []),
        body(t('Text'), message.text_body),
      ],
    };
  };
}

const createEvent: Build<'calendar.create_event'> = (payload, facts, t) => ({
  heading: t('The exact event that would be created'),
  reach:
    payload.attendees.length === 0
      ? t('This adds an event to a calendar, with nobody invited.')
      : t('This adds an event and invites {people}, {members}. {told}.', {
          people: people(payload.attendees.length, t),
          members: outsideWords(payload.attendees, facts, t),
          told: t(SEND_UPDATES_WORDS[payload.send_updates]),
        }),
  fields: [
    connectionField(facts, t),
    text(t('Calendar'), calendarWords(payload.calendar_id, t)),
    text(t('Title'), payload.summary),
    text(t('Starts'), timeWords(payload.start, payload.time_zone, t)),
    text(t('Ends'), timeWords(payload.end, payload.time_zone, t)),
    text(t('Time zone'), payload.time_zone),
    ...(payload.location !== undefined ? [text(t('Where'), payload.location)] : []),
    ...(payload.attendees.length
      ? addresses(t('Invited'), payload.attendees, facts)
      : [text(t('Invited'), t('Nobody'))]),
    text(t('Who is told'), t(SEND_UPDATES_WORDS[payload.send_updates])),
    ...(payload.description !== undefined ? [body(t('Description'), payload.description)] : []),
  ],
});

const updateEvent: Build<'calendar.update_event'> = (payload, facts, t) => {
  const { changes } = payload;
  const zone = changes.time_zone;
  const invited = changes.attendees;
  return {
    heading: t('The exact change to an event'),
    reach: t('This changes an existing event. Only the fields below change. {told}.', {
      told: t(SEND_UPDATES_WORDS[payload.send_updates]),
    }),
    fields: [
      connectionField(facts, t),
      text(t('Calendar'), calendarWords(payload.calendar_id, t)),
      text(t('Event'), payload.event_id),
      ...(changes.summary !== undefined ? [text(t('New title'), changes.summary)] : []),
      ...(changes.start !== undefined
        ? [text(t('New start'), timeWords(changes.start, zone, t))]
        : []),
      ...(changes.end !== undefined ? [text(t('New end'), timeWords(changes.end, zone, t))] : []),
      ...(zone !== undefined ? [text(t('New time zone'), zone)] : []),
      ...(changes.location !== undefined ? [text(t('New place'), changes.location)] : []),
      ...(invited !== undefined
        ? invited.length
          ? addresses(t('Invited from now on, and only these'), invited, facts)
          : [text(t('Invited from now on'), t('Nobody: everyone invited is removed'))]
        : []),
      text(t('Who is told'), t(SEND_UPDATES_WORDS[payload.send_updates])),
      ...(changes.description !== undefined
        ? [body(t('New description'), changes.description)]
        : []),
    ],
  };
};

/** The folder a new file goes in: its synced name if this organization's sync saw it, else its ID. */
function folderWords(parentId: string | undefined, facts: SuiteViewFacts, t: Text) {
  if (!parentId) return t('The top folder');
  const name = facts.parentFolderName;
  return name
    ? t('“{name}”, the folder with ID {id}', { name, id: parentId })
    : t('The folder with ID {id}, a folder not known here', { id: parentId });
}

function fileView(): Build<'onedrive.create_file'> {
  return (payload, facts, t) => {
    const bytes = new TextEncoder().encode(payload.text).length;
    return {
      heading: t('The exact file that would be created'),
      reach: t('This creates a new file in {owner} files. It replaces nothing.', {
        owner: ownerWords(facts, t),
      }),
      fields: [
        connectionField(facts, t),
        text(t('File name'), payload.name),
        text(t('Kind'), t(FILE_KINDS[payload.media_type] ?? payload.media_type)),
        text(
          t('Size'),
          t.count(bytes, '1 byte', '{number} bytes', { number: numberText(bytes, t.language) }),
        ),
        ...(payload.drive_id !== undefined ? [text(t('Drive'), payload.drive_id)] : []),
        text(t('Folder'), folderWords(payload.parent_id, facts, t)),
        body(t('Contents'), payload.text),
      ],
    };
  };
}

const docsEdit: Build<'docs.edit'> = (payload, facts, t) => ({
  heading: t('The exact edit to a document'),
  reach: t.count(
    payload.edits.length,
    'This makes one change to a document, in this order. Google refuses it if the document has changed since revision {revision}.',
    'This makes {count} changes to a document, in this order. Google refuses it if the document has changed since revision {revision}.',
    { revision: payload.required_revision_id },
  ),
  fields: [
    connectionField(facts, t),
    text(t('Document'), payload.document_id),
    text(t('Only if the document is still at revision'), payload.required_revision_id),
    ...payload.edits.map((edit, index) => {
      const step = index + 1;
      if (edit.kind === 'insert_text')
        return body(
          t('Change {step}: insert at position {index}', { step, index: edit.index }),
          edit.text,
        );
      if (edit.kind === 'delete_range')
        return text(
          t('Change {step}: delete', { step }),
          t('Positions {start} up to {end}', { start: edit.start_index, end: edit.end_index }),
        );
      return body(
        edit.match_case
          ? t('Change {step}: replace every “{find}”, matching case, with', {
              step,
              find: edit.find,
            })
          : t('Change {step}: replace every “{find}” with', { step, find: edit.find }),
        edit.replace === '' ? t('(nothing: each is deleted)') : edit.replace,
      );
    }),
  ],
});

const sheetsWrite: Build<'sheets.write_range'> = (payload, facts, t) => ({
  heading: t('The exact cells that would change'),
  reach: t.count(
    payload.values.length,
    'This writes one row of a spreadsheet, replacing what is there.',
    'This writes {count} rows of a spreadsheet, replacing what is there.',
  ),
  fields: [
    connectionField(facts, t),
    text(t('Spreadsheet'), payload.spreadsheet_id),
    text(t('Range'), payload.range),
    text(
      t('Read as'),
      payload.value_input === 'raw'
        ? t('Exactly as written, nothing worked out')
        : t('As if a person typed it, so formulas and dates are worked out'),
    ),
    ...formulaWarnings(
      payload.range,
      payload.values,
      payload.value_input === 'user_entered',
      'sheet',
      t,
    ),
    table(t('Values'), payload.values, t),
  ],
});

const excelWrite: Build<'excel.write_range'> = (payload, facts, t) => ({
  heading: t('The exact cells that would change'),
  reach: t.count(
    payload.values.length,
    'This writes one row of a workbook, replacing what is there.',
    'This writes {count} rows of a workbook, replacing what is there.',
  ),
  fields: [
    connectionField(facts, t),
    text(t('Drive'), payload.drive_id),
    text(t('Workbook'), payload.item_id),
    text(t('Worksheet'), payload.worksheet),
    text(t('Range'), payload.range),
    // Graph's range `values` are taken as a person typing them would be, so a cell starting with = may
    // become a formula. Context7's copy of the reference calls them raw values without settling it, so a
    // reviewer is told the stronger reading.
    ...formulaWarnings(payload.range, payload.values, true, 'workbook', t),
    table(t('Values'), payload.values, t),
  ],
});

const teamsPost: Build<'teams.post_message'> = (payload, facts, t) => ({
  heading: t('The exact message that would be posted'),
  reach: t(
    'This posts a message to a Teams channel, where everyone in the channel can read it, and it cannot be taken back.',
  ),
  fields: [
    connectionField(facts, t),
    text(t('Team'), payload.team_id),
    text(t('Channel'), payload.channel_id),
    ...(payload.subject !== undefined ? [text(t('Subject'), payload.subject)] : []),
    body(t('Message'), payload.text_body),
  ],
});

/** One view for every suite tool that writes or drafts. A test holds this to the manifests. */
export const SUITE_ACTION_VIEWS: { readonly [Id in SuiteWriteToolId]: Build<Id> } = {
  'gmail.send': mailView('send'),
  'gmail.create_draft': mailView('draft'),
  'outlook.send': mailView('send'),
  'outlook.create_draft': mailView('draft'),
  'calendar.create_event': createEvent,
  'calendar.update_event': updateEvent,
  'drive.create_file': fileView(),
  'onedrive.create_file': fileView(),
  'docs.edit': docsEdit,
  'sheets.write_range': sheetsWrite,
  'excel.write_range': excelWrite,
  'teams.post_message': teamsPost,
};

const CONNECTED_MAX_FIELDS = 60;

/** Each value on its own line, under the name of the thing it belongs to. Every value is shown as text. */
function argumentFields(value: unknown, label: string, into: ViewField[], t: Text): number {
  if (typeof value === 'object' && value !== null) {
    const entries = Array.isArray(value)
      ? value.map((item, index) => [String(index + 1), item] as const)
      : Object.entries(value);
    return entries.reduce(
      (left, [name, item]) =>
        left + argumentFields(item, label ? `${label}, ${name}` : name, into, t),
      0,
    );
  }
  if (into.length >= CONNECTED_MAX_FIELDS) return 1;
  const words =
    value === null
      ? t('Nothing')
      : value === true
        ? t('Yes')
        : value === false
          ? t('No')
          : String(value);
  into.push(words.length > 80 || words.includes('\n') ? body(label, words) : text(label, words));
  return 0;
}

/** A reviewed tool on a connected server. The server named it, so the page says whose name it is. */
function connectedView(payload: unknown, facts: SuiteViewFacts, t: Text): SuiteActionView | null {
  const parsed = connectedToolPayloadSchema.safeParse(payload);
  if (!parsed.success) return null;
  const server = facts.connection?.displayName ?? t('A connection that is no longer there');
  const fields: ViewField[] = [];
  const left = argumentFields(parsed.data.arguments, '', fields, t);
  return {
    heading: t('What it would ask the connected system to do'),
    reach: t(
      'This changes something in {server}, and Ensemus cannot take it back. An administrator reviewed this tool, but only that system knows exactly what it does with what is sent.',
      { server },
    ),
    fields: [
      text(t('Connected system'), server),
      text(t('Its name for this action'), parsed.data.tool_name),
      ...fields,
      ...(fields.length === 0 ? [text(t('What is sent'), t('Nothing more'))] : []),
      ...(left > 0
        ? [
            {
              kind: 'warning' as const,
              label: t('More than fits here'),
              text: t(
                '{left} more values are in the technical details below, and approving covers all of them.',
                { left },
              ),
              items: [],
            },
          ]
        : []),
    ],
  };
}

/**
 * The view of one stored suite action, or null: a tool with no view, a tool that is not a change, or a
 * payload that no longer fits its tool's schema. Null sends the page to the stored action as JSON, and the
 * page says nobody should approve what does not add up.
 */
export function suiteActionView(
  toolId: string,
  connectionId: string,
  payload: unknown,
  facts: SuiteViewFacts,
  t: Text = ENGLISH,
): SuiteActionView | null {
  if (isConnectedToolId(toolId) && toolManifest(toolId)?.class === 'external_write')
    return connectedView(payload, facts, t);
  if (!Object.hasOwn(SUITE_ACTION_VIEWS, toolId)) return null;
  const manifest = toolManifest(toolId);
  if (manifest?.class !== 'external_write' && manifest?.class !== 'draft_only') return null;
  // Parsed to check its shape only: the reviewer sees the payload exactly as stored and as it would go.
  if (!parseSuiteActionPayload(toolId, connectionId, payload)) return null;
  const build = SUITE_ACTION_VIEWS[toolId as SuiteWriteToolId] as Build<SuiteWriteToolId>;
  return build(payload as Payload<SuiteWriteToolId>, facts, t);
}
