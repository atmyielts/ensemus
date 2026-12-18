// The outgoing webhook sender (ADR-057 D4), on for a deployment only when its operator sets
// ENSEMUS_OUTGOING_WEBHOOKS=on. Before each send it resolves the host and refuses any private, loopback,
// link-local or otherwise internal address, it never follows a redirect, and it gives up after ten
// seconds. It reports codes only: never a URL, a body or anything the far end said.
import { lookup } from 'node:dns/promises';
import { isAllowedWebhookUrl, isPrivateAddress } from '@ensemus/domain/outgoing-webhooks';
import type { WebhookSender } from '@ensemus/application/outgoing-webhook-pass';

type Resolve = (host: string) => Promise<Array<{ address: string }>>;

export function createWebhookSender(
  fetchImpl: typeof fetch = fetch,
  resolve: Resolve = (host) => lookup(host, { all: true, verbatim: true }),
): WebhookSender {
  return async ({ url, body, signature, deliveryId }) => {
    if (!isAllowedWebhookUrl(url)) return { status: 'failed', code: 'ADDRESS_REFUSED' };
    let addresses: Array<{ address: string }>;
    try {
      addresses = await resolve(new URL(url).hostname);
    } catch {
      return { status: 'retry', code: 'NAME_NOT_FOUND' };
    }
    if (addresses.length === 0 || addresses.some((a) => isPrivateAddress(a.address)))
      return { status: 'failed', code: 'ADDRESS_REFUSED' };
    try {
      const response = await fetchImpl(url, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(10_000),
        headers: {
          'content-type': 'application/json',
          'user-agent': 'Ensemus-Webhooks/1',
          'x-ensemus-signature': signature,
          'x-ensemus-delivery': deliveryId,
        },
        body,
      });
      await response.body?.cancel().catch(() => undefined);
      if (response.status >= 200 && response.status < 300)
        return { status: 'sent', httpStatus: response.status };
      if (response.status === 429 || response.status >= 500)
        return { status: 'retry', code: 'RECEIVER_UNAVAILABLE', httpStatus: response.status };
      return { status: 'failed', code: 'RECEIVER_REFUSED', httpStatus: response.status };
    } catch {
      return { status: 'retry', code: 'NETWORK_FAILED' };
    }
  };
}

export const outgoingWebhooksOn = () => process.env.ENSEMUS_OUTGOING_WEBHOOKS === 'on';
