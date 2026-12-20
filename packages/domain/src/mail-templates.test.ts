import { describe, expect, it } from 'vitest';
import { NOTIFICATION_TOPIC_LABELS } from './mail';
import { renderMail, type MailContent } from './mail-templates';
import { MESSAGE_WORDS, messageLanguage, messageText } from './mail-words';
import { notificationTitle, TITLED_NOTIFICATION_KINDS } from './notification-copy';
import { NOTIFICATION_TITLE_WORDS } from './notification-words';

const LINK = 'https://ensemus.example/reset-password/abc';

const ALL: MailContent[] = [
  { kind: 'password_reset', recipientName: 'Ada', link: LINK, validMinutes: 30 },
  {
    kind: 'email_verification',
    recipientName: 'Ada',
    link: LINK,
    account: 'ada@example.com',
    validHours: 24,
  },
  {
    kind: 'email_change_confirm',
    recipientName: 'Ada',
    link: LINK,
    newAddress: 'new@example.com',
    validHours: 24,
  },
  {
    kind: 'email_change_verify',
    recipientName: 'Ada',
    link: LINK,
    account: 'ada@example.com',
    validHours: 24,
  },
  { kind: 'password_changed', recipientName: 'Ada', resetLink: 'https://ensemus.example/forgot' },
  {
    kind: 'invitation',
    recipientName: '',
    link: LINK,
    organizationName: 'Northwind',
    inviterName: 'Grace',
    validDays: 7,
  },
  {
    kind: 'notification',
    recipientName: 'Ada',
    organizationName: 'Northwind',
    title: 'An approval needs your decision',
    link: 'https://ensemus.example/o/x/approvals/y',
    reminder: false,
    preferencesLink: 'https://ensemus.example/o/x/notifications',
    unsubscribeLink: 'https://ensemus.example/unsubscribe/t',
  },
  {
    kind: 'digest',
    recipientName: 'Ada',
    organizationName: 'Northwind',
    topicLabel: 'activity',
    items: [
      { title: 'You were put on some work', count: 3 },
      { title: 'Your import has finished', count: 1 },
    ],
    inboxLink: 'https://ensemus.example/o/x/inbox',
    preferencesLink: 'https://ensemus.example/o/x/notifications',
    unsubscribeLink: null,
  },
  { kind: 'email_changed', recipientName: 'Ada', account: 'ada@example.com' },
];

describe('platform email words', () => {
  it('renders every kind as plain text and as HTML, with its link in both', () => {
    for (const content of ALL) {
      const mail = renderMail(content);
      expect(mail.subject.length).toBeGreaterThan(5);
      expect(mail.html).toContain('<html lang="en">');
      expect(mail.html).toContain(`<title>${mail.subject.replace(/'/g, '&#39;')}</title>`);
      const link =
        'link' in content
          ? content.link
          : 'resetLink' in content
            ? content.resetLink
            : 'inboxLink' in content
              ? content.inboxLink
              : '';
      expect(mail.text).toContain(link);
      expect(mail.html).toContain(link);
    }
  });

  it('carries no internal code and no line break in a subject', () => {
    for (const content of ALL) {
      const mail = renderMail(content);
      expect(mail.subject).not.toMatch(/[\r\n]/);
      expect(`${mail.subject}\n${mail.text}`).not.toMatch(/\b[A-Z][A-Z0-9]*_[A-Z0-9_]+\b/);
      expect(mail.text).not.toMatch(/deployment|operator|UTC/i);
    }
  });

  it('escapes whatever a person typed, in the HTML', () => {
    const mail = renderMail({
      kind: 'invitation',
      recipientName: '',
      link: LINK,
      organizationName: '<script>alert(1)</script>',
      inviterName: 'Eve "the" <b>',
      validDays: 7,
    });
    expect(mail.html).not.toContain('<script>');
    expect(mail.html).toContain('&lt;script&gt;');
    expect(mail.html).not.toContain('<b>');
  });

  it('folds a name that tries to start a new line, in the subject too', () => {
    const mail = renderMail({
      kind: 'invitation',
      recipientName: '',
      link: LINK,
      organizationName: 'Acme\r\nBcc: victim@example.com',
      inviterName: 'Grace' + String.fromCharCode(0x2028) + 'Hopper',
      validDays: 7,
    });
    expect(mail.subject).not.toContain('\n');
    expect(mail.subject).not.toContain('\r');
    expect(mail.subject).not.toContain(String.fromCharCode(0x2028));
    expect(mail.subject).toContain('Acme Bcc: victim@example.com');
  });

  it('offers unsubscribing only where someone chose the mail', () => {
    const chosen = renderMail(ALL[6]!);
    expect(chosen.text).toContain('Stop these emails');
    const essential = renderMail({
      ...(ALL[6] as Extract<MailContent, { kind: 'notification' }>),
      preferencesLink: null,
      unsubscribeLink: null,
    });
    expect(essential.text).not.toContain('Stop these emails');
    expect(essential.text).toContain("can't be turned off");
  });

  it('marks a reminder as one', () => {
    const mail = renderMail({
      ...(ALL[6] as Extract<MailContent, { kind: 'notification' }>),
      reminder: true,
    });
    expect(mail.subject).toBe('Reminder: An approval needs your decision');
  });

  it('says which account a link is for, and what to do when it is not yours', () => {
    for (const kind of ['email_verification', 'email_change_verify'] as const) {
      const content = ALL.find((mail) => mail.kind === kind) as Extract<
        MailContent,
        { kind: typeof kind }
      >;
      const mail = renderMail({ ...content, recipientName: 'Claim your prize at evil.example' });
      expect(mail.text).toContain('ada@example.com');
      expect(mail.text).toMatch(/don't follow the link/);
      // Whoever made the account typed the name, so a stranger's words never reach this mailbox.
      expect(mail.text).not.toContain('evil.example');
      expect(renderMail({ ...content, account: null }).text).not.toContain('null');
    }
  });

  it('counts a digest, and names the new address in an email change', () => {
    expect(renderMail(ALL[7]!).text).toContain('4 updates');
    expect(renderMail(ALL[7]!).text).toContain('You were put on some work (3)');
    expect(renderMail(ALL[2]!).text).toContain('new@example.com');
  });
});

describe('platform email in the language someone chose (ADR-075)', () => {
  // The fixed names in ALL, which are nobody's words to translate.
  const NAMES = /Ada|Northwind|Grace|Ensemus|email|https?:\/\/\S+|\S+@\S+/g;

  it('says everything in Russian, and nothing in English', () => {
    for (const content of ALL) {
      const mail = renderMail(content, 'ru');
      expect(mail.html).toContain('<html lang="ru">');
      expect(`${mail.subject}\n${mail.text}`.replace(NAMES, '')).not.toMatch(/[A-Za-z]/);
      expect(mail.html.replace(/<[^>]*>/g, '').replace(NAMES, '')).not.toMatch(/[A-Za-z]{3}/);
    }
  });

  it('says everything in Uzbek, in the 2021 alphabet', () => {
    for (const content of ALL) {
      const mail = renderMail(content, 'uz');
      const words = `${mail.subject}\n${mail.text}`.replace(NAMES, '');
      expect(mail.html).toContain('<html lang="uz">');
      expect(words).not.toMatch(/[og][ʻʼ‘’`']|sh|ch/i);
      expect(words).not.toMatch(/\b(the|you|your|this|and|for)\b/i);
    }
  });

  it('carries the same links, names and numbers in every language', () => {
    for (const content of ALL) {
      const links = (text: string) => text.match(/https:\/\/\S+/g);
      const english = links(renderMail(content).text);
      for (const language of ['uz', 'ru'] as const)
        expect(links(renderMail(content, language).text)).toEqual(english);
    }
    expect(renderMail(ALL[0]!, 'ru').text).toContain('30');
    expect(renderMail(ALL[5]!, 'uz').text).toContain('Grace');
  });

  it('has both languages for every title, topic and place to fill', () => {
    const titles = [...TITLED_NOTIFICATION_KINDS, 'a.kind.nobody.named'].map(notificationTitle);
    expect(titles.filter((title) => !Object.hasOwn(NOTIFICATION_TITLE_WORDS, title))).toEqual([]);
    for (const label of Object.values(NOTIFICATION_TOPIC_LABELS))
      expect(messageText('ru', label)).not.toBe(label);
    const places = (words: string) => [...new Set(words.match(/\{\w+\}/g) ?? [])].sort();
    for (const [english, { uz, ru }] of Object.entries(MESSAGE_WORDS))
      expect([places(uz), places(ru)], english).toEqual([places(english), places(english)]);
  });

  it('writes in English when nobody chose, and never reads a name as a place to fill', () => {
    expect(messageLanguage(null)).toBe('en');
    expect(messageLanguage('de')).toBe('en');
    expect(messageText('en', 'Hi {name},', { name: '{organization}' })).toBe('Hi {organization},');
  });
});
