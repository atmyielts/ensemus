// A person's own Home and pages (ADR-077). A page keeps which blocks it has and what a note says, and never what
// a block found: each is read again for whoever opens the page. Only its own person changes one. A page can be
// shared with the company to read; an owner or admin has no right to a private one. The database holds the same
// rules (0938).
import { memberships, users, withTenantTx } from '@ensemus/database';
import type { AppDatabase, TenantContext, Tx } from '@ensemus/database';
import { pages } from '@ensemus/database/product';
import {
  changeBlocks,
  noteText,
  PAGE_LIMITS,
  STANDARD_HOME,
  tickTodo,
  type PageBlock,
  type PageChange,
} from '@ensemus/domain/pages';
import { isStorableText } from '@ensemus/domain/custom-object';
import { and, desc, eq, ne, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError, refusalFromDatabase } from './errors';
import { idSchema } from './ids';
import { pageBlocksSchema, storedBlocks } from './page-blocks';
import { idFromRequest } from './request-id';
import { auditAction } from './work';

export type PageView = {
  /** Null for a Home nobody has changed yet. It is not stored until someone does. */
  id: string | null;
  kind: 'home' | 'page';
  title: string;
  visibility: 'private' | 'company';
  version: number;
  blocks: readonly PageBlock[];
  /** Whether the reader is the page's own person. Nobody else may change it. */
  isMine: boolean;
  ownerName: string | null;
};

/** How a form names the page it is on. */
export const refOf = (page: PageView): PageRef =>
  page.kind === 'page' && page.id ? page.id : 'home';

/** Which page a change is for. Home is found by its person, so it needs no ID and nobody can name another's. */
export type PageRef = 'home' | (string & {});

const titleSchema = z
  .string()
  .trim()
  .min(1)
  .max(PAGE_LIMITS.titleLength)
  .refine((text) => isStorableText(text) && !/\p{Cc}/u.test(text));
const versionSchema = z.number().int().min(0).max(2_147_483_647);

function parse<T extends z.ZodType>(schema: T, value: unknown): z.output<T> {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  return parsed.data;
}

function assertPerson(context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
}

async function writeTx<T>(
  database: AppDatabase,
  context: TenantContext,
  fn: (tx: Tx) => Promise<T>,
): Promise<T> {
  assertPerson(context);
  try {
    return await withTenantTx(database, context, async (tx) => {
      // One person's changes queue here, so a first Home is made once and the limit cannot be passed.
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtextextended(${`pages:${context.organizationId}:${context.membershipId}`},0))`,
      );
      return fn(tx);
    });
  } catch (error) {
    throw refusalFromDatabase(error) ?? error;
  }
}

const mine = (context: TenantContext) => eq(pages.ownerMembershipId, context.membershipId);

/** The person's own page, or not found: someone else's is refused with the same answer as one that never was. */
async function ownPage(tx: Tx, context: TenantContext, ref: PageRef) {
  const which =
    ref === 'home'
      ? eq(pages.kind, 'home')
      : and(eq(pages.kind, 'page'), eq(pages.id, pageId(ref)));
  const [row] = await tx
    .select()
    .from(pages)
    .where(and(mine(context), which));
  return row;
}

function pageId(id: string) {
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) throw new AppError('NOT_FOUND');
  return parsed.data;
}

/** The reader's own Home, or the standard one while they have not changed it. */
export async function getMyHome(database: AppDatabase, context: TenantContext): Promise<PageView> {
  assertPerson(context);
  const row = await withTenantTx(database, context, (tx) => ownPage(tx, context, 'home'));
  return {
    id: row?.id ?? null,
    kind: 'home',
    title: '',
    visibility: 'private',
    version: row?.version ?? 0,
    blocks: row ? storedBlocks(row.blocks) : STANDARD_HOME,
    isMine: true,
    ownerName: null,
  };
}

/** One page its reader may open: their own, or one shared with the company. */
export async function getPage(
  database: AppDatabase,
  context: TenantContext,
  id: string,
): Promise<PageView> {
  assertPerson(context);
  const wanted = pageId(id);
  return withTenantTx(database, context, async (tx) => {
    const [found] = await tx
      .select({ page: pages, ownerName: users.name })
      .from(pages)
      .innerJoin(memberships, eq(memberships.id, pages.ownerMembershipId))
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(and(eq(pages.id, wanted), eq(pages.kind, 'page')));
    if (!found) throw new AppError('NOT_FOUND');
    const isMine = found.page.ownerMembershipId === context.membershipId;
    const blocks = storedBlocks(found.page.blocks);
    return {
      id: found.page.id,
      kind: 'page',
      title: found.page.title,
      visibility: found.page.visibility,
      version: found.page.version,
      // What its person hid is nobody else's to know about.
      blocks: isMine ? blocks : blocks.filter((block) => !block.hidden),
      isMine,
      ownerName: found.ownerName,
    };
  });
}

export type PageLine = {
  id: string;
  title: string;
  visibility: 'private' | 'company';
  ownerName: string;
  updatedAt: Date;
};
const SHARED_SHOWN = 100;

/** The reader's own pages, and those others share with the company. The latest changed first. */
export async function listPages(
  database: AppDatabase,
  context: TenantContext,
): Promise<{ mine: PageLine[]; shared: PageLine[] }> {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const lines = (whose: ReturnType<typeof eq>, limit: number) =>
      tx
        .select({
          id: pages.id,
          title: pages.title,
          visibility: pages.visibility,
          ownerName: users.name,
          updatedAt: pages.updatedAt,
        })
        .from(pages)
        .innerJoin(memberships, eq(memberships.id, pages.ownerMembershipId))
        .innerJoin(users, eq(users.id, memberships.userId))
        .where(and(eq(pages.kind, 'page'), whose))
        .orderBy(desc(pages.updatedAt), desc(pages.id))
        .limit(limit);
    return {
      mine: await lines(mine(context), PAGE_LIMITS.pagesPerPerson),
      shared: await lines(ne(pages.ownerMembershipId, context.membershipId), SHARED_SHOWN),
    };
  });
}

/** A new private page with one empty note. The same form sent twice makes one page. */
export async function createPage(
  database: AppDatabase,
  context: TenantContext,
  raw: { title: string; requestKey: string },
): Promise<{ id: string }> {
  const input = parse(z.strictObject({ title: titleSchema, requestKey: idSchema }), raw);
  const id = idFromRequest('page', context.membershipId, input.requestKey, [input.title]);
  return writeTx(database, context, async (tx) => {
    if (await ownPage(tx, context, id)) return { id };
    const [kept] = await tx
      .select({ count: sql<number>`count(*)::int` })
      .from(pages)
      .where(and(mine(context), eq(pages.kind, 'page')));
    if ((kept?.count ?? 0) >= PAGE_LIMITS.pagesPerPerson) throw new AppError('TOO_MANY_PAGES');
    const note: PageBlock = { id: 'first-note', kind: 'note', text: '' };
    await tx.insert(pages).values({
      organizationId: context.organizationId,
      id,
      ownerMembershipId: context.membershipId,
      kind: 'page',
      title: input.title,
      blocks: [note],
    });
    return { id };
  });
}

/** Writes the blocks over the version that was read. A first change to Home stores it. */
async function storeBlocks(
  tx: Tx,
  context: TenantContext,
  row: typeof pages.$inferSelect | undefined,
  next: readonly PageBlock[],
) {
  const blocks = parse(pageBlocksSchema, next);
  if (!row) {
    await tx.insert(pages).values({
      organizationId: context.organizationId,
      ownerMembershipId: context.membershipId,
      kind: 'home',
      blocks,
    });
    return;
  }
  await updatePage(tx, row, { blocks });
}

async function updatePage(
  tx: Tx,
  row: typeof pages.$inferSelect,
  values: { title?: string; visibility?: 'private' | 'company'; blocks?: unknown },
) {
  const changed = await tx
    .update(pages)
    .set({ ...values, version: row.version + 1, updatedAt: sql`now()` })
    .where(and(eq(pages.id, row.id), eq(pages.version, row.version)));
  if (changed.rowCount !== 1) throw new AppError('VERSION_CONFLICT');
}

/** The page a change is for, and its blocks now. Home that was never changed holds the standard ones. */
async function forChange(tx: Tx, context: TenantContext, ref: PageRef) {
  const row = await ownPage(tx, context, ref);
  if (!row && ref !== 'home') throw new AppError('NOT_FOUND');
  return { row, blocks: row ? storedBlocks(row.blocks) : STANDARD_HOME };
}

/** Adds, removes, moves, hides or shows a block, or chooses its shortcuts, over the version the person saw. */
export async function changePage(
  database: AppDatabase,
  context: TenantContext,
  input: { page: PageRef; version: number; change: PageChange },
): Promise<void> {
  const version = parse(versionSchema, input.version);
  await writeTx(database, context, async (tx) => {
    const { row, blocks } = await forChange(tx, context, input.page);
    if ((row?.version ?? 0) !== version) throw new AppError('VERSION_CONFLICT');
    const next = changeBlocks(blocks, input.change);
    if (!next) throw new AppError('INVALID_INPUT');
    await storeBlocks(tx, context, row, next);
  });
}

/**
 * Saves a note over the text the person started from. The rest of the page may have moved meanwhile, which is no
 * reason to refuse what they wrote. The same save twice changes nothing.
 */
export async function saveNote(
  database: AppDatabase,
  context: TenantContext,
  input: { page: PageRef; blockId: string; was: string; text: string },
): Promise<void> {
  await changeNote(database, context, input, (now) => {
    const text = noteText(input.text);
    if (now === text) return now;
    if (now !== noteText(input.was)) throw new AppError('VERSION_CONFLICT');
    return text;
  });
}

/** Ticks or clears one to-do of a note, if that line still says what the person pressed. */
export async function tickNote(
  database: AppDatabase,
  context: TenantContext,
  input: { page: PageRef; blockId: string; line: number; said: string; done: boolean },
): Promise<void> {
  const line = parse(z.number().int().min(0).max(PAGE_LIMITS.noteLength), input.line);
  await changeNote(database, context, input, (now) => {
    const text = tickTodo(now, line, input.said, input.done);
    if (text === null) throw new AppError('VERSION_CONFLICT');
    return text;
  });
}

async function changeNote(
  database: AppDatabase,
  context: TenantContext,
  input: { page: PageRef; blockId: string },
  write: (now: string) => string,
) {
  await writeTx(database, context, async (tx) => {
    const { row, blocks } = await forChange(tx, context, input.page);
    const note = blocks.find((block) => block.id === input.blockId);
    if (note?.kind !== 'note') throw new AppError('NOT_FOUND');
    const text = write(note.text);
    if (text === note.text) return;
    await storeBlocks(
      tx,
      context,
      row,
      blocks.map((block) => (block === note ? { ...note, text } : block)),
    );
  });
}

/** Renames a page and says who may read it. Sharing, and stopping, are on the record; what it says is not. */
export async function savePageDetails(
  database: AppDatabase,
  context: TenantContext,
  raw: { id: string; version: number; title: string; visibility: string },
): Promise<void> {
  const input = parse(
    z.strictObject({
      id: idSchema,
      version: versionSchema,
      title: titleSchema,
      visibility: z.enum(['private', 'company']),
    }),
    raw,
  );
  await writeTx(database, context, async (tx) => {
    const row = await ownPage(tx, context, input.id);
    if (!row) throw new AppError('NOT_FOUND');
    if (row.version !== input.version) throw new AppError('VERSION_CONFLICT');
    if (row.title === input.title && row.visibility === input.visibility) return;
    await updatePage(tx, row, { title: input.title, visibility: input.visibility });
    if (row.visibility !== input.visibility)
      await auditAction(
        tx,
        context,
        input.visibility === 'company' ? 'page.shared' : 'page.unshared',
        `page:${row.id}`,
      );
  });
}

/** Removes a page for good. One that was shared leaves a record that it went, and a private one leaves none. */
export async function deletePage(
  database: AppDatabase,
  context: TenantContext,
  id: string,
): Promise<void> {
  await writeTx(database, context, async (tx) => {
    const row = await ownPage(tx, context, id);
    if (!row) throw new AppError('NOT_FOUND');
    await tx.delete(pages).where(and(eq(pages.id, row.id), mine(context)));
    if (row.visibility === 'company')
      await auditAction(tx, context, 'page.deleted', `page:${row.id}`);
  });
}

/** Back to the standard Home. What the person made of theirs is removed. Doing it twice is the same as once. */
export async function resetHome(database: AppDatabase, context: TenantContext): Promise<void> {
  await writeTx(database, context, async (tx) => {
    await tx.delete(pages).where(and(mine(context), eq(pages.kind, 'home')));
  });
}
