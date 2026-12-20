import { describe, expect, it } from 'vitest';
import { audienceClass, mayApproveOwn, titleOfRequest } from './personal-assistant';

const ME = 'a0000000-0000-4000-8000-000000000001';
const ASSISTANT = 'b0000000-0000-4000-8000-000000000001';
const everyday = {
  selfApproveEmail: true,
  personalDefinitionId: ASSISTANT,
  runDefinitionId: ASSISTANT,
  topLevel: true,
  initiatorMembershipId: ME,
  approverMembershipId: ME,
  toolName: 'email.send',
  dataClass: 'internal',
};

describe('approving what your own assistant wrote', () => {
  it('is allowed for everyday email, when an owner turned it on', () => {
    expect(mayApproveOwn(everyday)).toBe(true);
    expect(mayApproveOwn({ ...everyday, dataClass: 'public' })).toBe(true);
  });

  it.each([
    ['the company has not turned it on', { selfApproveEmail: false }],
    ['no personal assistant is chosen', { personalDefinitionId: null, runDefinitionId: null }],
    ['another assistant wrote it', { runDefinitionId: ME }],
    ['no run wrote it', { runDefinitionId: null }],
    ['another assistant started the run', { topLevel: false }],
    ['someone else asked for it', { initiatorMembershipId: ASSISTANT }],
    ['nobody asked for it', { initiatorMembershipId: null }],
    ['it is confidential', { dataClass: 'confidential' }],
    ['it is restricted', { dataClass: 'restricted' }],
    ['its class is unknown', { dataClass: 'secret' }],
    ['it changes a calendar', { toolName: 'calendar.create_event' }],
    ['it drafts an invoice', { toolName: 'accounting.invoice_draft.create' }],
    ['it calls a connected server', { toolName: 'mcp.change.x' }],
    ['it is a review of work', { toolName: 'work.review' }],
  ])('is refused when %s', (_why, change) => {
    expect(mayApproveOwn({ ...everyday, ...change })).toBe(false);
  });
});

describe('a request', () => {
  it('names its work by its first line, cut at a word', () => {
    expect(titleOfRequest('\n  Reply to the  Samarkand order \nand be polite')).toBe(
      'Reply to the Samarkand order',
    );
    const long = titleOfRequest(`${'word '.repeat(40)}end`);
    expect(long.length).toBeLessThanOrEqual(80);
    expect(long.endsWith('word…')).toBe(true);
    expect(titleOfRequest('x'.repeat(300)).length).toBeLessThanOrEqual(80);
  });

  it('is confidential when it is for the person, owners and admins only', () => {
    expect(audienceClass('private')).toBe('confidential');
    expect(audienceClass('company')).toBe('internal');
  });
});
