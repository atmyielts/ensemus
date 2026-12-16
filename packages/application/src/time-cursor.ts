// A place in a list ordered by time. The time is text exactly as PostgreSQL wrote it, because a JavaScript
// date would round microseconds away and skip rows, and the ID breaks a tie.
import { z } from 'zod';
import { AppError } from './errors';
import { idSchema } from './ids';

// A timestamp exactly as PostgreSQL wrote it, or the ISO form of an older cursor, and nothing else.
const CURSOR_TIME = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(\.\d{1,6})?(Z|[+-]\d{2}(:\d{2})?)$/;

export const encodeTimeCursor = (at: string, id: string) =>
  Buffer.from(JSON.stringify([at, id])).toString('base64url');

export function decodeTimeCursor(cursor: string): { at: string; id: string } {
  try {
    const parsed = z
      .tuple([z.string().regex(CURSOR_TIME), idSchema])
      .parse(JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')));
    return { at: parsed[0], id: parsed[1] };
  } catch {
    throw new AppError('INVALID_INPUT');
  }
}

/** A place in a list ordered by something else first. It names its order, so it cannot be used in another. */
export const encodeSortCursor = (sort: string, key: string | null, at: string, id: string) =>
  Buffer.from(JSON.stringify([sort, key, at, id])).toString('base64url');

export function decodeSortCursor(cursor: string, sort: string) {
  try {
    const parsed = z
      .tuple([
        z.literal(sort),
        z.union([z.string().regex(CURSOR_TIME), z.string().regex(/^\d{1,2}$/), z.null()]),
        z.string().regex(CURSOR_TIME),
        idSchema,
      ])
      .parse(JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')));
    return { key: parsed[1], at: parsed[2], id: parsed[3] };
  } catch {
    throw new AppError('INVALID_INPUT');
  }
}
