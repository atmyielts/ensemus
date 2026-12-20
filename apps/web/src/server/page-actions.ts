'use server';

// A person's own Home and pages (ADR-077). Each action resolves the person again from the session, and the
// service and the database both hold that a page is changed by its own person only.
import { randomUUID } from 'node:crypto';
import { AppError, canonicalId } from '@ensemus/application';
import {
  changePage,
  createPage,
  deletePage,
  getMyHome,
  getPage,
  resetHome,
  saveNote,
  savePageDetails,
  tickNote,
} from '@ensemus/application/pages';
import { isSingle, noteText, type PageBlock, type PageChange } from '@ensemus/domain/pages';
import { errorCode } from '@ensemus/telemetry';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { NoteFormState } from '@/lib/form-state';
import { inWords } from './language';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

function refused(error: unknown) {
  getRuntime().log.info('page.change_refused', { errorCode: errorCode(error) });
  return error instanceof AppError ? error.code : 'INVALID_INPUT';
}

async function pageOf(form: FormData) {
  const organizationId = idOf(form, 'organizationId');
  const { context, database } = await requireTenant(organizationId);
  const page = idOf(form, 'page');
  const base = `/o/${organizationId}`;
  const path = page === 'home' ? base : `${base}/pages/${encodeURIComponent(page)}`;
  return { context, database, base, page, path };
}

const anchor = (block: string) => (/^[a-z0-9-]{1,36}$/.test(block) ? `#block-${block}` : '');

function newBlock(kind: string): PageBlock {
  if (isSingle(kind)) return { id: kind, kind };
  const id = randomUUID();
  if (kind === 'note') return { id, kind, text: '' };
  if (kind === 'shortcuts') return { id, kind, places: [] };
  const [records, typeId] = kind.split(':');
  if (records === 'records' && typeId) return { id, kind: 'records', typeId: canonicalId(typeId) };
  throw new AppError('INVALID_INPUT');
}

export async function addBlockAction(form: FormData) {
  const { context, database, page, path } = await pageOf(form);
  let target: string;
  try {
    const block = newBlock(text(form, 'kind'));
    await changePage(database, context, {
      page,
      version: Number(text(form, 'version')),
      change: { do: 'add', block },
    });
    target = `${path}?customize=1&saved=1${anchor(block.id)}`;
  } catch (error) {
    target = `${path}?customize=1&error=${refused(error)}`;
  }
  redirect(target);
}

const SIMPLE = ['remove', 'up', 'down', 'hide', 'show'] as const;

function changeOf(form: FormData): PageChange {
  const id = text(form, 'block');
  const wanted = text(form, 'do');
  if (wanted === 'places')
    return {
      do: 'places',
      id,
      places: form.getAll('place').filter((place) => typeof place === 'string'),
    };
  const simple = SIMPLE.find((each) => each === wanted);
  if (!simple) throw new AppError('INVALID_INPUT');
  return { do: simple, id };
}

export async function changeBlockAction(form: FormData) {
  const { context, database, page, path } = await pageOf(form);
  let target = `${path}?customize=1&saved=1${anchor(text(form, 'block'))}`;
  try {
    await changePage(database, context, {
      page,
      version: Number(text(form, 'version')),
      change: changeOf(form),
    });
  } catch (error) {
    target = `${path}?customize=1&error=${refused(error)}`;
  }
  redirect(target);
}

export async function resetHomeAction(form: FormData) {
  const { context, database, base } = await pageOf(form);
  let target = base;
  try {
    // The browser asks for the box to be ticked, and so does this.
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await resetHome(database, context);
  } catch (error) {
    target = `${base}?customize=1&error=${refused(error)}`;
  }
  redirect(target);
}

export async function saveNoteAction(
  _previous: NoteFormState,
  form: FormData,
): Promise<NoteFormState> {
  const { context, database, page, path } = await pageOf(form);
  const blockId = text(form, 'block');
  const typed = text(form, 'text');
  const was = text(form, 'was');
  try {
    await saveNote(database, context, { page, blockId, was, text: typed });
  } catch (error) {
    const state: NoteFormState = { code: refused(error), text: typed, was: noteText(was) };
    if (state.code === 'VERSION_CONFLICT') {
      const now = await (page === 'home'
        ? getMyHome(database, context)
        : getPage(database, context, page));
      const note = now.blocks.find((block) => block.id === blockId);
      if (note?.kind === 'note') state.latest = note.text;
    }
    return inWords(state);
  }
  redirect(`${path}?saved=1${anchor(blockId)}`);
}

export async function tickNoteAction(form: FormData) {
  const { context, database, page, path } = await pageOf(form);
  try {
    await tickNote(database, context, {
      page,
      blockId: text(form, 'block'),
      line: Number(text(form, 'line')),
      said: text(form, 'said'),
      done: text(form, 'done') === 'yes',
    });
  } catch (error) {
    redirect(`${path}?error=${refused(error)}`);
  }
  // The page stays where it is, with the keyboard still on the box that was pressed.
  revalidatePath(path);
}

export async function createPageAction(form: FormData) {
  const { context, database, base } = await pageOf(form);
  let target: string;
  try {
    const { id } = await createPage(database, context, {
      title: text(form, 'title'),
      requestKey: text(form, 'requestKey'),
    });
    target = `${base}/pages/${id}`;
  } catch (error) {
    target = `${base}/pages?error=${refused(error)}`;
  }
  redirect(target);
}

export async function savePageDetailsAction(form: FormData) {
  const { context, database, page, path } = await pageOf(form);
  let target = `${path}?customize=1&saved=1`;
  try {
    await savePageDetails(database, context, {
      id: page,
      version: Number(text(form, 'version')),
      title: text(form, 'title'),
      visibility: text(form, 'visibility'),
    });
  } catch (error) {
    target = `${path}?customize=1&error=${refused(error)}`;
  }
  redirect(target);
}

export async function deletePageAction(form: FormData) {
  const { context, database, base, page, path } = await pageOf(form);
  let target = `${base}/pages`;
  try {
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await deletePage(database, context, page);
  } catch (error) {
    target = `${path}?customize=1&error=${refused(error)}`;
  }
  redirect(target);
}
