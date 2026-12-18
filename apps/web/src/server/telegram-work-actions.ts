'use server';

// Working from Telegram (ADR-052): the company's choice and each person's own chat. Each action resolves
// the person again from the session, and the service and the database check who may do it.
import { AppError, canonicalId } from '@ensemus/application';
import { setTelegramCommands, setWorkInTelegram } from '@ensemus/application/telegram-work';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const page = (organizationId: string) => `/o/${organizationId}/notifications/alerts`;
const codeOf = (error: unknown) => (error instanceof AppError ? error.code : 'INVALID_INPUT');

export async function setWorkInTelegramAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  let target = `${page(organizationId)}?notice=saved#telegram-work-heading`;
  try {
    await setWorkInTelegram(database, context, form.get('on') === 'yes');
  } catch (error) {
    getRuntime().log.info('alerts.telegram_work_refused', { errorCode: errorCode(error) });
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}

export async function setTelegramCommandsAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  let target = `${page(organizationId)}?notice=saved#telegram-work-heading`;
  try {
    const id = form.get('channelId');
    await setTelegramCommands(database, context, {
      channelId: canonicalId(typeof id === 'string' ? id : ''),
      on: form.get('on') === 'yes',
    });
  } catch (error) {
    getRuntime().log.info('alerts.telegram_commands_refused', { errorCode: errorCode(error) });
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}
