import { once } from 'node:events';
import type { ClientRequest, IncomingMessage } from 'node:http';
import { createServer, request as httpsRequest, type RequestOptions } from 'node:https';
import type { AddressInfo, LookupFunction } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateTestCertificate } from '../../../tests/helpers/smtp-sink';
import { createWebhookSender, pinnedLookup } from './webhook-sender';

const PUBLIC = '93.184.216.34';
const request = {
  url: 'https://hooks.example.com/in?a=1',
  body: '{}',
  signature: 't=1,v1=' + 'a'.repeat(64),
  deliveryId: 'd1',
};
type Request = typeof httpsRequest;

/** Answers one status without a network, keeping what it was asked to do. */
function answering(status: number) {
  const asked: RequestOptions[] = [];
  const fake = vi.fn((options: RequestOptions, done: (response: IncomingMessage) => void) => {
    asked.push(options);
    const sent = { on: () => sent, end: () => done({ statusCode: status, destroy() {} } as never) };
    return sent as unknown as ClientRequest;
  });
  return { asked, fake, request: fake as unknown as Request };
}
const ask = (lookup: LookupFunction, all: boolean) =>
  new Promise<unknown>((resolve) =>
    lookup('anything.example', { all } as never, (_error, address, family) =>
      resolve(all ? address : [address, family]),
    ),
  );

describe('the outgoing webhook sender', () => {
  it('refuses a name with any private address, without connecting', async () => {
    const { fake, request: connect } = answering(204);
    for (const addresses of [['10.0.0.5'], [PUBLIC, '127.0.0.1'], ['64:ff9b::7f00:1'], []]) {
      const send = createWebhookSender(connect, async () =>
        addresses.map((address) => ({ address })),
      );
      await expect(send(request)).resolves.toEqual({ status: 'failed', code: 'ADDRESS_REFUSED' });
    }
    expect(fake).not.toHaveBeenCalled();
  });

  it('looks the name up once, and connects to the address it checked', async () => {
    // A name server that answers with an internal address the second time it is asked.
    const resolve = vi
      .fn()
      .mockResolvedValueOnce([{ address: PUBLIC }])
      .mockResolvedValue([{ address: '127.0.0.1' }]);
    const { asked, request: connect } = answering(204);
    await expect(createWebhookSender(connect, resolve)(request)).resolves.toEqual({
      status: 'sent',
      httpStatus: 204,
    });
    expect(resolve).toHaveBeenCalledTimes(1);
    const options = asked[0]!;
    expect(await ask(options.lookup!, true)).toEqual([{ address: PUBLIC, family: 4 }]);
    expect(await ask(options.lookup!, false)).toEqual([PUBLIC, 4]);
    expect(options).toMatchObject({
      hostname: 'hooks.example.com',
      servername: 'hooks.example.com',
      port: 443,
      path: '/in?a=1',
      agent: false,
    });
    expect((options.headers as Record<string, string>)['x-ensemus-signature']).toBe(
      request.signature,
    );
  });

  it('answers both families from the checked list', async () => {
    expect(await ask(pinnedLookup(['2606:4700::1', PUBLIC]), true)).toEqual([
      { address: '2606:4700::1', family: 6 },
      { address: PUBLIC, family: 4 },
    ]);
  });

  it('tries a busy receiver again, and gives up on a refusal or a redirect', async () => {
    const outcome = (status: number) =>
      createWebhookSender(answering(status).request, async () => [{ address: PUBLIC }])(request);
    await expect(outcome(503)).resolves.toMatchObject({ status: 'retry' });
    await expect(outcome(429)).resolves.toMatchObject({ status: 'retry' });
    await expect(outcome(404)).resolves.toMatchObject({
      status: 'failed',
      code: 'RECEIVER_REFUSED',
    });
    await expect(outcome(302)).resolves.toMatchObject({
      status: 'failed',
      code: 'RECEIVER_REFUSED',
      httpStatus: 302,
    });
  });
});

describe('the sender over a real TLS connection', () => {
  const servers: Array<{ close: () => void }> = [];
  afterEach(() => servers.splice(0).forEach((server) => server.close()));

  /** A receiver on this machine. Only the port, the trusted certificate and the last hop are the test's. */
  async function receiver(certificateFor: string, location?: string) {
    const { key, cert } = generateTestCertificate(certificateFor);
    const got: Array<{ body: string; host: string | undefined; path: string | undefined }> = [];
    const server = createServer({ key, cert }, (incoming, response) => {
      let body = '';
      incoming.on('data', (part: Buffer) => (body += part.toString()));
      incoming.on('end', () => {
        got.push({ body, host: incoming.headers.host, path: incoming.url });
        response.writeHead(location ? 302 : 200, location ? { location } : {});
        response.end('x'.repeat(100_000));
      });
    });
    servers.push(server);
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const { port } = server.address() as AddressInfo;
    const connect = ((options: RequestOptions, done: (response: IncomingMessage) => void) =>
      httpsRequest(
        { ...options, port, ca: cert, lookup: pinnedLookup(['127.0.0.1']) },
        done,
      )) as Request;
    return { got, send: createWebhookSender(connect, async () => [{ address: PUBLIC }]) };
  }

  it('posts the body, checked against the real host name', async () => {
    const { got, send } = await receiver('hooks.example.com');
    await expect(send({ ...request, body: '{"é":1}' })).resolves.toEqual({
      status: 'sent',
      httpStatus: 200,
    });
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ body: '{"é":1}', path: '/in?a=1' });
    expect(got[0]!.host).toContain('hooks.example.com');
  });

  it('sends nothing to a receiver whose certificate is for another name', async () => {
    const { got, send } = await receiver('other.example.com');
    await expect(send(request)).resolves.toEqual({ status: 'retry', code: 'NETWORK_FAILED' });
    expect(got).toEqual([]);
  });

  it('never follows a redirect', async () => {
    const { got, send } = await receiver('hooks.example.com', 'https://127.0.0.1/inside');
    await expect(send(request)).resolves.toMatchObject({ status: 'failed', httpStatus: 302 });
    expect(got).toHaveLength(1);
  });
});
