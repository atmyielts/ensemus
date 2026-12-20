// The words of every platform email, as plain text and as simple accessible HTML. Pure, so every message
// can be tested without a relay. No message carries an internal code, a tenant's content beyond the
// company's own name, or anything a notification points at: it says what happened and links to Ensemus,
// which checks access when the link is opened.
import type { AccountMailKind } from './mail';
import { messageText, type MessageLanguage } from './mail-words';
import { notificationTitleIn } from './notification-words';

export type RenderedMail = { subject: string; text: string; html: string };

type Common = {
  /** The person's name as they gave it. Empty is fine. */
  recipientName: string;
};

export type MailContent =
  | (Common & { kind: 'password_reset'; link: string; validMinutes: number })
  /** `account` is the address the account signs in with now. Null only in mail queued before it was kept. */
  | (Common & {
      kind: 'email_verification';
      link: string;
      account: string | null;
      validHours: number;
    })
  | (Common & {
      kind: 'email_change_confirm';
      link: string;
      newAddress: string;
      validHours: number;
    })
  | (Common & {
      kind: 'email_change_verify';
      link: string;
      account: string | null;
      validHours: number;
    })
  | (Common & { kind: 'password_changed'; resetLink: string })
  | (Common & { kind: 'email_changed'; account: string })
  | (Common & {
      kind: 'invitation';
      link: string;
      organizationName: string;
      inviterName: string;
      validDays: number;
    })
  | (Common & {
      kind: 'notification';
      organizationName: string;
      title: string;
      link: string;
      reminder: boolean;
      preferencesLink: string | null;
      unsubscribeLink: string | null;
    })
  | (Common & {
      kind: 'digest';
      organizationName: string;
      /** Plain words for the topic, such as "activity". */
      topicLabel: string;
      items: readonly { title: string; count: number }[];
      inboxLink: string;
      preferencesLink: string;
      unsubscribeLink: string | null;
    });

// Compile-time check that every account kind has a template above.
type _AccountKindsCovered = AccountMailKind extends MailContent['kind'] ? true : never;
const _covered: _AccountKindsCovered = true;
void _covered;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Control characters, and the two Unicode line and paragraph separators, built from code points so the
// source holds none of them.
const CONTROL_OR_LINE_BREAK = new RegExp(
  `[${String.fromCharCode(0)}-${String.fromCharCode(0x1f)}${String.fromCharCode(0x7f)}${String.fromCharCode(0x2028)}${String.fromCharCode(0x2029)}]+`,
  'g',
);

/** Folds whitespace and strips anything that could start a new line in a header or a paragraph. */
function clean(value: string, max = 200): string {
  const folded = value.replace(CONTROL_OR_LINE_BREAK, ' ').trim();
  return folded.length > max ? `${folded.slice(0, max - 1)}…` : folded;
}

/** A line of the message: plain words, or a link with the words for it. */
type Block =
  | { type: 'p'; text: string }
  | { type: 'link'; label: string; href: string }
  | { type: 'list'; items: string[] }
  | { type: 'small'; text: string; links?: { label: string; href: string }[] };

function toText(blocks: Block[]): string {
  const lines: string[] = [];
  for (const block of blocks) {
    if (block.type === 'p') lines.push(block.text, '');
    else if (block.type === 'link') lines.push(`${block.label}:`, block.href, '');
    else if (block.type === 'list') lines.push(...block.items.map((item) => `- ${item}`), '');
    else {
      lines.push('--', block.text);
      for (const link of block.links ?? []) lines.push(`${link.label}: ${link.href}`);
      lines.push('');
    }
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

const FONT = "font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

function toHtml(subject: string, blocks: Block[], language: MessageLanguage): string {
  const body = blocks
    .map((block) => {
      if (block.type === 'p')
        return `<p style="margin:0 0 16px;line-height:1.5">${escapeHtml(block.text)}</p>`;
      if (block.type === 'link')
        return (
          `<p style="margin:0 0 24px"><a href="${escapeHtml(block.href)}" ` +
          `style="display:inline-block;padding:12px 20px;border-radius:8px;background:#1f2a1c;` +
          `color:#ffffff;text-decoration:none;font-weight:600">${escapeHtml(block.label)}</a></p>` +
          `<p style="margin:0 0 16px;line-height:1.5;font-size:14px;color:#4a4a4a">` +
          `${escapeHtml(messageText(language, 'If the button does not work, copy this address into your browser:'))}<br>` +
          `<span style="word-break:break-all">${escapeHtml(block.href)}</span></p>`
        );
      if (block.type === 'list')
        return `<ul style="margin:0 0 16px;padding-left:20px;line-height:1.5">${block.items
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join('')}</ul>`;
      const links = (block.links ?? [])
        .map(
          (link) =>
            `<a href="${escapeHtml(link.href)}" style="color:#4a4a4a">${escapeHtml(link.label)}</a>`,
        )
        .join(' · ');
      return (
        `<hr style="border:none;border-top:1px solid #e2e2e2;margin:24px 0">` +
        `<p style="margin:0;font-size:13px;line-height:1.5;color:#4a4a4a">${escapeHtml(block.text)}` +
        `${links ? `<br>${links}` : ''}</p>`
      );
    })
    .join('\n');
  return (
    `<!doctype html>\n<html lang="${language}"><head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<title>${escapeHtml(subject)}</title></head>\n` +
    `<body style="margin:0;padding:24px;background:#f6f6f4;color:#1a1a1a;${FONT}">\n` +
    `<main style="max-width:560px;margin:0 auto;padding:32px;background:#ffffff;border-radius:12px">\n` +
    `${body}\n</main>\n</body></html>\n`
  );
}

/** Every platform email. Throws on nothing: unexpected values are cleaned, never trusted. */
export function renderMail(content: MailContent, language: MessageLanguage = 'en'): RenderedMail {
  const t = (english: string, values?: Readonly<Record<string, string | number>>) =>
    messageText(language, english, values);
  const greeting = (name: string) =>
    clean(name) ? t('Hi {name},', { name: clean(name, 80) }) : t('Hello,');
  const render = (subject: string, blocks: Block[]): RenderedMail => {
    const safeSubject = clean(subject, 150);
    return {
      subject: safeSubject,
      text: toText(blocks),
      html: toHtml(safeSubject, blocks, language),
    };
  };
  const hello: Block = { type: 'p', text: greeting(content.recipientName) };
  const signOff: Block = { type: 'p', text: t('The Ensemus team') };
  switch (content.kind) {
    case 'password_reset':
      return render(t('Reset your Ensemus password'), [
        hello,
        {
          type: 'p',
          text: t(
            'Someone asked to reset the password for your Ensemus account. If that was you, choose a new password here.',
          ),
        },
        { type: 'link', label: t('Choose a new password'), href: content.link },
        {
          type: 'p',
          text: t(
            "The link works once, for the next {minutes} minutes. If you didn't ask, you can ignore this email: your password stays as it is.",
            { minutes: content.validMinutes },
          ),
        },
        signOff,
      ]);
    case 'email_verification':
      return render(t('Confirm your email address for Ensemus'), [
        // No name: whoever created the account typed it, and that may not be the person reading this.
        { type: 'p', text: greeting('') },
        {
          type: 'p',
          text: content.account
            ? t(
                'Someone created an Ensemus account that signs in as {account}. If that was you, confirm that this is your email address. It lets us tell you when something needs you, and helps you back in if you ever forget your password.',
                { account: clean(content.account, 254) },
              )
            : t(
                'Someone created an Ensemus account with this email address. If that was you, confirm that the address is yours.',
              ),
        },
        { type: 'link', label: t('Confirm my email address'), href: content.link },
        {
          type: 'p',
          text: t(
            "The link works for the next {hours} hours. Open it where you're signed in to Ensemus, or be ready to choose a password.",
            { hours: content.validHours },
          ),
        },
        {
          type: 'p',
          text: t(
            "If you didn't create this account, don't follow the link. The address stays unconfirmed, and you don't need to do anything else.",
          ),
        },
        signOff,
      ]);
    case 'email_change_confirm':
      return render(t('Approve the change to your Ensemus email address'), [
        hello,
        {
          type: 'p',
          text: t(
            "Someone asked to move your Ensemus account to {address}. If that was you, approve it here, and we'll send one last link to the new address.",
            { address: clean(content.newAddress, 254) },
          ),
        },
        { type: 'link', label: t('Approve the change'), href: content.link },
        {
          type: 'p',
          text: t(
            "The link works for the next {hours} hours. If you didn't ask for this, don't follow the link, and change your password to be safe.",
            { hours: content.validHours },
          ),
        },
        signOff,
      ]);
    case 'email_change_verify':
      return render(t('Confirm your new email address for Ensemus'), [
        { type: 'p', text: greeting('') },
        {
          type: 'p',
          text: content.account
            ? t(
                'Someone asked to move the Ensemus account that signs in as {account} to this email address. If that was you, finish the move here.',
                { account: clean(content.account, 254) },
              )
            : t(
                'Someone asked to move an Ensemus account to this email address. If that was you, finish the move here.',
              ),
        },
        { type: 'link', label: t('Use this email address'), href: content.link },
        {
          type: 'p',
          text: t(
            "The link works for the next {hours} hours, where you're signed in to that account. If it isn't yours, don't follow the link: nothing changes, and you don't need to do anything else.",
            { hours: content.validHours },
          ),
        },
        signOff,
      ]);
    case 'password_changed':
      return render(t('Your Ensemus password was changed'), [
        hello,
        {
          type: 'p',
          text: t(
            'The password for your Ensemus account was just changed, and you were signed out everywhere else. If that was you, there is nothing more to do.',
          ),
        },
        {
          type: 'p',
          text: t(
            "If it wasn't you, reset your password straight away, and tell whoever looks after Ensemus at your company.",
          ),
        },
        { type: 'link', label: t('Reset my password'), href: content.resetLink },
        signOff,
      ]);
    case 'email_changed':
      return render(t('Your Ensemus email address was changed'), [
        hello,
        {
          type: 'p',
          text: t(
            'Your Ensemus account was just moved away from {account}. It signs in with a different email address now, and was signed out everywhere else. If that was you, there is nothing more to do.',
            { account: clean(content.account, 254) },
          ),
        },
        {
          type: 'p',
          text: t(
            "If it wasn't you, tell whoever looks after Ensemus at your company straight away. They can stop the account from being used while you get it back.",
          ),
        },
        signOff,
      ]);
    case 'invitation': {
      const org = clean(content.organizationName, 120);
      const named = clean(content.inviterName, 80) || 'Someone';
      // An invitation from Ensemus itself carries this name, which is words and not a person's name.
      const inviter = ['Someone', 'The Ensemus team'].includes(named) ? t(named) : named;
      return render(
        t('{inviter} invited you to {organization} on Ensemus', { inviter, organization: org }),
        [
          { type: 'p', text: t('Hello,') },
          {
            type: 'p',
            text: t(
              '{inviter} invited you to join {organization} on Ensemus, where the team keeps its work, approvals and knowledge.',
              { inviter, organization: org },
            ),
          },
          {
            type: 'link',
            label: t('Join {organization}', { organization: org }),
            href: content.link,
          },
          {
            type: 'p',
            text: t(
              "The invitation works once, for this email address, and expires in {days} days. If you weren't expecting it, you can ignore this email.",
              { days: content.validDays },
            ),
          },
          signOff,
        ],
      );
    }
    case 'notification': {
      const org = clean(content.organizationName, 120);
      const title = clean(notificationTitleIn(language, content.title));
      const footerLinks = [
        ...(content.preferencesLink
          ? [{ label: t('Choose what we email you'), href: content.preferencesLink }]
          : []),
        ...(content.unsubscribeLink
          ? [{ label: t('Stop these emails'), href: content.unsubscribeLink }]
          : []),
      ];
      return render(content.reminder ? t('Reminder: {title}', { title }) : title, [
        hello,
        {
          type: 'p',
          text: content.reminder
            ? t("A reminder from {organization}: {title}. It's still waiting for you.", {
                organization: org,
                title: language === 'en' ? lowerFirst(title) : title,
              })
            : t('{title} in {organization}.', { title, organization: org }),
        },
        { type: 'link', label: t('Open it in Ensemus'), href: content.link },
        {
          type: 'p',
          text: t(
            "To keep your company's work private, the details are only shown in Ensemus after you sign in.",
          ),
        },
        signOff,
        {
          type: 'small',
          text: footerLinks.length
            ? t("You're getting this because of your email settings for {organization}.", {
                organization: org,
              })
            : t(
                "You're getting this because it's about your company's access to Ensemus, and can't be turned off.",
              ),
          links: footerLinks,
        },
      ]);
    }
    case 'digest': {
      const org = clean(content.organizationName, 120);
      const total = content.items.reduce((sum, item) => sum + item.count, 0);
      const topic = clean(t(content.topicLabel), 60);
      return render(
        t('Your daily {topic} summary for {organization}', { topic, organization: org }),
        [
          hello,
          {
            type: 'p',
            text: t(
              total === 1
                ? "Here's your {topic} in {organization} since your last summary: {count} update."
                : "Here's your {topic} in {organization} since your last summary: {count} updates.",
              { topic, organization: org, count: total },
            ),
          },
          {
            type: 'list',
            items: content.items.map((item) => {
              const title = clean(notificationTitleIn(language, item.title));
              return item.count > 1 ? `${title} (${item.count})` : title;
            }),
          },
          { type: 'link', label: t('Open your inbox'), href: content.inboxLink },
          signOff,
          {
            type: 'small',
            text: t(
              "You're getting this daily summary of {topic} because of your email settings for {organization}.",
              { topic, organization: org },
            ),
            links: [
              { label: t('Choose what we email you'), href: content.preferencesLink },
              ...(content.unsubscribeLink
                ? [{ label: t('Stop these emails'), href: content.unsubscribeLink }]
                : []),
            ],
          },
        ],
      );
    }
  }
}

function lowerFirst(value: string): string {
  return value ? value[0]!.toLowerCase() + value.slice(1) : value;
}
