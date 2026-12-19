// Web Push for phone alerts (ADR-044): the message is encrypted to the browser (RFC 8291, aes128gcm from
// RFC 8188), and the sender proves who it is to the push service with a VAPID token (RFC 8292). The push
// service sees neither the words nor who they are for. Only Node's own crypto is used.
import {
  createCipheriv,
  createECDH,
  createPrivateKey,
  hkdfSync,
  randomBytes,
  sign,
  type KeyObject,
} from 'node:crypto';

const RECORD_SIZE = 4096;
const b64u = (bytes: Buffer) => bytes.toString('base64url');
const fromB64u = (text: string) => Buffer.from(text, 'base64url');

const hkdf = (salt: Buffer, ikm: Buffer, info: Buffer, length: number) =>
  Buffer.from(hkdfSync('sha256', ikm, salt, info, length));

export type PushSubscriptionKeys = { p256dh: string; auth: string };

/**
 * The request body for one message: a header naming the salt and the sender's one-time public key, then
 * one record. `salt` and `senderPrivateKey` are for tests only; a real message gets fresh random ones.
 */
export function encryptPushMessage(
  plaintext: Buffer,
  keys: PushSubscriptionKeys,
  fixed: { salt?: Buffer; senderPrivateKey?: Buffer } = {},
): Buffer {
  const receiverPublic = fromB64u(keys.p256dh);
  const authSecret = fromB64u(keys.auth);
  if (receiverPublic.length !== 65 || receiverPublic[0] !== 4 || authSecret.length !== 16)
    throw new Error('PUSH_KEYS_INVALID');
  const sender = createECDH('prime256v1');
  if (fixed.senderPrivateKey) sender.setPrivateKey(fixed.senderPrivateKey);
  else sender.generateKeys();
  const senderPublic = sender.getPublicKey();
  const shared = sender.computeSecret(receiverPublic);
  const salt = fixed.salt ?? randomBytes(16);

  const keyInfo = Buffer.concat([Buffer.from('WebPush: info\0'), receiverPublic, senderPublic]);
  const ikm = hkdf(authSecret, shared, keyInfo, 32);
  const cek = hkdf(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16);
  const nonce = hkdf(salt, ikm, Buffer.from('Content-Encoding: nonce\0'), 12);

  // One record, so the delimiter is 2 (last record) and there is no padding after it.
  if (plaintext.length + 1 + 16 > RECORD_SIZE) throw new Error('PUSH_MESSAGE_TOO_LONG');
  const cipher = createCipheriv('aes-128-gcm', cek, nonce);
  const sealed = Buffer.concat([
    cipher.update(Buffer.concat([plaintext, Buffer.from([2])])),
    cipher.final(),
    cipher.getAuthTag(),
  ]);
  const header = Buffer.alloc(21);
  salt.copy(header, 0);
  header.writeUInt32BE(RECORD_SIZE, 16);
  header.writeUInt8(senderPublic.length, 20);
  return Buffer.concat([header, senderPublic, sealed]);
}

export type VapidKeys = { publicKey: string; privateKey: string; subject: string };

function vapidSigningKey(keys: VapidKeys): KeyObject {
  const publicKey = fromB64u(keys.publicKey);
  const privateKey = fromB64u(keys.privateKey);
  if (publicKey.length !== 65 || publicKey[0] !== 4 || privateKey.length !== 32)
    throw new Error('VAPID_KEYS_INVALID');
  return createPrivateKey({
    format: 'jwk',
    key: {
      kty: 'EC',
      crv: 'P-256',
      d: b64u(privateKey),
      x: b64u(publicKey.subarray(1, 33)),
      y: b64u(publicKey.subarray(33, 65)),
    },
  });
}

/** The Authorization header for one push service, good for twelve hours from `now`. */
export function vapidAuthorization(endpoint: string, keys: VapidKeys, now: Date): string {
  if (!/^(mailto:|https:\/\/)/.test(keys.subject)) throw new Error('VAPID_SUBJECT_INVALID');
  const header = b64u(Buffer.from(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64u(
    Buffer.from(
      JSON.stringify({
        aud: new URL(endpoint).origin,
        exp: Math.floor(now.getTime() / 1000) + 12 * 60 * 60,
        sub: keys.subject,
      }),
    ),
  );
  const signature = sign('sha256', Buffer.from(`${header}.${claims}`), {
    key: vapidSigningKey(keys),
    dsaEncoding: 'ieee-p1363',
  });
  return `vapid t=${header}.${claims}.${b64u(signature)}, k=${keys.publicKey}`;
}

export type PushOutcome =
  | { status: 'sent' }
  | { status: 'retry'; code: 'RATE_LIMITED' | 'PUSH_SERVICE_UNAVAILABLE' | 'NETWORK_FAILED' }
  | { status: 'revoke'; code: 'SUBSCRIPTION_GONE' }
  | { status: 'failed'; code: 'PUSH_REJECTED' | 'VAPID_REJECTED' | 'ROUTE_MISSING' };

/** Turns what the push service said into what happens next. Never its text. */
export function pushOutcomeOf(status: number): PushOutcome {
  if (status >= 200 && status < 300) return { status: 'sent' };
  if (status === 404 || status === 410) return { status: 'revoke', code: 'SUBSCRIPTION_GONE' };
  if (status === 429) return { status: 'retry', code: 'RATE_LIMITED' };
  if (status >= 500) return { status: 'retry', code: 'PUSH_SERVICE_UNAVAILABLE' };
  if (status === 401 || status === 403) return { status: 'failed', code: 'VAPID_REJECTED' };
  return { status: 'failed', code: 'PUSH_REJECTED' };
}

export type PushSender = (
  subscription: { endpoint: string } & PushSubscriptionKeys,
  message: { body: string; path: string },
) => Promise<PushOutcome>;

/** Sends one message. The endpoint has already been checked against the known push services. */
export function createPushSender(
  keys: VapidKeys,
  fetchImpl: typeof fetch = fetch,
  clock: () => Date = () => new Date(),
): PushSender {
  return async (subscription, message) => {
    const body = encryptPushMessage(Buffer.from(JSON.stringify(message)), subscription);
    try {
      const response = await fetchImpl(subscription.endpoint, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(10_000),
        headers: {
          authorization: vapidAuthorization(subscription.endpoint, keys, clock()),
          'content-encoding': 'aes128gcm',
          'content-type': 'application/octet-stream',
          // An alert an hour old is no longer worth waking a phone for.
          ttl: '3600',
          urgency: 'high',
        },
        body,
      });
      await response.body?.cancel();
      return pushOutcomeOf(response.status);
    } catch (error) {
      // A push service this install has no gateway for is not going to have one by the next try.
      if (error instanceof Error && error.name === 'RouteMissing')
        return { status: 'failed', code: 'ROUTE_MISSING' };
      return { status: 'retry', code: 'NETWORK_FAILED' };
    }
  };
}
