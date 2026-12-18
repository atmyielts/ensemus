import { describe, expect, it } from 'vitest';
import type { AppDatabase, TenantContext } from '@ensemus/database';
import { runAutomationPass } from './automation-pass';
import { decidableInChat } from './approvals';

const service = { actorType: 'service', organizationId: 'org' } as unknown as TenantContext;
const database = {} as AppDatabase;

describe('the automation pass', () => {
  it('runs every job, counts what they did, and keeps going after one fails', async () => {
    const ran: string[] = [];
    const result = await runAutomationPass(database, service, new Date(), [
      { name: 'a', run: async () => (ran.push('a'), 2) },
      {
        name: 'b',
        run: async () => {
          ran.push('b');
          throw new Error('boom');
        },
      },
      { name: 'c', run: async () => (ran.push('c'), 1) },
    ]);
    expect(ran).toEqual(['a', 'b', 'c']);
    expect(result.done).toBe(3);
    expect(result.failures.map((failure) => failure.job)).toEqual(['b']);
  });

  it('runs only as a service', async () => {
    const person = { actorType: 'user' } as unknown as TenantContext;
    await expect(runAutomationPass(database, person, new Date(), [])).rejects.toThrow();
  });
});

describe('a step decidable in a chat (ADR-052 D4)', () => {
  it('is never confidential work, a review of content, or a tool nobody knows', () => {
    expect(decidableInChat({ toolName: 'work.review', classification: 'internal' })).toBe(false);
    expect(decidableInChat({ toolName: 'no.such.tool', classification: 'internal' })).toBe(false);
    expect(decidableInChat({ toolName: 'anything', classification: 'confidential' })).toBe(false);
    expect(decidableInChat({ toolName: 'anything', classification: 'restricted' })).toBe(false);
  });

  it('is a known step with no outside effect, on public or internal work', () => {
    expect(decidableInChat({ toolName: 'artifact.draft.create', classification: 'internal' })).toBe(
      true,
    );
    expect(decidableInChat({ toolName: 'email.send', classification: 'internal' })).toBe(false);
  });
});
