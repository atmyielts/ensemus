// Working from Telegram (ADR-052), the web tier's half: the company's choice to let work titles and step
// names reach Telegram at all, and each person's, to take commands from their own linked chat. The database
// holds both to the same rules (0900).
import {
  alertChannels,
  telegramCommandChats,
  telegramSettings,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import { and, asc, eq, sql } from 'drizzle-orm';
import { AppError } from './errors';
import { canonicalId } from './ids';

function assertPerson(context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
}

export type TelegramWorkView = {
  workInTelegram: boolean;
  canManage: boolean;
  chats: Array<{ channelId: string; label: string; commandsOn: boolean }>;
};

/** The company's choice and the reader's own linked chats, for the alerts page. */
export function getTelegramWork(
  database: AppDatabase,
  context: TenantContext,
): Promise<TelegramWorkView> {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const [setting] = await tx.select().from(telegramSettings);
    const chats = await tx
      .select({
        channelId: alertChannels.id,
        label: alertChannels.label,
        commandChannel: telegramCommandChats.channelId,
      })
      .from(alertChannels)
      .leftJoin(
        telegramCommandChats,
        and(
          eq(telegramCommandChats.organizationId, alertChannels.organizationId),
          eq(telegramCommandChats.channelId, alertChannels.id),
        ),
      )
      .where(
        and(
          eq(alertChannels.membershipId, context.membershipId),
          eq(alertChannels.kind, 'telegram'),
          eq(alertChannels.status, 'active'),
        ),
      )
      .orderBy(asc(alertChannels.createdAt));
    return {
      workInTelegram: setting?.workInTelegram ?? false,
      canManage: can(context.role, 'organization.manage'),
      chats: chats.map((chat) => ({
        channelId: chat.channelId,
        label: chat.label,
        commandsOn: chat.commandChannel !== null,
      })),
    };
  });
}

/** An owner or admin lets work titles and step names reach Telegram, or stops it. */
export function setWorkInTelegram(
  database: AppDatabase,
  context: TenantContext,
  on: boolean,
): Promise<void> {
  assertPerson(context);
  if (!can(context.role, 'organization.manage')) throw new AppError('FORBIDDEN');
  return withTenantTx(database, context, async (tx) => {
    await tx
      .insert(telegramSettings)
      .values({
        organizationId: context.organizationId,
        workInTelegram: on,
        updatedByMembershipId: context.membershipId,
      })
      .onConflictDoUpdate({
        target: telegramSettings.organizationId,
        set: {
          workInTelegram: on,
          updatedByMembershipId: context.membershipId,
          updatedAt: sql`now()`,
        },
      });
  });
}

/** A person takes commands from one of their own linked chats, or stops. One company per chat. */
export function setTelegramCommands(
  database: AppDatabase,
  context: TenantContext,
  input: { channelId: string; on: boolean },
): Promise<void> {
  assertPerson(context);
  const channelId = canonicalId(input.channelId);
  return withTenantTx(database, context, async (tx) => {
    if (!input.on) {
      await tx
        .delete(telegramCommandChats)
        .where(
          and(
            eq(telegramCommandChats.channelId, channelId),
            eq(telegramCommandChats.membershipId, context.membershipId),
          ),
        );
      return;
    }
    const [setting] = await tx.select().from(telegramSettings);
    if (!setting?.workInTelegram) throw new AppError('FORBIDDEN');
    const [channel] = await tx
      .select()
      .from(alertChannels)
      .where(
        and(
          eq(alertChannels.id, channelId),
          eq(alertChannels.membershipId, context.membershipId),
          eq(alertChannels.kind, 'telegram'),
          eq(alertChannels.status, 'active'),
        ),
      );
    if (!channel?.telegramChatId) throw new AppError('NOT_FOUND');
    try {
      await tx
        .insert(telegramCommandChats)
        .values({
          organizationId: context.organizationId,
          channelId: channel.id,
          membershipId: context.membershipId,
          telegramChatId: channel.telegramChatId,
        })
        .onConflictDoNothing({
          target: [telegramCommandChats.organizationId, telegramCommandChats.channelId],
        });
    } catch (error) {
      // The chat already takes commands for another company. Which one is not said.
      if ((error as { code?: string })?.code === '23505')
        throw new AppError('TELEGRAM_CHAT_IN_USE');
      throw error;
    }
  });
}
