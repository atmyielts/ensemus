import { Card } from '@/components/ui/card';
import {
  NOTIFY_FEDERATION_GRANT_ACCEPTED,
  NOTIFY_FEDERATION_ITEM_RECEIVED,
} from '@ensemus/domain/federation-events';
import {
  NOTIFY_SKILL_VERSION_REJECTED,
  NOTIFY_SKILL_VERSION_VERIFIED,
  NOTIFY_SKILL_VERSION_YANKED,
} from '@ensemus/domain/skill-events';
import { countUnread, INBOX_SIZE, listMyNotifications } from '@ensemus/application';
import { listWaitingOnMe, type DecisionKind } from '@ensemus/application/decisions';
import { ChevronRightIcon } from 'lucide-react';
import { RefreshOnNews } from '@/components/live-workspace';
import { SubmitButton } from '@/components/submit-button';
import { Badge } from '@/components/ui/badge';
import { ActionLink, Empty, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { inboxTarget, inboxTitle } from '@/lib/notification-view';
import { decisionTitle } from '@/lib/decision-view';
import { requireTenant } from '@/server/tenant';
import { openNotificationAction } from '@/server/work-actions';
import { getText, titled } from '@/server/language';
import { phrases } from '@/lib/text';

export const generateMetadata = titled('Inbox');

/** Said a little more personally here than in an email. Everything else uses the words email uses. */
const KIND_WORDS: Record<string, string> = phrases({
  [NOTIFY_SKILL_VERSION_VERIFIED]: 'Your skill bundle passed verification',
  [NOTIFY_SKILL_VERSION_REJECTED]: 'Your skill bundle did not pass verification',
  [NOTIFY_SKILL_VERSION_YANKED]: 'Your skill version was withdrawn',
  [NOTIFY_FEDERATION_GRANT_ACCEPTED]: 'A collaboration invitation was accepted',
  [NOTIFY_FEDERATION_ITEM_RECEIVED]: 'An organization shared an item with you',
});

/** How a notice names each kind of decision that has a title of its own. */
const NOTICE_TARGET: Partial<Record<DecisionKind, string>> = {
  work_approval: 'approval',
  publish_review: 'publish_review',
  pack_permissions: 'pack_installation',
  company_fact: 'knowledge_fact',
  model_use: 'model_use',
};

export default async function InboxPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  // In the order they come back in: reminders, then anything else unread, then what has been read.
  const [ordered, unread, pending] = await Promise.all([
    listMyNotifications(database, context),
    countUnread(database, context),
    listWaitingOnMe(database, context),
  ]);
  // Notifications hold references only. A decision still waiting for this person is one they are
  // allowed to read, so its title can be shown, which tells the rows of a busy inbox apart.
  const titleOf = new Map<string, string>(
    pending.items.flatMap((item) => {
      const target = NOTICE_TARGET[item.kind];
      return target && item.title
        ? [[`${target}:${item.id}`, decisionTitle(item, t)] as const]
        : [];
    }),
  );

  return (
    <>
      <PageHead
        title={t('Inbox')}
        description={t(
          'Review requests and work updates. Reminders come first, followed by unread items.',
        )}
        actions={
          <ActionLink href={`${base}/notifications`} variant="secondary">
            {t('Email settings')}
          </ActionLink>
        }
      />
      <ErrorNotice code={error} t={t} />
      <RefreshOnNews />
      {unread > INBOX_SIZE && (
        <p className="notice" role="status">
          {t.parts(
            'You have {unread} unopened items, and this shows {shown} of them. Each one you open brings the next one up.',
            { unread, shown: INBOX_SIZE },
          )}
        </p>
      )}
      {ordered.length === 0 ? (
        <Empty
          title={t('You are all caught up')}
          action={
            <ActionLink href={`${base}/work`} variant="secondary">
              {t('Go to your work')}
            </ActionLink>
          }
        >
          {t(
            'Nothing here. When a decision needs you, or something you own changes, it appears here.',
          )}
        </Empty>
      ) : (
        <Card asChild className="block bg-transparent">
          <div className="activity-list">
            <ul className="activity-rows" role="list">
              {ordered.map((notification) => {
                const workTitle = titleOf.get(notification.targetRef);
                const message = t(KIND_WORDS[notification.kind] ?? inboxTitle(notification.kind));
                return (
                  <li key={notification.id}>
                    <form action={openNotificationAction}>
                      <input type="hidden" name="organizationId" value={organizationId} />
                      <input type="hidden" name="id" value={notification.id} />
                      <input
                        type="hidden"
                        name="target"
                        value={inboxTarget(organizationId, notification.targetRef)}
                      />
                      <SubmitButton
                        className="quiet activity-row grid h-auto w-full grid-cols-[var(--activity-columns)] gap-x-3 gap-y-1 rounded-none border-0 px-3 py-2.5 text-start whitespace-normal hover:bg-accent dark:hover:bg-accent"
                        working={t('Opening notification')}
                      >
                        <span className="activity-subject">
                          <span className="activity-title">{workTitle ?? message}</span>
                          {workTitle && <small>{message}</small>}
                        </span>
                        <span className="activity-meta">
                          <small>
                            {formatDateTime(
                              notification.lastRemindedAt ?? notification.createdAt,
                              t.language,
                            )}
                          </small>
                          {notification.remindersSent > 0 && !notification.readAt && (
                            <Badge variant="outline" className="badge attention border-transparent">
                              {t('Reminder')}
                            </Badge>
                          )}
                          {!notification.readAt && (
                            <Badge variant="outline" className="badge active border-transparent">
                              {t('New')}
                            </Badge>
                          )}
                        </span>
                        <ChevronRightIcon className="activity-chevron" aria-hidden="true" />
                      </SubmitButton>
                    </form>
                  </li>
                );
              })}
            </ul>
          </div>
        </Card>
      )}
    </>
  );
}
