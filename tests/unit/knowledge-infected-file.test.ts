// A Knowledge file the malware check found unsafe is never handed to a person: the one function that opens an
// original refuses it, and the source page says so and offers no download (ADR-029 D4 addendum). The database
// here is scripted; the real roles and rows are in tests/integration/knowledge-ingest.test.ts.
import { createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { AppError, type ObjectStore } from '@ensemus/application';
import { openDocumentBytes } from '@ensemus/application/knowledge/sources';
import {
  knowledgeDocuments,
  knowledgeSources,
  memberships,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import {
  knowledgeObjectKey,
  originalDownloadable,
  SCAN_STATES,
  type ScanState,
} from '@ensemus/domain/knowledge';
import { describe, expect, it, vi } from 'vitest';
import {
  DownloadSourceFile,
  MalwareNotice,
} from '../../apps/web/src/components/knowledge-source-file';
import { MALWARE_CHECK } from '../../apps/web/src/lib/knowledge-source-view';
import { documentReason } from '../../apps/web/src/lib/reason-words';
import { repoRoot } from '../helpers/stack';

// Importing the real package from outside a server component throws, which is what it is for.
vi.mock('../../apps/web/node_modules/server-only/index.js', () => ({}));
const { toErrorResponse } = await import('../../apps/web/src/server/api');
const { renderToStaticMarkup } = createRequire(join(repoRoot, 'apps/web/package.json'))(
  'react-dom/server',
) as { renderToStaticMarkup: (node: unknown) => string };

const words = Buffer.from('Generated original.');

/** One readable document. `states` is the scan state each read of it finds, the last one repeating. */
function fixture(...states: ScanState[]) {
  const context: TenantContext = {
    ...createServiceContext(randomUUID()),
    actorType: 'user',
    userId: randomUUID(),
    membershipId: randomUUID(),
    role: 'member',
  };
  const documentId = randomUUID();
  let reads = 0;
  const rowsOf = (table: unknown) => {
    if (table === memberships) return [{ id: context.membershipId, role: 'member' }];
    if (table === knowledgeSources) return [{ classification: 'internal' }];
    if (table !== knowledgeDocuments) throw new Error('UNEXPECTED_TABLE');
    const scanState = states[Math.min(reads++, states.length - 1)];
    return [
      {
        id: documentId,
        sourceId: randomUUID(),
        objectKey: knowledgeObjectKey(context.organizationId, documentId),
        state: scanState === 'infected' ? 'rejected' : 'searchable',
        scanState,
        classification: 'internal',
        mediaType: 'text/plain',
        title: 'Generated',
        contentSha256: createHash('sha256').update(words).digest('hex'),
      },
    ];
  };
  const tx = {
    select: () => ({
      from: (table: unknown) => ({
        where: () =>
          Object.assign(Promise.resolve(rowsOf(table)), { for: async () => rowsOf(table) }),
      }),
    }),
  } as unknown as Tx;
  const database = {
    transaction: (_bindings: unknown, fn: (tx: Tx) => unknown) => fn(tx),
  } as unknown as AppDatabase;
  const get = vi.fn(async () => words);
  const open = () =>
    openDocumentBytes(database, { get } as unknown as ObjectStore, context, documentId);
  return { open, get };
}

describe('opening the original of a Knowledge file', () => {
  it('refuses an infected file before its bytes leave storage', async () => {
    const { open, get } = fixture('infected');
    await expect(open()).rejects.toEqual(new AppError('KNOWLEDGE_FILE_INFECTED'));
    expect(get).not.toHaveBeenCalled();
  });

  it('refuses it when the check finds something while storage is answering', async () => {
    const { open, get } = fixture('not_scanned', 'infected');
    await expect(open()).rejects.toEqual(new AppError('KNOWLEDGE_FILE_INFECTED'));
    expect(get).toHaveBeenCalledOnce();
  });

  it.each(['clean', 'not_scanned', 'scan_failed'] as const)(
    'still opens one that is %s',
    async (s) => {
      expect((await fixture(s).open()).body).toEqual(words);
    },
  );

  it('answers the public API with 403, its own code and plain words', async () => {
    const answer = toErrorResponse(new AppError('KNOWLEDGE_FILE_INFECTED'), randomUUID());
    expect(answer.status).toBe(403);
    const text = await answer.text();
    expect(text).toContain('KNOWLEDGE_FILE_INFECTED');
    expect(text).toContain('cannot be downloaded');
  });

  it('is the only way out beside an export, which takes searchable documents alone', () => {
    const text = readFileSync(
      join(repoRoot, 'packages/application/src/portability-extensions.ts'),
      'utf8',
    );
    const reader = text.slice(text.indexOf("kind: 'knowledge_document',"));
    expect(
      reader.slice(reader.indexOf('where:')).startsWith("where: `t.state='searchable' AND"),
    ).toBe(true);
    expect(text).toContain("and t.state='searchable' and t.classification<>'restricted'");
  });
});

describe('the source page', () => {
  const download = (scanState: ScanState | null) =>
    renderToStaticMarkup(
      DownloadSourceFile({ organizationId: 'org', documentId: 'doc', scanState }),
    );
  const notice = (scanState: ScanState | null) =>
    renderToStaticMarkup(MalwareNotice({ scanState }));

  it('offers the download exactly when the server would allow it', () => {
    for (const state of SCAN_STATES)
      expect(download(state).includes('Download source file'), state).toBe(
        originalDownloadable(state),
      );
    expect(download('infected')).toBe('');
    expect(download(null)).toBe('');
    expect(download('clean')).toContain(
      'href="/api/v1/organizations/org/knowledge/documents/doc/content"',
    );
  });

  it('names every state, and only an unscanned file is called not scanned', () => {
    expect(Object.keys(MALWARE_CHECK).sort()).toEqual([...SCAN_STATES].sort());
    expect(new Set(Object.values(MALWARE_CHECK)).size).toBe(SCAN_STATES.length);
    expect(MALWARE_CHECK.infected).toContain('Unsafe');
    expect(MALWARE_CHECK.scan_failed).toContain('did not finish');
  });

  it('warns about a file whose check did not finish, and says nothing over a clean one', () => {
    expect(notice('scan_failed')).toContain('may not be safe');
    expect(notice('not_scanned')).toContain('was not checked for malware');
    expect(notice('clean')).toBe('');
  });

  it('is built from those parts, with no download link of its own', () => {
    const page = readFileSync(
      join(repoRoot, 'apps/web/src/app/o/[organizationId]/knowledge/sources/[sourceId]/page.tsx'),
      'utf8',
    );
    expect(page).toContain('<DownloadSourceFile');
    expect(page).toContain('<MalwareNotice');
    expect(page).toContain('MALWARE_CHECK[source.scanState]');
    expect(page).not.toContain('/content`');
    expect(page).not.toContain("'flagged'");
  });

  it('says an unsafe file is stored and out of reach, never that it was not kept', () => {
    const reason = documentReason('SCAN_FLAGGED');
    expect(reason).toContain('still stored');
    expect(reason).toContain('nobody can search it or download it');
    expect(reason).not.toContain('not kept');
  });
});
