import { describe, expect, it } from 'vitest';
import {
  MAX_ALERTS_PER_HOUR,
  alertPath,
  alertSentence,
  cleanAlertTopics,
  decideAlert,
  isAllowedPushEndpoint,
  telegramLinkCode,
} from './alerts';

const base = {
  kind: 'approval.requested',
  delivery: null,
  channelTopics: ['approvals', 'answers'],
  read: false,
  recipientActive: true,
  sentThisHour: 0,
} as const;

describe('what an alert says', () => {
  it('is one fixed sentence per topic, and never the item', () => {
    expect(alertSentence('approval.requested')).toBe(
      'Something is waiting for your decision in Ensemus.',
    );
    expect(alertSentence('work.mentioned')).toBe('You have an answer or a mention in Ensemus.');
    expect(alertSentence('something.new')).toBe('There is something new for you in Ensemus.');
    expect(alertSentence('tenant.standing_changed')).toContain('access to Ensemus');
    expect(alertPath('org-1')).toBe('/o/org-1/inbox');
  });
});

describe('whether an alert is sent', () => {
  it('sends what comes as it happens, on a topic the channel is for', () => {
    expect(decideAlert(base)).toEqual({ action: 'send' });
  });

  it('skips a person who left, or something already read', () => {
    expect(decideAlert({ ...base, recipientActive: false })).toMatchObject({
      code: 'RECIPIENT_GONE',
    });
    expect(decideAlert({ ...base, read: true })).toMatchObject({ code: 'ALREADY_READ' });
  });

  it('follows the email choice: daily or off is not alerted', () => {
    expect(decideAlert({ ...base, delivery: 'daily' })).toMatchObject({ code: 'PREFERENCE_OFF' });
    expect(decideAlert({ ...base, delivery: 'off' })).toMatchObject({ code: 'PREFERENCE_OFF' });
    // Activity is daily unless the person chose otherwise.
    expect(decideAlert({ ...base, kind: 'work.assigned' })).toMatchObject({
      code: 'PREFERENCE_OFF',
    });
  });

  it('skips a topic the channel is not for, unless nobody may turn it off', () => {
    expect(decideAlert({ ...base, channelTopics: ['answers'] })).toMatchObject({
      code: 'TOPIC_OFF',
    });
    expect(
      decideAlert({
        ...base,
        kind: 'break_glass.requested',
        delivery: 'off',
        channelTopics: ['answers'],
      }),
    ).toEqual({ action: 'send' });
  });

  it('stops at the hourly limit', () => {
    expect(decideAlert({ ...base, sentThisHour: MAX_ALERTS_PER_HOUR })).toMatchObject({
      code: 'THROTTLED',
    });
  });
});

describe('which push services a phone may name', () => {
  it.each([
    'https://fcm.googleapis.com/fcm/send/abc',
    'https://updates.push.services.mozilla.com/wpush/v2/abc',
    'https://web.push.apple.com/QGx',
    'https://wns2-par02p.notify.windows.com/w/?token=abc',
  ])('accepts %s', (endpoint) => expect(isAllowedPushEndpoint(endpoint)).toBe(true));

  it.each([
    'http://fcm.googleapis.com/fcm/send/abc',
    'https://fcm.googleapis.com.example.com/x',
    'https://169.254.169.254/latest',
    'https://localhost/x',
    'https://user:pw@fcm.googleapis.com/x',
    'https://fcm.googleapis.com:8443/x',
    'https://FCM.googleapis.com/x',
    'not a url',
    `https://fcm.googleapis.com/${'a'.repeat(1100)}`,
  ])('refuses %s', (endpoint) => expect(isAllowedPushEndpoint(endpoint)).toBe(false));
});

describe('a person’s topic list', () => {
  it('keeps known topics in order and refuses an empty one', () => {
    expect(cleanAlertTopics(['answers', 'nonsense', 'approvals'])).toEqual([
      'approvals',
      'answers',
    ]);
    expect(cleanAlertTopics(['nonsense'])).toBeNull();
  });
});

describe('a Telegram link message', () => {
  const code = 'a'.repeat(43);
  it('reads the code from /start', () => {
    expect(telegramLinkCode(`/start ${code}`)).toBe(code);
    expect(telegramLinkCode(`/start@EnsemusBot ${code}`)).toBe(code);
  });
  it('ignores anything else', () => {
    expect(telegramLinkCode('/start')).toBeNull();
    expect(telegramLinkCode(`hello ${code}`)).toBeNull();
    expect(telegramLinkCode(`/start ${code} extra`)).toBeNull();
    expect(telegramLinkCode(undefined)).toBeNull();
  });
});
