// How the alert worker reaches the outside (ADR-044 D5). Each outside host has its own one-target egress
// gateway, as Google and Microsoft calls do (ADR-038): the TCP connection goes to that gateway, and TLS
// runs end to end with the real host's name, so the certificate is checked against it and the gateway
// sees only ciphertext. A host with no route is never called. It sends one request and follows no redirect.
import { lookup as dnsLookup } from 'node:dns';
import { request } from 'node:https';

export type AlertRoutes = ReadonlyMap<string, { host: string; port: number }>;

const ROUTE = /^([a-z0-9.-]{1,253})=([A-Za-z0-9.-]{1,253}):(\d{1,5})$/;
const MAX_RESPONSE_BYTES = 64 * 1024;

/** `api.telegram.org=egress-telegram:2525,fcm.googleapis.com=egress-push-fcm:2525`. */
export function parseAlertRoutes(value: string): AlertRoutes {
  const routes = new Map<string, { host: string; port: number }>();
  for (const entry of value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)) {
    const match = ROUTE.exec(entry);
    const port = Number(match?.[3]);
    if (!match?.[1] || !match[2] || !Number.isInteger(port) || port < 1 || port > 65_535)
      throw new Error('ALERT_ROUTE_INVALID');
    routes.set(match[1], { host: match[2], port });
  }
  if (routes.size === 0) throw new Error('ALERT_ROUTE_INVALID');
  return routes;
}

export class RouteMissing extends Error {
  override name = 'RouteMissing';
}

/** A `fetch` that goes only through the configured gateways, and reads no answer larger than it is told. */
export function routedFetch(
  routes: AlertRoutes,
  timeoutMs = 10_000,
  maxBytes = MAX_RESPONSE_BYTES,
): typeof fetch {
  return (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
    const route = routes.get(url.hostname);
    if (url.protocol !== 'https:' || (url.port && url.port !== '443') || !route)
      throw new RouteMissing('ALERT_ROUTE_MISSING');
    const headers = Object.fromEntries(new Headers(init?.headers).entries());
    const body = init?.body;
    const payload =
      body === undefined || body === null
        ? undefined
        : typeof body === 'string' || Buffer.isBuffer(body)
          ? body
          : body instanceof Uint8Array
            ? Buffer.from(body)
            : undefined;
    if (body && payload === undefined) throw new Error('ALERT_BODY_UNSUPPORTED');
    return new Promise<Response>((resolve, reject) => {
      const req = request(
        {
          method: init?.method ?? 'GET',
          host: url.hostname,
          port: route.port,
          path: `${url.pathname}${url.search}`,
          servername: url.hostname,
          headers: { ...headers, host: url.hostname },
          // The gateway's address, whatever name the URL had.
          lookup: (_hostname, options, callback) => dnsLookup(route.host, options, callback),
          rejectUnauthorized: true,
          minVersion: 'TLSv1.2',
          timeout: timeoutMs,
          agent: false,
        },
        (res) => {
          const chunks: Buffer[] = [];
          let size = 0;
          res.on('data', (chunk: Buffer) => {
            size += chunk.length;
            if (size > maxBytes) {
              req.destroy(new Error('ALERT_RESPONSE_TOO_LARGE'));
              return;
            }
            chunks.push(chunk);
          });
          res.on('end', () =>
            resolve(new Response(Buffer.concat(chunks), { status: res.statusCode ?? 502 })),
          );
          res.on('error', reject);
        },
      );
      req.on('timeout', () => req.destroy(new Error('ALERT_TIMEOUT')));
      req.on('error', reject);
      if (payload !== undefined) req.write(payload);
      req.end();
    });
  }) as typeof fetch;
}
