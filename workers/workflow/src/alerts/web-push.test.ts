import { createDecipheriv, createECDH, createPublicKey, hkdfSync, verify } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { encryptPushMessage, pushOutcomeOf, vapidAuthorization } from './web-push';

// RFC 8291, Appendix A: the worked example, byte for byte.
const RFC = {
  plaintext: 'When I grow up, I want to be a watermelon',
  senderPrivate: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw',
  receiverPublic:
    'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',
  receiverPrivate: 'q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94',
  auth: 'BTBZMqHH6r4Tts7J_aSIgg',
  salt: 'DGv6ra1nlYgDCS1FRnbzlw',
  body: 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN',
};
const b = (text: string) => Buffer.from(text, 'base64url');

/** What the browser does, written from the RFC, so a message can be read back. */
function decrypt(body: Buffer, receiverPrivate: Buffer, auth: Buffer) {
  const salt = body.subarray(0, 16);
  const idLength = body.readUInt8(20);
  const senderPublic = body.subarray(21, 21 + idLength);
  const record = body.subarray(21 + idLength);
  const receiver = createECDH('prime256v1');
  receiver.setPrivateKey(receiverPrivate);
  const shared = receiver.computeSecret(senderPublic);
  const info = Buffer.concat([
    Buffer.from('WebPush: info\0'),
    receiver.getPublicKey(),
    senderPublic,
  ]);
  const ikm = Buffer.from(hkdfSync('sha256', shared, auth, info, 32));
  const key = Buffer.from(
    hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16),
  );
  const nonce = Buffer.from(
    hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12),
  );
  const decipher = createDecipheriv('aes-128-gcm', key, nonce);
  decipher.setAuthTag(record.subarray(record.length - 16));
  const padded = Buffer.concat([
    decipher.update(record.subarray(0, record.length - 16)),
    decipher.final(),
  ]);
  expect(padded[padded.length - 1]).toBe(2);
  return padded.subarray(0, padded.length - 1).toString();
}

describe('phone alert encryption', () => {
  it('matches the example in RFC 8291 exactly', () => {
    const body = encryptPushMessage(
      Buffer.from(RFC.plaintext),
      { p256dh: RFC.receiverPublic, auth: RFC.auth },
      { salt: b(RFC.salt), senderPrivateKey: b(RFC.senderPrivate) },
    );
    expect(body.toString('base64url')).toBe(RFC.body);
  });

  it('can be read by the browser it is for, with fresh keys each time', () => {
    const receiver = createECDH('prime256v1');
    receiver.generateKeys();
    const auth = Buffer.alloc(16, 7);
    const keys = {
      p256dh: receiver.getPublicKey().toString('base64url'),
      auth: auth.toString('base64url'),
    };
    const message = JSON.stringify({ body: 'Something is waiting', path: '/o/x/inbox' });
    const first = encryptPushMessage(Buffer.from(message), keys);
    const second = encryptPushMessage(Buffer.from(message), keys);
    expect(first.equals(second)).toBe(false);
    expect(decrypt(first, receiver.getPrivateKey(), auth)).toBe(message);
  });

  it('refuses keys that are not a browser’s', () => {
    expect(() => encryptPushMessage(Buffer.from('x'), { p256dh: 'AAAA', auth: RFC.auth })).toThrow(
      'PUSH_KEYS_INVALID',
    );
  });
});

describe('the VAPID token', () => {
  it('is an ES256 token for the push service’s origin that the public key verifies', () => {
    const pair = createECDH('prime256v1');
    pair.generateKeys();
    const keys = {
      publicKey: pair.getPublicKey().toString('base64url'),
      privateKey: pair.getPrivateKey().toString('base64url'),
      subject: 'mailto:alerts@example.test',
    };
    const now = new Date('2026-12-18T09:00:00Z');
    const header = vapidAuthorization('https://fcm.googleapis.com/fcm/send/abc', keys, now);
    const match = /^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/.exec(header);
    expect(match).not.toBeNull();
    const [, head, claims, signature, k] = match!;
    expect(k).toBe(keys.publicKey);
    expect(JSON.parse(b(claims!).toString())).toEqual({
      aud: 'https://fcm.googleapis.com',
      exp: Math.floor(now.getTime() / 1000) + 12 * 3600,
      sub: 'mailto:alerts@example.test',
    });
    const publicKey = createPublicKey({
      format: 'jwk',
      key: {
        kty: 'EC',
        crv: 'P-256',
        x: b(keys.publicKey).subarray(1, 33).toString('base64url'),
        y: b(keys.publicKey).subarray(33).toString('base64url'),
      },
    });
    expect(
      verify(
        'sha256',
        Buffer.from(`${head}.${claims}`),
        { key: publicKey, dsaEncoding: 'ieee-p1363' },
        b(signature!),
      ),
    ).toBe(true);
  });
});

describe('what the push service said', () => {
  it.each([
    [201, 'sent'],
    [410, 'revoke'],
    [404, 'revoke'],
    [429, 'retry'],
    [503, 'retry'],
    [403, 'failed'],
    [400, 'failed'],
  ])('%i means %s', (status, outcome) => expect(pushOutcomeOf(status).status).toBe(outcome));
});
