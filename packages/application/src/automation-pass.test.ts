import { describe, expect, it, vi } from 'vitest';
import type { AppDatabase, TenantContext } from '@ensemus/database';
import { AUTOMATION_JOBS, runAutomationPass } from './automation-pass';
import { decidableInChat } from './approvals';
import { AppError } from './errors';

const service = { actorType: 'service', organizationId: 'org' } as unknown as TenantContext;
const database = {} as AppDatabase;
const serving = async () => 'all' as const;
const open = async () => undefined;
const locked = async () => {
  throw new AppError('RESTORE_PENDING');
};

describe('the automation pass', () => {
  it('runs every job, counts what they did, and keeps going after one fails', async () => {
    const ran: string[] = [];
    const jobs = [
      { name: 'a', run: async () => (ran.push('a'), 2) },
      {
        name: 'b',
        run: async () => {
          ran.push('b');
          throw new Error('boom');
        },
      },
      { name: 'c', run: async () => (ran.push('c'), 1) },
    ];
    const result = await runAutomationPass(database, service, new Date(), open, jobs, serving);
    expect(ran).toEqual(['a', 'b', 'c']);
    expect(result.done).toBe(3);
    expect(result.failures.map((failure) => failure.job)).toEqual(['b']);
  });

  it('only erases for a company that is not in good standing (ADR-071 D3)', async () => {
    const ran: string[] = [];
    const jobs = [
      { name: 'acts', run: async () => ran.push('acts') },
      { name: 'erases', run: async () => ran.push('erases'), inAnyStanding: true as const },
    ];
    const pass = (allowed: 'erasing' | 'nothing') =>
      runAutomationPass(database, service, new Date(), open, jobs, async () => allowed);
    await pass('erasing');
    expect(ran).toEqual(['erases']);
    expect(await pass('nothing')).toEqual({ done: 0, failures: [] });
    expect(ran).toEqual(['erases']);
    expect(AUTOMATION_JOBS.filter((job) => job.inAnyStanding).map((job) => job.name)).toEqual([
      'memory_forgets',
    ]);
  });

  it('only erases for a company a restore left locked, and asks about no other (ADR-073 D1)', async () => {
    const ran: string[] = [];
    const jobs = [
      { name: 'acts', run: async () => ran.push('acts') },
      { name: 'erases', run: async () => ran.push('erases'), inAnyStanding: true as const },
    ];
    const asked = vi.fn(locked);
    const result = await runAutomationPass(database, service, new Date(), asked, jobs, serving);
    expect(ran).toEqual(['erases']);
    expect(result.failures).toEqual([]);
    expect(asked).toHaveBeenCalledWith(service);
    asked.mockClear();
    await runAutomationPass(database, service, new Date(), asked, jobs, async () => 'nothing');
    expect(asked).not.toHaveBeenCalled();
    expect(ran).toEqual(['erases']);
  });

  it('runs only as a service', async () => {
    const person = { actorType: 'user' } as unknown as TenantContext;
    await expect(runAutomationPass(database, person, new Date(), open, [])).rejects.toThrow();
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
