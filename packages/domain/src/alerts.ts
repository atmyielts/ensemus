// Alerts on Telegram and on a phone (ADR-044). An alert says almost nothing: one fixed sentence for its
// topic and a link to the inbox. Nothing about the work, the people or the company leaves in one.
import {
  DEFAULT_NOTIFICATION_DELIVERY,
  ESSENTIAL_NOTIFICATION_KINDS,
  NOTIFICATION_TOPICS,
  notificationTopicOf,
  type NotificationDelivery,
  type NotificationTopic,
} from './mail';
import { messageText, type MessageLanguage } from './mail-words';

export const ALERT_CHANNEL_KINDS = ['telegram', 'web_push'] as const;
export type AlertChannelKind = (typeof ALERT_CHANNEL_KINDS)[number];

export const DEFAULT_ALERT_TOPICS: readonly NotificationTopic[] = ['approvals', 'answers'];
/** Live channels one person may have in one company. */
export const MAX_ALERT_CHANNELS = 5;
/** A Telegram link code is good for this long. The database refuses a longer one. */
export const TELEGRAM_LINK_MINUTES = 15;
/** Past this, the rest of the hour's news waits in the inbox. */
export const MAX_ALERTS_PER_HOUR = 30;
/** Tries for one alert before it is given up on. */
export const MAX_ALERT_ATTEMPTS = 3;
/** Only notifications this recent are alerted, so an outage never becomes a burst of old news. */
export const ALERT_WINDOW_MS = 30 * 60_000;
/** Something read this soon after it came is not alerted. */
export const ALERT_SETTLE_MS = 30_000;

const SENTENCES: Readonly<Record<NotificationTopic, string>> = {
  approvals: 'Something is waiting for your decision in Ensemus.',
  answers: 'You have an answer or a mention in Ensemus.',
  billing: 'There is billing news for your company in Ensemus.',
  support: 'Support has replied to you in Ensemus.',
  activity: 'There is something new for you in Ensemus.',
};
const ESSENTIAL_SENTENCE = 'Something about your company’s access to Ensemus has changed.';

/** The whole of what an alert says, besides its link. */
export function alertSentence(kind: string, language: MessageLanguage = 'en'): string {
  return messageText(
    language,
    ESSENTIAL_NOTIFICATION_KINDS.has(kind)
      ? ESSENTIAL_SENTENCE
      : SENTENCES[notificationTopicOf(kind)],
  );
}

/** Where an alert points: the person's inbox in that company. Never the item itself. */
export const alertPath = (organizationId: string) => `/o/${organizationId}/inbox`;

export type AlertDecision =
  | { action: 'send' }
  | {
      action: 'skip';
      code: 'RECIPIENT_GONE' | 'ALREADY_READ' | 'PREFERENCE_OFF' | 'TOPIC_OFF' | 'THROTTLED';
    };

/** Whether one notification goes to one channel, at the moment the sender looks at it. */
export function decideAlert(input: {
  kind: string;
  /** The person's email choice for this topic. Alerts come only for "as it happens". */
  delivery: NotificationDelivery | null;
  /** The topics this channel is for. */
  channelTopics: readonly string[];
  read: boolean;
  recipientActive: boolean;
  sentThisHour: number;
}): AlertDecision {
  if (!input.recipientActive) return { action: 'skip', code: 'RECIPIENT_GONE' };
  if (input.read) return { action: 'skip', code: 'ALREADY_READ' };
  if (!ESSENTIAL_NOTIFICATION_KINDS.has(input.kind)) {
    const topic = notificationTopicOf(input.kind);
    const delivery = input.delivery ?? DEFAULT_NOTIFICATION_DELIVERY[topic];
    if (delivery !== 'immediate') return { action: 'skip', code: 'PREFERENCE_OFF' };
    if (!input.channelTopics.includes(topic)) return { action: 'skip', code: 'TOPIC_OFF' };
  }
  if (input.sentThisHour >= MAX_ALERTS_PER_HOUR) return { action: 'skip', code: 'THROTTLED' };
  return { action: 'send' };
}

/**
 * The push services a phone's browser may name. Anything else is refused, so the sender can never be
 * pointed at an address of someone's choosing. The database checks the same list (0862).
 */
const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^updates\.push\.services\.mozilla\.com$/,
  /^web\.push\.apple\.com$/,
  /^[a-z0-9-]+\.notify\.windows\.com$/,
];

export function isAllowedPushEndpoint(endpoint: string): boolean {
  if (endpoint.length > 1024) return false;
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' || url.username || url.password) return false;
  if (url.port && url.port !== '443') return false;
  // The database matches the host as written, so a host the URL parser would rewrite is refused here too.
  if (!endpoint.startsWith(`https://${url.host}/`)) return false;
  return PUSH_HOSTS.some((host) => host.test(url.hostname));
}

/** A topic list as a person sent it, kept to known topics, in their usual order, and never empty. */
export function cleanAlertTopics(raw: readonly string[]): NotificationTopic[] | null {
  const chosen = NOTIFICATION_TOPICS.filter((topic) => raw.includes(topic));
  return chosen.length > 0 ? chosen : null;
}

/** Reads `/start <code>` from a private Telegram message. Anything else is not a link. */
export function telegramLinkCode(text: string | undefined): string | null {
  const match = /^\/start(?:@[A-Za-z0-9_]{1,64})? ([A-Za-z0-9_-]{32,64})$/.exec(text?.trim() ?? '');
  return match?.[1] ?? null;
}
