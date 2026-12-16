// What people read about a connected system's reviewed tools: in the studio, and before they approve one.
// Generated values only.
import { connectedToolId } from '@ensemus/domain/connected-tools';
import { describe, expect, it } from 'vitest';
import {
  connectedToolNames,
  toolGroups,
  toolName,
  toolWords,
} from '../../apps/web/src/components/studio/tool-words';
import { suiteActionView, type SuiteViewFacts } from '../../apps/web/src/lib/suite-action-view';

const REVIEW = '6f1c2c6e-8888-4888-8888-888888888888';
const reads = {
  id: connectedToolId('read', REVIEW),
  class: 'read_only' as const,
  requiresApproval: false,
  label: 'find_orders',
  serverName: 'Order desk',
};
const changes = {
  id: connectedToolId('change', REVIEW),
  class: 'external_write' as const,
  requiresApproval: true,
  label: 'cancel_order',
  serverName: 'Order desk',
};

describe('in the studio', () => {
  it('names a reviewed tool and its system, in a group of its own', () => {
    expect(toolWords(reads)[0]).toBe('Can read with “find_orders”');
    expect(toolWords(reads)[1]).toContain('Order desk');
    expect(toolWords(changes)[0]).toBe('Can propose “cancel_order”');
    const groups = toolGroups([
      { id: 'work.read', class: 'read_only', requiresApproval: false },
      reads,
      changes,
    ]);
    expect(groups.map((group) => [group.title, group.tools.length])).toEqual([
      [null, 1],
      ['In other connected systems', 2],
    ]);
  });

  it('never shows an ID in place of a name', () => {
    const names = connectedToolNames([reads]);
    expect(toolName(reads.id, names)).toBe('Can read with “find_orders” in Order desk');
    expect(toolName(changes.id, names)).toBe(
      'A tool of a connected system that is not approved now',
    );
    expect(toolName('email.send', names)).toBe('Can propose emails');
  });
});

describe('before a person approves one', () => {
  const facts: SuiteViewFacts = {
    connection: {
      connectorType: 'mcp_server',
      displayName: 'Order desk',
      ownerKind: 'organization',
      ownerName: null,
    },
    memberAddresses: new Set(),
  };
  const payload = (args: unknown) => ({
    tool_name: 'cancel_order',
    definition_sha256: 'a'.repeat(64),
    arguments: args,
  });

  it('shows the system, its own name for the action, and every value that would be sent', () => {
    const view = suiteActionView(
      changes.id,
      REVIEW,
      payload({ order: 'A-17', refund: true, note: 'One\nTwo', items: [{ sku: 'S1', count: 2 }] }),
      facts,
    );
    expect(view?.reach).toContain('Order desk');
    expect(view?.fields).toEqual([
      { kind: 'text', label: 'Connected system', text: 'Order desk' },
      { kind: 'text', label: 'Its name for this action', text: 'cancel_order' },
      { kind: 'text', label: 'order', text: 'A-17' },
      { kind: 'text', label: 'refund', text: 'Yes' },
      { kind: 'body', label: 'note', text: 'One\nTwo' },
      { kind: 'text', label: 'items, 1, sku', text: 'S1' },
      { kind: 'text', label: 'items, 1, count', text: '2' },
    ]);
  });

  it('says how much it left out, and that approving covers it', () => {
    const many = Object.fromEntries(Array.from({ length: 70 }, (_, n) => [`field ${n}`, n]));
    const view = suiteActionView(changes.id, REVIEW, payload(many), facts);
    expect(view?.fields.at(-1)).toMatchObject({
      kind: 'warning',
      text: expect.stringMatching(/^10 more values .*approving covers all of them/),
    });
  });

  it('has no view for a read, or for a payload that does not fit, so nobody is shown a guess', () => {
    expect(suiteActionView(reads.id, REVIEW, payload({}), facts)).toBeNull();
    expect(suiteActionView(changes.id, REVIEW, { arguments: {} }, facts)).toBeNull();
  });
});
