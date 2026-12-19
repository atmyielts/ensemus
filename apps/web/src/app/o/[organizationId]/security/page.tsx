import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import {
  Table,
  TableCaption,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { headers } from 'next/headers';
import Link from 'next/link';
import { getSecurityPolicy, listMemberSecondFactors } from '@ensemus/application/security-policy';
import {
  getDomainGrantAudience,
  getDomainGrantSetting,
} from '@ensemus/application/knowledge/domain-grants';
import { canProduct } from '@ensemus/domain/product-policy';
import { can } from '@ensemus/domain/policy';
import { ActionLink, ErrorNotice, PageHead } from '@/components/ui';
import { SubmitButton } from '@/components/submit-button';
import { DomainSharing } from '@/components/security/domain-sharing';
import { updateSecurityPolicyAction } from '@/server/security-actions';
import { getRuntime } from '@/server/runtime';
import { requireTenant, orNotFound } from '@/server/tenant';
import { getText, titled } from '@/server/language';
export const generateMetadata = titled('Security');
export default async function SecurityPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { actor, context, database } = await requireTenant(organizationId),
    query = await searchParams;
  const policy = await orNotFound(getSecurityPolicy(database, context));
  const enrolled = await getRuntime().mfa.isEnrolled(
    { sessionId: actor.sessionId, userId: actor.userId },
    await headers(),
  );
  const people = can(context.role, 'member.manage')
    ? await orNotFound(listMemberSecondFactors(database, context))
    : null;
  const sharing = canProduct(context.role, 'security_policy.manage')
    ? await Promise.all([
        orNotFound(getDomainGrantSetting(database, context)),
        orNotFound(getDomainGrantAudience(database, context)),
      ])
    : null;
  const notice =
    query.notice === 'name'
      ? t('Your name is saved.')
      : query.notice === 'saved'
        ? t('Security settings saved.')
        : query.notice === 'enrolled'
          ? t('Two-step sign-in is on.')
          : query.notice === 'disabled'
            ? t('Two-step sign-in is off.')
            : query.notice === 'sharing_on'
              ? t('Files shared with your whole company now reach the people listed below.')
              : query.notice === 'sharing_off'
                ? t(
                    'Files shared with your whole company no longer reach anyone here by themselves.',
                  )
                : null;
  return (
    <>
      <PageHead
        title={t('Security')}
        description={t(
          'Keep your own account safe, and choose when your company asks people to confirm it’s really them.',
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {notice && (
        <p className="notice good" role="status">
          {notice}
        </p>
      )}
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="your-sign-in">
            <div className="spread">
              <h2 id="your-sign-in">{t('Your sign-in')}</h2>
              <span className={`badge ${enrolled ? 'done' : 'attention'}`}>
                {enrolled ? t('Two-step sign-in is on') : t('Two-step sign-in is off')}
              </span>
            </div>
            <p className="gap-above-small">
              {enrolled
                ? t(
                    'Signing in asks for a code from your authenticator app, and you have recovery codes for when your phone is not with you.',
                  )
                : t(
                    'Add an authenticator app, so signing in needs a code from your phone as well. It also lets you make sensitive changes. It takes about two minutes.',
                  )}
            </p>
            <div className="gap-above">
              <ActionLink
                variant={enrolled ? 'secondary' : 'primary'}
                href={`/o/${organizationId}/security/two-factor`}
              >
                {enrolled ? t('Manage authenticator app') : t('Set up authenticator app')}
              </ActionLink>
            </div>
          </section>
        </Card>
        <Card asChild>
          <section className="card" aria-labelledby="your-details">
            <h2 id="your-details">{t('Your details')}</h2>
            <dl className="facts gap-above-small">
              <dt>{t('Name', undefined, 'person')}</dt>
              <dd>
                {actor.name}{' '}
                <Link
                  href={`/o/${organizationId}/security/name`}
                  aria-label={t('Change your name')}
                >
                  {t('Change')}
                </Link>
              </dd>
              <dt>{t('Email address')}</dt>
              <dd>
                {actor.email}{' '}
                <Link
                  href={`/o/${organizationId}/security/email`}
                  aria-label={t('Change your email address')}
                >
                  {t('Change')}
                </Link>
              </dd>
              <dt>{t('Password')}</dt>
              <dd>
                <Link
                  href={`/o/${organizationId}/security/password`}
                  aria-label={t('Change your password')}
                >
                  {t('Change')}
                </Link>
              </dd>
            </dl>
          </section>
        </Card>
        {canProduct(context.role, 'sso.manage') && (
          <Card asChild>
            <section className="card" aria-labelledby="company-sign-in">
              <h2 id="company-sign-in">{t('Company sign-in')}</h2>
              <p>
                {t(
                  'Let people sign in through your company’s own sign-in service, and let it add and remove people for you.',
                )}
              </p>
              <div className="gap-above">
                <ActionLink variant="secondary" href={`/o/${organizationId}/security/sso`}>
                  {t('Manage company sign-in')}
                </ActionLink>
              </div>
            </section>
          </Card>
        )}
        <Card asChild>
          <section className="card" aria-labelledby="confirmation-rules">
            <h2 id="confirmation-rules">{t('Company confirmation rules')}</h2>
            <p>
              {t.parts(
                'Sensitive changes always ask for a recent code. {administration} A confirmation lasts {time}.',
                {
                  administration: policy.mfaForAdministration
                    ? t(
                        'Your company also asks when someone manages people, connections and company settings.',
                      )
                    : t(
                        'Your company does not yet ask when someone manages people, connections and company settings.',
                      ),
                  time:
                    policy.mfaMaxAgeSeconds % 60 === 0
                      ? t.count(policy.mfaMaxAgeSeconds / 60, '{count} minutes', '{count} minutes')
                      : t.count(policy.mfaMaxAgeSeconds, '{count} seconds', '{count} seconds'),
                },
              )}
            </p>
            {canProduct(context.role, 'security_policy.manage') ? (
              <form
                className="fields gap-above"
                action={updateSecurityPolicyAction.bind(null, organizationId)}
              >
                <input type="hidden" name="version" value={policy.version} />
                <Label className="choice">
                  <input
                    name="mfaForAdministration"
                    type="checkbox"
                    defaultChecked={policy.mfaForAdministration}
                  />
                  <strong>{t('Also require a recent code for administration')}</strong>
                  <small>
                    {t('When someone manages people, connections or company settings.')}
                  </small>
                </Label>
                <Label>
                  {t('Ask for another code after')}
                  <NativeSelect name="mfaMaxAgeSeconds" defaultValue={policy.mfaMaxAgeSeconds}>
                    {![60, 300, 600, 900, 1800, 3600].includes(policy.mfaMaxAgeSeconds) && (
                      <option value={policy.mfaMaxAgeSeconds}>
                        {t('Current: {time}', {
                          time: t.count(
                            policy.mfaMaxAgeSeconds,
                            '{count} seconds',
                            '{count} seconds',
                          ),
                        })}
                      </option>
                    )}
                    {[60, 300, 600, 900, 1800, 3600].map((seconds) => (
                      <option key={seconds} value={seconds}>
                        {t.count(seconds / 60, '{count} minute', '{count} minutes')}
                      </option>
                    ))}
                  </NativeSelect>
                </Label>
                <p className="muted">{t('A shorter time asks for codes more often.')}</p>
                <input type="hidden" name="ssoEnforcement" value={policy.ssoEnforcement} />
                <div>
                  <SubmitButton working={t('Saving')}>{t('Save security settings')}</SubmitButton>
                </div>
              </form>
            ) : (
              <p className="muted gap-above-small">
                {t('A company owner can change these rules.')}
              </p>
            )}
          </section>
        </Card>
        {sharing && (
          <DomainSharing
            t={t}
            organizationId={organizationId}
            setting={sharing[0]}
            audience={sharing[1]}
          />
        )}
        {people && (
          <Card asChild>
            <section className="card" aria-labelledby="people-setup">
              <h2 id="people-setup">{t('Who has set up an authenticator app')}</h2>
              <p className="muted">
                {t(
                  'Only whether each person has set one up is shown here. Their keys and recovery codes stay private.',
                )}
              </p>
              <div className="table-wrap row-titled gap-above">
                <Table>
                  <TableCaption className="visually-hidden">
                    {t('Active members’ authenticator app status')}
                  </TableCaption>
                  <TableHeader>
                    <TableRow>
                      <TableHead scope="col">{t('Person')}</TableHead>
                      <TableHead scope="col">{t('Authenticator app')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {people.map((person) => (
                      <TableRow key={person.membershipId}>
                        <TableHead scope="row">{person.name}</TableHead>
                        <TableCell>
                          <span className={`badge ${person.enrolled ? 'done' : ''}`}>
                            {person.enrolled ? t('Set up') : t('Not set up')}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </section>
          </Card>
        )}
      </div>
    </>
  );
}
