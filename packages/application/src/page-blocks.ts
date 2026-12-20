// What a page's blocks may be, checked on the way in and again on the way out (ADR-077). It reads no database.
import { isStorableText } from '@ensemus/domain/custom-object';
import {
  bytesOfBlocks,
  isSingle,
  noteText,
  PAGE_LIMITS,
  SINGLE_KINDS,
  type PageBlock,
} from '@ensemus/domain/pages';
import { z } from 'zod';
import { idSchema } from './ids';

const common = { id: z.string().regex(/^[a-z0-9-]{1,36}$/), hidden: z.literal(true).optional() };

/** A place in this organization, as the menu spells it. Never an address, so it can lead nowhere else. */
export const placeSchema = z
  .string()
  .max(100)
  .regex(/^[a-z][a-z-]*(?:\/[a-z][a-z-]*)*$/);

export const pageBlockSchema = z
  .discriminatedUnion('kind', [
    z.strictObject({ ...common, kind: z.enum(SINGLE_KINDS) }),
    z.strictObject({
      ...common,
      kind: z.literal('note'),
      text: z
        .string()
        .transform(noteText)
        .pipe(z.string().max(PAGE_LIMITS.noteLength))
        .refine(isStorableText),
    }),
    z.strictObject({
      ...common,
      kind: z.literal('shortcuts'),
      places: z
        .array(placeSchema)
        .max(PAGE_LIMITS.places)
        .refine((places) => new Set(places).size === places.length),
    }),
    z.strictObject({ ...common, kind: z.literal('records'), typeId: idSchema }),
  ])
  .refine((block) => !isSingle(block.kind) || block.id === block.kind);

export const pageBlocksSchema = z
  .array(pageBlockSchema)
  .max(PAGE_LIMITS.blocks)
  .refine((blocks) => new Set(blocks.map((block) => block.id)).size === blocks.length)
  .refine((blocks) => bytesOfBlocks(blocks) <= PAGE_LIMITS.bytes);

/** Blocks as they were stored. One this version does not know is left out, and the rest of the page is shown. */
export function storedBlocks(value: unknown): PageBlock[] {
  return (Array.isArray(value) ? value : []).flatMap((each) => {
    const block = pageBlockSchema.safeParse(each);
    return block.success ? [block.data] : [];
  });
}
