'use server';

// A person's own Telegram and phone alerts (ADR-044). Each action resolves the person again from the
// session, and the service and the database check it is their own. Nothing here sends anything.
import {
  addPushChannel,
  changeAlertChannel,
  removeAlertChannel,
  startTelegramLink,
} from '@ensemus/application/alert-channels';
import { AppError, canonicalId } from '@ensemus/application';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { getRuntime } from './runtime';
import { inWords } from './language';
import { requireTenant } from './tenant';

const page = (organizationId: string) => `/o/${organizationId}/notifications/alerts`;
const codeOf = (error: unknown) => (error instanceof AppError ? error.code : 'INVALID_INPUT');

export type TelegramLinkState = {
  link?: string;
  expiresAt?: string;
  code?: string;
  message?: string;
};

/** Makes a one-time link to the bot. It is shown once, on the page that asked for it. */
export async function startTelegramLinkAction(
  organizationId: string,
  _previous: TelegramLinkState,
): Promise<TelegramLinkState> {
  const bot = getRuntime().config.alerts.telegramBot;
  if (!bot) return inWords({ code: 'NOT_FOUND' });
  const { context, database } = await requireTenant(organizationId);
  try {
    const { channel, code } = await startTelegramLink(database, context);
    return {
      link: `https://t.me/${bot}?start=${code}`,
      expiresAt: channel.linkExpiresAt?.toISOString() ?? '',
    };
  } catch (error) {
    getRuntime().log.info('alerts.telegram_link_refused', { errorCode: errorCode(error) });
    return inWords({ code: codeOf(error) });
  }
}

/** This browser's push subscription, as the browser gave it. */
export async function addPushChannelAction(
  organizationId: string,
  subscription: unknown,
): Promise<{ code?: string; message?: string }> {
  if (!getRuntime().config.alerts.pushPublicKey) return inWords({ code: 'NOT_FOUND' });
  const { context, database } = await requireTenant(organizationId);
  try {
    await addPushChannel(database, context, subscription);
    return {};
  } catch (error) {
    getRuntime().log.info('alerts.push_add_refused', { errorCode: errorCode(error) });
    return inWords({ code: codeOf(error) });
  }
}

export async function changeAlertChannelAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  const id = form.get('id');
  const topics = form
    .getAll('topics')
    .filter((value): value is string => typeof value === 'string');
  let target = `${page(organizationId)}?notice=saved`;
  try {
    await changeAlertChannel(database, context, {
      id: canonicalId(typeof id === 'string' ? id : ''),
      topics: topics.slice(0, 10),
    });
  } catch (error) {
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}

export async function removeAlertChannelAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  const id = form.get('id');
  let target = `${page(organizationId)}?notice=removed`;
  try {
    // The browser asks for the box to be ticked, and so does this.
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await removeAlertChannel(database, context, canonicalId(typeof id === 'string' ? id : ''));
  } catch (error) {
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}
