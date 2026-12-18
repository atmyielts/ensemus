// What a person may ask for when work repeats. The dates themselves come from `@ensemus/domain/recurrence`.
import {
  isCalendarDate,
  isRecurrenceZone,
  RECURRENCE_LIMITS,
  type Recurrence,
} from '@ensemus/domain/recurrence';
import { z } from 'zod';

const every = (most: number) => z.number().int().min(1).max(most);
const shared = {
  startsOn: z.string().refine(isCalendarDate),
  at: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  timeZone: z.string().refine(isRecurrenceZone),
};

export const recurrenceSchema: z.ZodType<Recurrence> = z.discriminatedUnion('frequency', [
  z.strictObject({
    ...shared,
    frequency: z.literal('daily'),
    every: every(RECURRENCE_LIMITS.daily),
  }),
  z.strictObject({
    ...shared,
    frequency: z.literal('weekly'),
    every: every(RECURRENCE_LIMITS.weekly),
    weekdays: z
      .array(z.number().int().min(1).max(7))
      .min(1)
      .max(7)
      .refine((days) => new Set(days).size === days.length)
      .transform((days) => [...days].sort((a, b) => a - b)),
  }),
  z.strictObject({
    ...shared,
    frequency: z.literal('monthly'),
    every: every(RECURRENCE_LIMITS.monthly),
    monthDay: z.number().int().min(1).max(31),
  }),
]);
