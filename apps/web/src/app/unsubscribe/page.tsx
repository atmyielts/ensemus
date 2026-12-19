import { NOTIFICATION_TOPIC_LABELS, NOTIFICATION_TOPICS } from '@ensemus/domain/mail';
import { messageText } from '@ensemus/domain/mail-words';
import { ActionLink, Wordmark } from '@/components/ui';
import { getText, titled } from '@/server/language';

export const generateMetadata = titled('Email settings');

export default async function UnsubscribeStatePage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; topic?: string }>;
}) {
  const t = await getText();
  const { state, topic } = await searchParams;
  const known = NOTIFICATION_TOPICS.find((value) => value === topic);
  const done = state === 'done' && known;
  return (
    <main className="centered">
      <Wordmark t={t} />
      <div className="sheet">
        <h1>{t(done ? 'You won’t get these emails any more' : 'That didn’t work')}</h1>
        <p className="lede">
          {done
            ? t(
                'We’ve stopped emailing you about {topic}. You can turn them back on from your notification settings in Ensemus.',
                { topic: messageText(t.language, NOTIFICATION_TOPIC_LABELS[known]) },
              )
            : t(
                'The link may have run out. Choose what we email you from your notification settings in Ensemus instead.',
              )}
        </p>
        <div className="row">
          <ActionLink href="/">{t('Go to Ensemus')}</ActionLink>
        </div>
      </div>
    </main>
  );
}
