// Tables added from migration 0900 on (ADR-052 and after). Who may write each one, and how its rows may
// move, are in its migration, which is flagged for human security review. Table DDL here mirrors the
// hand-written migrations; nothing is generated from it.
import {
  bigint,
  boolean,
  customType,
  foreignKey,
  index,
  integer,
  jsonb,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { memberships, organizations, platformSchema } from './schema';
import { alertChannels } from './schema-mail';
import { workSchema } from './schema-work';

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => 'bytea' });

const when = () => timestamp({ withTimezone: true });
const createdAt = () => when().notNull().defaultNow();
const tenantId = () =>
  uuid()
    .notNull()
    .references(() => organizations.id);

// --- 0900: working from Telegram (ADR-052)

/** The company's choice to let work titles and step names reach Telegram, so people can work there. */
export const telegramSettings = platformSchema.table(
  'telegram_settings',
  {
    organizationId: tenantId(),
    workInTelegram: boolean().notNull().default(false),
    /** Whether a voice message's sound may go to the speech service this server is set up with (0937). */
    voice: boolean().notNull().default(false),
    updatedByMembershipId: uuid().notNull(),
    updatedAt: createdAt(),
  },
  (t) => [primaryKey({ name: 'telegram_settings_pk', columns: [t.organizationId] })],
);

/** A person's own linked chat, turned on for commands. One company per chat. */
export const telegramCommandChats = platformSchema.table(
  'telegram_command_chats',
  {
    organizationId: tenantId(),
    channelId: uuid().notNull(),
    membershipId: uuid().notNull(),
    telegramChatId: text().notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ name: 'telegram_command_chats_pk', columns: [t.organizationId, t.channelId] }),
    foreignKey({
      name: 'telegram_command_chats_channel_fk',
      columns: [t.organizationId, t.channelId],
      foreignColumns: [alertChannels.organizationId, alertChannels.id],
    }),
    foreignKey({
      name: 'telegram_command_chats_person_fk',
      columns: [t.organizationId, t.membershipId],
      foreignColumns: [memberships.organizationId, memberships.id],
    }),
    uniqueIndex('telegram_command_chats_chat_idx').on(t.telegramChatId),
  ],
);

/** What a chat sent, waiting for the platform worker. */
export const telegramCommands = platformSchema.table(
  'telegram_commands',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    channelId: uuid().notNull(),
    membershipId: uuid().notNull(),
    kind: text().notNull(),
    refCode: text(),
    body: text(),
    status: text().notNull().default('pending'),
    resultCode: text(),
    receivedAt: createdAt(),
    settledAt: when(),
  },
  (t) => [
    primaryKey({ name: 'telegram_commands_pk', columns: [t.organizationId, t.id] }),
    index('telegram_commands_pending_idx').on(t.organizationId, t.status, t.receivedAt),
  ],
);

/** A short code shown in a chat, standing for one approval or one piece of work, for a day. */
export const telegramRefs = platformSchema.table(
  'telegram_refs',
  {
    organizationId: tenantId(),
    channelId: uuid().notNull(),
    code: text().notNull(),
    targetKind: text().notNull(),
    targetId: uuid().notNull(),
    /** The work the code is about: the item itself, or the approval's work. A reply or decision reads only it. */
    workUnitId: uuid(),
    /** For an approval: the action hash as it stood when it was listed. A later change makes it stale. */
    shownHash: text(),
    createdAt: createdAt(),
    expiresAt: when().notNull(),
  },
  (t) => [
    primaryKey({ name: 'telegram_refs_pk', columns: [t.organizationId, t.channelId, t.code] }),
  ],
);

/** A reply the alert sender delivers. */
export const telegramOutbox = platformSchema.table(
  'telegram_outbox',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    channelId: uuid().notNull(),
    body: text().notNull(),
    status: text().notNull().default('queued'),
    attempts: integer().notNull().default(0),
    createdAt: createdAt(),
    settledAt: when(),
  },
  (t) => [primaryKey({ name: 'telegram_outbox_pk', columns: [t.organizationId, t.id] })],
);

// --- 0901: rules and what sets them off (ADR-053)

/** A rule an owner or admin saved. It always acts as that person, with what they may do at the time. */
export const automationRules = workSchema.table(
  'automation_rules',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    name: text().notNull(),
    createdByMembershipId: uuid().notNull(),
    status: text().notNull().default('active'),
    stopCode: text(),
    definition: jsonb().notNull(),
    sourceText: text(),
    /** SHA-256 of the secret in the rule's own web address, for a webhook rule. Never changes. */
    hookTokenSha256: text(),
    version: integer().notNull().default(1),
    createdAt: createdAt(),
    updatedAt: createdAt(),
  },
  (t) => [
    primaryKey({ name: 'automation_rules_pk', columns: [t.organizationId, t.id] }),
    foreignKey({
      name: 'automation_rules_person_fk',
      columns: [t.organizationId, t.createdByMembershipId],
      foreignColumns: [memberships.organizationId, memberships.id],
    }),
    uniqueIndex('automation_rules_hook_idx').on(t.hookTokenSha256),
  ],
);

/** Something that arrived: a call to a rule's web address, or an email filed from a shared inbox. */
export const automationEvents = workSchema.table(
  'automation_events',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    kind: text().notNull(),
    ruleId: uuid(),
    title: text(),
    sender: text(),
    detail: jsonb().notNull().default({}),
    status: text().notNull().default('pending'),
    receivedAt: createdAt(),
    settledAt: when(),
  },
  (t) => [
    primaryKey({ name: 'automation_events_pk', columns: [t.organizationId, t.id] }),
    index('automation_events_pending_idx').on(t.organizationId, t.status, t.receivedAt),
  ],
);

/** One rule acting once on one occurrence. The key makes a second pass find it and do nothing. */
export const automationFirings = workSchema.table(
  'automation_firings',
  {
    organizationId: tenantId(),
    ruleId: uuid().notNull(),
    fireKey: text().notNull(),
    workUnitId: uuid(),
    outcome: text().notNull().default('claimed'),
    resultCode: text(),
    firedAt: createdAt(),
    settledAt: when(),
  },
  (t) => [
    primaryKey({
      name: 'automation_firings_pk',
      columns: [t.organizationId, t.ruleId, t.fireKey],
    }),
  ],
);

/** How far the worker has read the company's work events. */
export const automationCursors = workSchema.table(
  'automation_cursors',
  {
    organizationId: tenantId(),
    eventsAfter: when().notNull(),
    /** The event it stopped at, among those of that same moment. Null: every one of them is behind it. */
    eventsAfterId: uuid(),
    updatedAt: createdAt(),
  },
  (t) => [primaryKey({ name: 'automation_cursors_pk', columns: [t.organizationId] })],
);

// --- 0902: shared inboxes (ADR-054)

/** A shared address whose mail is forwarded here, filed as work as its person, answered only on approval. */
export const sharedInboxes = workSchema.table(
  'shared_inboxes',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    name: text().notNull(),
    addressLabel: text().notNull(),
    ownerMembershipId: uuid().notNull(),
    approverMembershipId: uuid(),
    replyConnectionId: uuid(),
    projectId: uuid(),
    signature: text().notNull().default(''),
    /** SHA-256 of the secret in the forwarding address. Never changes. */
    intakeTokenSha256: text().notNull(),
    status: text().notNull().default('active'),
    stopCode: text(),
    version: integer().notNull().default(1),
    createdByMembershipId: uuid().notNull(),
    createdAt: createdAt(),
    updatedAt: createdAt(),
  },
  (t) => [
    primaryKey({ name: 'shared_inboxes_pk', columns: [t.organizationId, t.id] }),
    uniqueIndex('shared_inboxes_token_idx').on(t.intakeTokenSha256),
  ],
);

export const sharedInboxMessages = workSchema.table(
  'shared_inbox_messages',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    inboxId: uuid().notNull(),
    messageKey: text().notNull(),
    fromAddress: text().notNull(),
    fromName: text(),
    subject: text().notNull().default(''),
    bodyText: text().notNull().default(''),
    receivedAt: createdAt(),
    status: text().notNull().default('new'),
    category: text(),
    urgent: boolean().notNull().default(false),
    language: text(),
    workUnitId: uuid(),
    replyActionId: uuid(),
    resultCode: text(),
    filedAt: when(),
  },
  (t) => [
    primaryKey({ name: 'shared_inbox_messages_pk', columns: [t.organizationId, t.id] }),
    uniqueIndex('shared_inbox_messages_key_idx').on(t.organizationId, t.inboxId, t.messageKey),
  ],
);

// --- 0903: ready-made department assistants (ADR-055)

/** One install of a template: the draft and the paused starter rules it made. Grants nothing. */
export const assistantInstalls = workSchema.table(
  'assistant_installs',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    templateKey: text().notNull(),
    templateVersion: text().notNull(),
    agentDraftId: uuid(),
    ruleIds: uuid().array().notNull().default([]),
    installedByMembershipId: uuid().notNull(),
    status: text().notNull().default('installed'),
    installedAt: createdAt(),
    removedAt: when(),
  },
  (t) => [primaryKey({ name: 'assistant_installs_pk', columns: [t.organizationId, t.id] })],
);

// --- 0904: saved example tasks for assistants (ADR-056)

export const assistantExamples = workSchema.table(
  'assistant_examples',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    agentDraftId: uuid().notNull(),
    example: jsonb().notNull(),
    createdByMembershipId: uuid().notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ name: 'assistant_examples_pk', columns: [t.organizationId, t.id] })],
);

/** One run of a draft's examples, with both specs kept as they were when it was asked for. */
export const exampleTrials = workSchema.table(
  'example_trials',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    agentDraftId: uuid().notNull(),
    draftSpec: jsonb().notNull(),
    draftSpecSha256: text().notNull(),
    publishedVersionId: uuid(),
    publishedSpec: jsonb(),
    publishedSpecSha256: text(),
    examples: jsonb().notNull(),
    status: text().notNull().default('queued'),
    results: jsonb(),
    requestedByMembershipId: uuid().notNull(),
    requestedAt: createdAt(),
    finishedAt: when(),
  },
  (t) => [primaryKey({ name: 'example_trials_pk', columns: [t.organizationId, t.id] })],
);

// --- 0905: API keys and outgoing webhooks (ADR-057)

/**
 * A key that reads work as its person, and with `work.write` also makes work and comments. Nothing but when it
 * was revoked ever changes (0905). Only its secret's SHA-256 is kept.
 */
export const apiKeys = workSchema.table(
  'api_keys',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    name: text().notNull(),
    membershipId: uuid().notNull(),
    scopes: text().array().notNull().default(['work.read']),
    secretSha256: text().notNull(),
    createdByMembershipId: uuid().notNull(),
    createdAt: createdAt(),
    expiresAt: when(),
    revokedAt: when(),
  },
  (t) => [primaryKey({ name: 'api_keys_pk', columns: [t.organizationId, t.id] })],
);

/**
 * Where to tell another system what changed. Its signing secret is sealed to the workers' key (0919), and the
 * web tier reads back only which key sealed it. One with none was made before 0919, and stays paused.
 */
export const webhookSubscriptions = workSchema.table(
  'webhook_subscriptions',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    name: text().notNull(),
    url: text().notNull(),
    eventTypes: text().array().notNull(),
    signingKeyId: text(),
    signingWrappedKey: bytea(),
    signingIv: bytea(),
    signingCiphertext: bytea(),
    signingAuthTag: bytea(),
    status: text().notNull().default('active'),
    stopCode: text(),
    eventsAfter: createdAt(),
    /** The event it stopped at, among those of that same moment. Null: every one of them is behind it. */
    eventsAfterId: uuid(),
    version: integer().notNull().default(1),
    createdByMembershipId: uuid().notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ name: 'webhook_subscriptions_pk', columns: [t.organizationId, t.id] })],
);

export const outgoingWebhookDeliveries = workSchema.table(
  'outgoing_webhook_deliveries',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    subscriptionId: uuid().notNull(),
    eventId: uuid().notNull(),
    eventType: text().notNull(),
    body: text().notNull(),
    status: text().notNull().default('pending'),
    attempts: integer().notNull().default(0),
    nextAttemptAt: createdAt(),
    lastStatus: integer(),
    lastCode: text(),
    createdAt: createdAt(),
    settledAt: when(),
  },
  (t) => [
    primaryKey({ name: 'outgoing_webhook_deliveries_pk', columns: [t.organizationId, t.id] }),
    uniqueIndex('outgoing_webhook_deliveries_event_idx').on(
      t.organizationId,
      t.subscriptionId,
      t.eventId,
    ),
  ],
);

// --- 0906: forgetting a fact from assistant memory (ADR-059)

export const memoryForgetRequests = workSchema.table(
  'memory_forget_requests',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    factId: uuid().notNull(),
    reason: text().notNull(),
    requestedByMembershipId: uuid().notNull(),
    status: text().notNull().default('pending'),
    resultCode: text(),
    requestedAt: createdAt(),
    settledAt: when(),
  },
  (t) => [primaryKey({ name: 'memory_forget_requests_pk', columns: [t.organizationId, t.id] })],
);

// --- 0907: handing work from one assistant to the next (ADR-061)

/** When the first assistant finishes on some work, offer that work to the second. */
export const assistantHandoffs = workSchema.table(
  'assistant_handoffs',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    fromDefinitionId: uuid().notNull(),
    toDefinitionId: uuid().notNull(),
    createdByMembershipId: uuid().notNull(),
    runsAfter: createdAt(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ name: 'assistant_handoffs_pk', columns: [t.organizationId, t.id] })],
);

/** An offer to the person who started the finished run. Only they accept it, which starts the next run. */
export const handoffOffers = workSchema.table(
  'handoff_offers',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    handoffId: uuid().notNull(),
    fromRunId: uuid().notNull(),
    workUnitId: uuid().notNull(),
    recipientMembershipId: uuid().notNull(),
    status: text().notNull().default('pending'),
    startedRunId: uuid(),
    resultCode: text(),
    createdAt: createdAt(),
    decidedAt: when(),
  },
  (t) => [
    primaryKey({ name: 'handoff_offers_pk', columns: [t.organizationId, t.id] }),
    uniqueIndex('handoff_offers_run_idx').on(t.organizationId, t.handoffId, t.fromRunId),
  ],
);

// --- 0908: richer approvals (ADR-062)

export const approvalPolicies = workSchema.table(
  'approval_policies',
  {
    organizationId: tenantId(),
    twoPersonTools: text().array().notNull().default([]),
    updatedByMembershipId: uuid().notNull(),
    updatedAt: createdAt(),
  },
  (t) => [primaryKey({ name: 'approval_policies_pk', columns: [t.organizationId] })],
);

export const approvalCosigns = workSchema.table(
  'approval_cosigns',
  {
    organizationId: tenantId(),
    approvalId: uuid().notNull(),
    membershipId: uuid().notNull(),
    actionHash: text().notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({
      name: 'approval_cosigns_pk',
      columns: [t.organizationId, t.approvalId, t.membershipId],
    }),
  ],
);

export const approvalAllowances = workSchema.table(
  'approval_allowances',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    approverMembershipId: uuid().notNull(),
    toolName: text().notNull(),
    targetRef: text(),
    fromApprovalId: uuid().notNull(),
    uses: integer().notNull().default(0),
    maxUses: integer().notNull().default(20),
    /** The work it is being applied to now, named by the worker before it decides (0914). */
    applyingWorkUnitId: uuid(),
    createdAt: createdAt(),
    expiresAt: when().notNull(),
    endedAt: when(),
  },
  (t) => [primaryKey({ name: 'approval_allowances_pk', columns: [t.organizationId, t.id] })],
);

// --- 0909: personal digests (ADR-063)

export const digestSubscriptions = workSchema.table(
  'digest_subscriptions',
  {
    organizationId: tenantId(),
    membershipId: uuid().notNull(),
    channel: text().notNull(),
    alertChannelId: uuid(),
    frequency: text().notNull(),
    localHour: integer().notNull(),
    weekday: integer(),
    timeZone: text().notNull(),
    nextDueAt: when().notNull(),
    lastSentAt: when(),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({
      name: 'digest_subscriptions_pk',
      columns: [t.organizationId, t.membershipId, t.channel],
    }),
  ],
);

// --- 0910: retrying runs that stopped on a temporary problem (ADR-064)

export const runRetryChains = workSchema.table(
  'run_retry_chains',
  {
    organizationId: tenantId(),
    originalRunId: uuid().notNull(),
    workUnitId: uuid().notNull(),
    agentVersionId: uuid().notNull(),
    initiatorMembershipId: uuid().notNull(),
    attempts: integer().notNull().default(0),
    lastRunId: uuid().notNull(),
    status: text().notNull().default('waiting'),
    nextAttemptAt: when(),
    lastStopCode: text(),
    resultCode: text(),
    summarySentAt: when(),
    createdAt: createdAt(),
    updatedAt: createdAt(),
  },
  (t) => [
    primaryKey({ name: 'run_retry_chains_pk', columns: [t.organizationId, t.originalRunId] }),
    uniqueIndex('run_retry_chains_last_idx').on(t.organizationId, t.lastRunId),
  ],
);

// --- 0911: client portal (ADR-065)

export const portalAccess = workSchema.table(
  'portal_access',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    clientId: uuid().notNull(),
    contactName: text().notNull(),
    tokenSha256: text().notNull(),
    createdByMembershipId: uuid().notNull(),
    createdAt: createdAt(),
    expiresAt: when().notNull(),
    revokedAt: when(),
  },
  (t) => [
    primaryKey({ name: 'portal_access_pk', columns: [t.organizationId, t.id] }),
    uniqueIndex('portal_access_token_idx').on(t.tokenSha256),
  ],
);

export const portalShares = workSchema.table(
  'portal_shares',
  {
    organizationId: tenantId(),
    workUnitId: uuid().notNull(),
    clientId: uuid().notNull(),
    title: text().notNull(),
    status: text().notNull(),
    dueAt: when(),
    sharedByMembershipId: uuid().notNull(),
    refreshedAt: createdAt(),
  },
  (t) => [primaryKey({ name: 'portal_shares_pk', columns: [t.organizationId, t.workUnitId] })],
);

export const portalComments = workSchema.table(
  'portal_comments',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    workUnitId: uuid().notNull(),
    accessId: uuid(),
    authorMembershipId: uuid(),
    body: text().notNull(),
    createdAt: createdAt(),
    noticedAt: when(),
  },
  (t) => [primaryKey({ name: 'portal_comments_pk', columns: [t.organizationId, t.id] })],
);

// --- 0912: Payme and Click payment links inside work (ADR-069)

export const paymentLinkSettings = workSchema.table(
  'payment_link_settings',
  {
    organizationId: tenantId(),
    paymeMerchantId: text(),
    clickServiceId: text(),
    clickMerchantId: text(),
    returnUrl: text().notNull(),
    updatedByMembershipId: uuid().notNull(),
    updatedAt: createdAt(),
  },
  (t) => [primaryKey({ name: 'payment_link_settings_pk', columns: [t.organizationId] })],
);

export const invoicePaymentDrafts = workSchema.table(
  'invoice_payment_drafts',
  {
    organizationId: tenantId(),
    id: uuid().notNull().defaultRandom(),
    workUnitId: uuid().notNull(),
    provider: text().notNull(),
    amountTiyin: bigint({ mode: 'bigint' }).notNull(),
    description: text().notNull(),
    link: text().notNull(),
    status: text().notNull().default('draft'),
    createdByMembershipId: uuid().notNull(),
    createdAt: createdAt(),
    cancelledAt: when(),
  },
  (t) => [primaryKey({ name: 'invoice_payment_drafts_pk', columns: [t.organizationId, t.id] })],
);
