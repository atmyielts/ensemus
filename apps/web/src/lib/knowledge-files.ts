// What a person may add to company knowledge, in the words and the file picker. Both come from the list
// the server itself accepts, so neither can promise or hide a format. Client-safe: no server imports.
import {
  INGESTIBLE_EXTENSIONS,
  MAX_DOCUMENT_BYTES,
  type IngestibleMediaType,
} from '@ensemus/domain/knowledge';
import { ENGLISH, type Text } from './text';

/** A new format does not compile until it is named here. The order is the order people read. */
const NAMES: Record<IngestibleMediaType, string> = {
  'application/pdf': 'PDF',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PowerPoint',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel',
  'text/plain': 'text',
  'text/markdown': 'Markdown',
  'text/csv': 'CSV',
  'text/html': 'HTML',
  'application/json': 'JSON',
};

/** For a file input's `accept`. */
export const KNOWLEDGE_FILE_ACCEPT = Object.keys(INGESTIBLE_EXTENSIONS)
  .map((extension) => `.${extension}`)
  .join(',');

export const KNOWLEDGE_FILE_KINDS = new Intl.ListFormat('en-GB', { type: 'disjunction' }).format(
  Object.values(NAMES),
);

/** What to say beside a file picker. Only plain text is named in words; every other format keeps its own name. */
export function knowledgeFileHelp(t: Text = ENGLISH): string {
  const kinds = Object.values(NAMES).map((name) =>
    name === NAMES['text/plain'] ? t('text', undefined, 'file format') : name,
  );
  return t(
    '{kinds} or {last}, up to {size} MB. Save older Word, PowerPoint and Excel files in the current format first. A scanned PDF needs selectable text.',
    {
      kinds: kinds.slice(0, -1).join(', '),
      last: kinds.at(-1)!,
      size: MAX_DOCUMENT_BYTES / 1_048_576,
    },
  );
}

export const KNOWLEDGE_FILE_HELP = knowledgeFileHelp();
