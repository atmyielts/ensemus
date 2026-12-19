import type {
  DomainGrantAudience,
  DomainGrantSetting,
} from '@ensemus/application/knowledge/domain-grants';
import { ConfirmForm } from '@/components/confirm-form';
import { Card } from '@/components/ui/card';
import { ActionLink, Empty } from '@/components/ui';
import { updateDomainSharingAction } from '@/server/security-actions';
import { type Text } from '@/lib/text';

/**
 * Whether "everyone at the company" in Google Drive or Microsoft 365 means everyone here. It names the
 * people before it is turned on, because turning it on is what lets them read.
 */
export function DomainSharing({
  t,
  organizationId,
  setting,
  audience,
}: {
  t: Text;
  organizationId: string;
  setting: DomainGrantSetting;
  audience: DomainGrantAudience;
}) {
  const { domains, people } = audience;
  const addresses = t.list(domains.map((domain) => `@${domain}`));
  const count = t.count(people.length, '1 person', '{count} people');
  return (
    <Card asChild>
      <section className="card" aria-labelledby="domain-sharing">
        <div className="spread">
          <h2 id="domain-sharing">{t('Files shared with your whole company')}</h2>
          <span className={`badge ${setting.enabled ? 'done' : ''}`}>
            {setting.enabled ? t('On') : t('Off')}
          </span>
        </div>
        <p className="gap-above-small">
          {t.parts(
            'In Google Drive or Microsoft 365, a file can be shared with everyone at your company’s web address. {detail} Only files marked Public or Internal are included, never Confidential or Restricted ones, and never files open to anyone with a link.',
            {
              detail: setting.enabled
                ? t('Here, such a file can be found and read by the people below.')
                : t('Here, such a file reaches nobody by itself until you turn this on.'),
            },
          )}
        </p>
        {domains.length === 0 ? (
          <div className="gap-above">
            <Empty
              title={t('Confirm your company’s web address first')}
              action={
                <ActionLink variant="secondary" href={`/o/${organizationId}/security/sso`}>
                  {t('Set up company sign-in')}
                </ActionLink>
              }
            >
              {setting.enabled ? `${t('This is on, but it reaches nobody.')} ` : ''}
              {t(
                'Ensemus needs to know which email addresses belong to your company. That is confirmed as part of company sign-in.',
              )}
            </Empty>
          </div>
        ) : (
          <details className="gap-above">
            <summary>
              {setting.enabled
                ? t('Who can read these files')
                : t('Who would be able to read these files')}
              : {count}
            </summary>
            <p className="muted gap-above-small">
              {t.parts(
                'Everyone here with a confirmed email address at {addresses}. Anyone who joins later with such an address is included too.',
                { addresses },
              )}
            </p>
            {people.length === 0 ? (
              <p>{t('Nobody here has a confirmed address there yet.')}</p>
            ) : (
              <ul>
                {people.map((person) => (
                  <li key={person.membershipId}>{person.name}</li>
                ))}
              </ul>
            )}
          </details>
        )}
        {(setting.enabled || domains.length > 0) && (
          <div className="gap-above">
            <ConfirmForm
              action={updateDomainSharingAction.bind(null, organizationId)}
              summary={setting.enabled ? t('Turn this off') : t('Turn this on')}
              summaryLabel={
                setting.enabled
                  ? t('Turn off files shared with your whole company')
                  : t('Turn on files shared with your whole company')
              }
              consequence={
                setting.enabled
                  ? t(
                      'I understand these files stop being readable here for anyone who was not given them in another way.',
                    )
                  : t(
                      'I understand that {count} with an address at {addresses}, and anyone who joins with one later, will be able to read these files here.',
                      { count, addresses },
                    )
              }
              confirmLabel={setting.enabled ? t('Turn off') : t('Turn on')}
              fields={
                <>
                  <input type="hidden" name="version" value={setting.version} />
                  <input type="hidden" name="enabled" value={setting.enabled ? 'off' : 'on'} />
                </>
              }
            />
          </div>
        )}
      </section>
    </Card>
  );
}
