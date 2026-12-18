import { describe, expect, it, vi } from 'vitest';
import { createWebhookSender } from './webhook-sender';

const request = {
  url: 'https://hooks.example.com/in',
  body: '{}',
  signature: 't=1,v1=' + 'a'.repeat(64),
  deliveryId: 'd1',
};

describe('the outgoing webhook sender', () => {
  it('refuses a name that resolves to a private address, without connecting', async () => {
    const fetchImpl = vi.fn();
    const send = createWebhookSender(fetchImpl as never, async () => [{ address: '10.0.0.5' }]);
    await expect(send(request)).resolves.toEqual({ status: 'failed', code: 'ADDRESS_REFUSED' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('sends, signed, and never follows a redirect', async () => {
    const fetchImpl = vi.fn(async () => new Response(null, { status: 204 }));
    const send = createWebhookSender(fetchImpl as never, async () => [
      { address: '93.184.216.34' },
    ]);
    await expect(send(request)).resolves.toEqual({ status: 'sent', httpStatus: 204 });
    const init = (fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect(init.redirect).toBe('error');
    expect((init.headers as Record<string, string>)['x-ensemus-signature']).toBe(request.signature);
  });

  it('tries a busy receiver again, and gives up on a refusal', async () => {
    const busy = createWebhookSender(
      (async () => new Response(null, { status: 503 })) as never,
      async () => [{ address: '93.184.216.34' }],
    );
    await expect(busy(request)).resolves.toMatchObject({ status: 'retry' });
    const no = createWebhookSender(
      (async () => new Response(null, { status: 404 })) as never,
      async () => [{ address: '93.184.216.34' }],
    );
    await expect(no(request)).resolves.toMatchObject({
      status: 'failed',
      code: 'RECEIVER_REFUSED',
    });
  });
});
