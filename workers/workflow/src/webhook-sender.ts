// The outgoing webhook sender (ADR-057 D4), on for a deployment only when its operator sets
// ENSEMUS_OUTGOING_WEBHOOKS=on. Before each send it resolves the host and refuses any private, loopback,
// link-local or otherwise internal address. The connection then goes only to the addresses it checked: the
// name is never looked up again, so a name server that changes its answer gains nothing (ADR-071 D5). TLS is
// still checked against the real host name. It never follows a redirect, and it gives up after ten seconds.
// It reports codes only: never a URL, a body or anything the far end said.
import { lookup } from 'node:dns/promises';
import { request as httpsRequest, type RequestOptions } from 'node:https';
import { isIP, type LookupFunction } from 'node:net';
import { isAllowedWebhookUrl, isPrivateAddress } from '@ensemus/domain/outgoing-webhooks';
import type { WebhookSender } from '@ensemus/application/outgoing-webhook-pass';

type Resolve = (host: string) => Promise<Array<{ address: string }>>;
const DEADLINE_MS = 10_000;

/** Answers any lookup with the addresses already checked, whatever name is asked for. */
export function pinnedLookup(addresses: readonly string[]): LookupFunction {
  const answers = addresses.map((address) => ({ address, family: isIP(address) }));
  return (_host, options, callback) => {
    if (options.all) callback(null, answers);
    else callback(null, answers[0]!.address, answers[0]!.family);
  };
}

/** Posts the body and answers the status alone. What the far end says is thrown away unread. */
const post = (request: typeof httpsRequest, options: RequestOptions, body: string) =>
  new Promise<number>((resolve, reject) => {
    const sent = request(options, (response) => {
      const status = response.statusCode ?? 0;
      response.destroy();
      resolve(status);
    });
    sent.on('error', reject);
    sent.end(body);
  });

export function createWebhookSender(
  request: typeof httpsRequest = httpsRequest,
  resolve: Resolve = (host) => lookup(host, { all: true, verbatim: true }),
): WebhookSender {
  return async ({ url, body, signature, deliveryId }) => {
    if (!isAllowedWebhookUrl(url)) return { status: 'failed', code: 'ADDRESS_REFUSED' };
    const { hostname, pathname, search } = new URL(url);
    let addresses: Array<{ address: string }>;
    try {
      addresses = await resolve(hostname);
    } catch {
      return { status: 'retry', code: 'NAME_NOT_FOUND' };
    }
    if (addresses.length === 0 || addresses.some((a) => isPrivateAddress(a.address)))
      return { status: 'failed', code: 'ADDRESS_REFUSED' };
    try {
      const status = await post(
        request,
        {
          method: 'POST',
          hostname,
          port: 443,
          path: `${pathname}${search}`,
          servername: hostname,
          lookup: pinnedLookup(addresses.map((a) => a.address)),
          // A connection of its own each time, so none is reused that another check allowed.
          agent: false,
          signal: AbortSignal.timeout(DEADLINE_MS),
          headers: {
            'content-type': 'application/json',
            'content-length': Buffer.byteLength(body),
            'user-agent': 'Ensemus-Webhooks/1',
            'x-ensemus-signature': signature,
            'x-ensemus-delivery': deliveryId,
          },
        },
        body,
      );
      if (status >= 200 && status < 300) return { status: 'sent', httpStatus: status };
      if (status === 429 || status >= 500)
        return { status: 'retry', code: 'RECEIVER_UNAVAILABLE', httpStatus: status };
      return { status: 'failed', code: 'RECEIVER_REFUSED', httpStatus: status };
    } catch {
      return { status: 'retry', code: 'NETWORK_FAILED' };
    }
  };
}

export const outgoingWebhooksOn = () => process.env.ENSEMUS_OUTGOING_WEBHOOKS === 'on';
