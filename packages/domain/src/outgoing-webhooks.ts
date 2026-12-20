// Outgoing webhooks and API keys (ADR-057). Pure: which addresses may be called, what a delivery says,
// how it is signed, when it is tried again, and what an API key looks like. No network here.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { BlockList, isIP } from 'node:net';

export const WEBHOOK_EVENT_TYPES = [
  'work.created',
  'work.transitioned',
  'work.owner_changed',
  'approval.resolved',
  'approval.requested',
  'work.assigned',
  'work.comment_added',
  'work.artifact_added',
] as const;
export type WebhookEventType = (typeof WEBHOOK_EVENT_TYPES)[number];

/** Binds a sealed signing secret to this use. Changing it makes every stored one unreadable. */
export const WEBHOOK_SIGNING_PURPOSE = 'outgoing_webhook_signing';

export const MAX_SUBSCRIPTIONS = 10;
export const MAX_DELIVERY_ATTEMPTS = 5;
export const MAX_API_KEYS = 10;
/** Every key reads. Writing is chosen when the key is made, and never added to one later (ADR-076). */
export const API_KEY_SCOPES = ['work.read', 'work.write'] as const;
export type ApiKeyScope = (typeof API_KEY_SCOPES)[number];

const refused = new BlockList();
for (const [range, bits] of [
  ['0.0.0.0', 8], // this host
  ['10.0.0.0', 8], // private
  ['100.64.0.0', 10], // carrier
  ['127.0.0.0', 8], // loopback
  ['169.254.0.0', 16], // link-local, and cloud metadata
  ['172.16.0.0', 12], // private
  ['192.0.0.0', 24], // protocol assignments
  ['192.0.2.0', 24], // documentation
  ['192.88.99.0', 24], // 6to4 relays
  ['192.168.0.0', 16], // private
  ['198.18.0.0', 15], // benchmarks
  ['198.51.100.0', 24], // documentation
  ['203.0.113.0', 24], // documentation
  ['224.0.0.0', 3], // multicast, reserved and broadcast
] as const)
  refused.addSubnet(range, bits, 'ipv4');
// Inside the public range, but carrying an IPv4 address of their own (Teredo, 6to4) or routed nowhere.
for (const [range, bits] of [
  ['2001::', 23],
  ['2001:db8::', 32],
  ['2002::', 16],
  ['3fff::', 20],
] as const)
  refused.addSubnet(range, bits, 'ipv6');
const publicIpv6 = new BlockList();
publicIpv6.addSubnet('2000::', 3, 'ipv6');

/**
 * Whether a webhook may never reach this address. For IPv4, the special ranges above. For IPv6, everything
 * outside the one public range, so loopback, private, link-local and multicast, and every form that carries an
 * IPv4 address inside it (mapped, compatible and NAT64), are refused without naming each. Not an address: refused.
 */
export function isPrivateAddress(address: string): boolean {
  const kind = isIP(address);
  if (kind === 4) return refused.check(address, 'ipv4');
  if (kind === 6 && !address.includes('%'))
    return !publicIpv6.check(address, 'ipv6') || refused.check(address, 'ipv6');
  return true;
}

/**
 * Whether an address may be saved: https, port 443, a public host name, no user info, and no IP literal.
 * The sender checks every resolved address again, and connects only to one it checked.
 */
export function isAllowedWebhookUrl(raw: string): boolean {
  if (raw.length > 500) return false;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' || url.username || url.password) return false;
  if (url.port && url.port !== '443') return false;
  const host = url.hostname.toLowerCase();
  if (isIP(host.replace(/^\[|\]$/g, '')) !== 0) return false;
  if (!/^[a-z0-9.-]+\.[a-z]{2,63}$/.test(host)) return false;
  return !/(^|\.)(localhost|local|internal|intranet|lan|home|corp)$/.test(host);
}

/** The body sent: which event, about what, when. IDs only, never a title or any content. */
export function deliveryBody(event: {
  id: string;
  type: WebhookEventType;
  organizationId: string;
  aggregateId: string;
  occurredAt: Date;
  data?: Record<string, string>;
}): string {
  return JSON.stringify({
    id: event.id,
    type: event.type,
    organization_id: event.organizationId,
    subject_id: event.aggregateId,
    occurred_at: event.occurredAt.toISOString(),
    data: event.data ?? {},
  });
}

/** `t=<unix seconds>,v1=<hex HMAC-SHA256 of "t.body">`, the shape receivers already know from others. */
export function signDelivery(secret: string | Buffer, body: string, at: Date): string {
  const t = Math.floor(at.getTime() / 1000);
  const v1 = createHmac('sha256', secret).update(`${t}.${body}`).digest('hex');
  return `t=${t},v1=${v1}`;
}

/** For receivers and tests: checks a signature within five minutes. */
export function verifyDelivery(secret: string, body: string, header: string, now: Date): boolean {
  const match = /^t=(\d{1,12}),v1=([0-9a-f]{64})$/.exec(header);
  if (!match) return false;
  const t = Number(match[1]);
  if (Math.abs(now.getTime() / 1000 - t) > 300) return false;
  const expected = createHmac('sha256', secret).update(`${t}.${body}`).digest();
  return timingSafeEqual(expected, Buffer.from(match[2]!, 'hex'));
}

/** One, four, nine, sixteen minutes. Then it is given up and the subscription says so. */
export function nextAttemptAt(now: Date, attempts: number): Date | null {
  if (attempts >= MAX_DELIVERY_ATTEMPTS) return null;
  return new Date(now.getTime() + attempts * attempts * 60_000);
}

/** `ens_` + key ID + `_` + 43-character secret. The ID finds it; only the secret's SHA-256 is kept. */
export function parseApiKey(raw: string | null | undefined): { id: string; secret: string } | null {
  const match = /^ens_([0-9a-f]{32})_([A-Za-z0-9_-]{43})$/.exec(raw?.trim() ?? '');
  return match ? { id: match[1]!, secret: match[2]! } : null;
}
