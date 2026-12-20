import { describe, expect, it } from 'vitest';
import {
  deliveryBody,
  isAllowedWebhookUrl,
  isPrivateAddress,
  nextAttemptAt,
  parseApiKey,
  signDelivery,
  verifyDelivery,
} from './outgoing-webhooks';

describe('where a webhook may go', () => {
  it('takes only public https names on 443', () => {
    expect(isAllowedWebhookUrl('https://hooks.example.com/ensemus')).toBe(true);
    for (const bad of [
      'http://hooks.example.com/x',
      'https://hooks.example.com:8443/x',
      'https://127.0.0.1/x',
      'https://[::1]/x',
      'https://localhost/x',
      'https://db.internal/x',
      'https://user:pw@hooks.example.com/x',
      'not a url',
    ])
      expect(isAllowedWebhookUrl(bad), bad).toBe(false);
  });

  it('knows private addresses, so a name that resolves to one is refused', () => {
    for (const a of [
      '10.0.0.1',
      '172.20.1.1',
      '192.168.1.1',
      '169.254.169.254',
      '127.0.0.1',
      '::1',
      'fd00::1',
      '::ffff:10.0.0.1',
      // An IPv4 address carried inside an IPv6 one, however it is written.
      '::ffff:7f00:1',
      '::7f00:1',
      '64:ff9b::7f00:1',
      '64:ff9b:1::a00:1',
      '2002:7f00:1::',
      '2001:0:7f00:1::',
      '::',
      'fe80::1',
      'fe80::1%eth0',
      'ff02::1',
      '2001:db8::1',
      '100.64.0.1',
      '192.0.0.8',
      '192.0.2.1',
      '198.18.0.1',
      '203.0.113.9',
      '224.0.0.1',
      '255.255.255.255',
      '0.0.0.0',
      'hooks.example.com',
    ])
      expect(isPrivateAddress(a), a).toBe(true);
    for (const a of ['93.184.216.34', '172.32.0.1', '2606:4700::1', '2a00:1450::200e'])
      expect(isPrivateAddress(a), a).toBe(false);
  });
});

describe('a delivery', () => {
  it('carries IDs only, and its signature checks', () => {
    const body = deliveryBody({
      id: 'e1',
      type: 'work.created',
      organizationId: 'o1',
      aggregateId: 'w1',
      occurredAt: new Date('2026-12-18T10:00:00Z'),
    });
    expect(JSON.parse(body)).toEqual({
      id: 'e1',
      type: 'work.created',
      organization_id: 'o1',
      subject_id: 'w1',
      occurred_at: '2026-12-18T10:00:00.000Z',
      data: {},
    });
    const at = new Date('2026-12-18T10:00:00Z');
    const header = signDelivery('secret', body, at);
    expect(verifyDelivery('secret', body, header, at)).toBe(true);
    expect(verifyDelivery('other', body, header, at)).toBe(false);
    expect(verifyDelivery('secret', `${body} `, header, at)).toBe(false);
    expect(verifyDelivery('secret', body, header, new Date(at.getTime() + 600_000))).toBe(false);
  });

  it('is tried four more times, further apart, then given up', () => {
    const now = new Date(0);
    expect(nextAttemptAt(now, 1)?.getTime()).toBe(60_000);
    expect(nextAttemptAt(now, 4)?.getTime()).toBe(16 * 60_000);
    expect(nextAttemptAt(now, 5)).toBeNull();
  });
});

describe('an API key', () => {
  it('has one shape', () => {
    const key = `ens_${'a'.repeat(32)}_${'b'.repeat(43)}`;
    expect(parseApiKey(key)).toEqual({ id: 'a'.repeat(32), secret: 'b'.repeat(43) });
    expect(parseApiKey(`Bearer ${key}`)).toBeNull();
    expect(parseApiKey('ens_short_x')).toBeNull();
  });
});
