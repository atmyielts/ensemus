import { describe, expect, it } from 'vitest';
import { AppError } from './errors';
import { eachInTurn } from './work-bulk';

describe('one change to several pieces of work', () => {
  it('changes each in turn, and a refusal for one never stops or hides another', async () => {
    const seen: string[] = [];
    const result = await eachInTurn([{ id: 'a' }, { id: 'b' }, { id: 'c' }], async (item) => {
      seen.push(item.id);
      if (item.id === 'b') throw new AppError('VERSION_CONFLICT');
    });
    expect(seen).toEqual(['a', 'b', 'c']);
    expect(result).toEqual({
      changed: ['a', 'c'],
      refused: [{ id: 'b', code: 'VERSION_CONFLICT' }],
    });
  });

  it('stops at anything that is not a refusal', async () => {
    await expect(
      eachInTurn([{ id: 'a' }, { id: 'b' }], async (item) => {
        if (item.id === 'a') throw new Error('database gone');
      }),
    ).rejects.toThrow('database gone');
  });
});
