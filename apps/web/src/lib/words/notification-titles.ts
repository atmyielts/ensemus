// Every notification title, as the inbox shows it. Emails say the same words, so both read them from one place
// (packages/domain/src/notification-words.ts).
import { NOTIFICATION_TITLE_WORDS } from '@ensemus/domain/notification-words';
import type { Phrases } from '../text';

export const NOTIFICATION_TITLES: Phrases = NOTIFICATION_TITLE_WORDS;
