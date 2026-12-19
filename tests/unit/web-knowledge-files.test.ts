// The file picker and its help must say what the server accepts, no more and no less.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { INGESTIBLE_EXTENSIONS } from '@ensemus/domain/knowledge';
import { KNOWLEDGE_FILE_ACCEPT, KNOWLEDGE_FILE_HELP } from '../../apps/web/src/lib/knowledge-files';

const source = (path: string) =>
  readFileSync(new URL(`../../apps/web/src/${path}`, import.meta.url), 'utf8');

describe('the files a person can add to company knowledge', () => {
  it('offers every format the server accepts, and only those', () => {
    expect(KNOWLEDGE_FILE_ACCEPT.split(',').sort()).toEqual(
      Object.keys(INGESTIBLE_EXTENSIONS)
        .map((extension) => `.${extension}`)
        .sort(),
    );
  });
  it('names them, and the size, in words', () => {
    for (const name of ['PDF', 'Word', 'PowerPoint', 'Excel', 'Markdown', 'CSV', 'up to 25 MB'])
      expect(KNOWLEDGE_FILE_HELP).toContain(name);
  });
  it.each(['components/knowledge-upload-form.tsx', 'components/knowledge-form.tsx'])(
    'leaves no second list in %s',
    (path) => {
      expect(source(path)).toContain('KNOWLEDGE_FILE_ACCEPT');
      expect(source(path)).not.toMatch(/accept="?\{?'?\.txt/);
    },
  );
});
