import { describe, expect, it } from 'vitest';
import { loadAlertConfig } from './config';

const base = {
  ENSEMUS_PUBLIC_URL: 'https://app.ensemus.test',
  ENSEMUS_ALERT_ROUTES: 'api.telegram.org=egress-telegram:2525',
};
const token = `123456:${'A'.repeat(35)}`;
const push = {
  ENSEMUS_WEB_PUSH_PRIVATE_KEY: 'a'.repeat(43),
  ENSEMUS_WEB_PUSH_PUBLIC_KEY: `B${'b'.repeat(86)}`,
  ENSEMUS_WEB_PUSH_SUBJECT: 'mailto:alerts@example.test',
};

describe('the alert worker’s settings', () => {
  it('turns on only what is fully set up', () => {
    expect(loadAlertConfig({ ...base, ENSEMUS_TELEGRAM_BOT_TOKEN: token })).toMatchObject({
      telegramToken: token,
      push: null,
    });
    expect(loadAlertConfig({ ...base, ...push }).push).toMatchObject({
      subject: 'mailto:alerts@example.test',
    });
  });

  it('leaves a channel off when its secret says off', () => {
    expect(
      loadAlertConfig({
        ...base,
        ENSEMUS_TELEGRAM_BOT_TOKEN: token,
        ENSEMUS_WEB_PUSH_PRIVATE_KEY: 'off',
      }).push,
    ).toBeNull();
  });

  it('needs a gateway for Telegram unless told to go direct', () => {
    expect(() =>
      loadAlertConfig({
        ...base,
        ENSEMUS_ALERT_ROUTES: 'fcm.googleapis.com=egress-push-fcm:2525',
        ENSEMUS_TELEGRAM_BOT_TOKEN: token,
      }),
    ).toThrow('ENSEMUS_ALERT_ROUTES');
    expect(() =>
      loadAlertConfig({ ...base, ENSEMUS_ALERT_ROUTES: '', ENSEMUS_TELEGRAM_BOT_TOKEN: token }),
    ).toThrow('ENSEMUS_ALERT_ROUTES');
    expect(
      loadAlertConfig({
        ...base,
        ENSEMUS_ALERT_ROUTES: 'direct',
        ENSEMUS_TELEGRAM_BOT_TOKEN: token,
      }).routes,
    ).toBe('direct');
  });

  it('refuses half a setup, or nothing at all, by name and never by value', () => {
    expect(() => loadAlertConfig(base)).toThrow('Alerts need Telegram or Web Push settings');
    expect(() =>
      loadAlertConfig({ ...base, ENSEMUS_WEB_PUSH_PUBLIC_KEY: push.ENSEMUS_WEB_PUSH_PUBLIC_KEY }),
    ).toThrow('ENSEMUS_WEB_PUSH_PRIVATE_KEY');
    try {
      loadAlertConfig({ ...base, ENSEMUS_TELEGRAM_BOT_TOKEN: 'secret-but-wrong' });
      expect.unreachable();
    } catch (error) {
      expect(String(error)).toContain('ENSEMUS_TELEGRAM_BOT_TOKEN');
      expect(String(error)).not.toContain('secret-but-wrong');
    }
  });
});
