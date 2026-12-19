// Small animated scenes of the product, drawn in HTML and CSS: no images, no scripts. Each loops gently; with
// reduced motion each shows its finished state, still. They are decorative, so screen readers skip them and
// read the card's title and line instead.
import type { CSSProperties, ReactNode } from 'react';
import type { SiteText } from '@/lib/marketing/i18n';
import { showcaseOf, type ShowcaseId } from '@/lib/marketing/showcase';
import { siteLanguage } from '@/server/marketing';

function Check() {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" fill="none" aria-hidden="true">
      <path
        d="m3.5 8.5 3 3 6-7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Pointer() {
  return (
    <svg className="mk-v-pointer" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 2.8 20.6 9.6c.9.4.8 1.7-.1 1.9l-7 1.7-2.6 6.9c-.3.9-1.6.9-1.9 0L2.8 4.1c-.3-.8.4-1.6 1.2-1.3Z"
        fill="#16151c"
        stroke="#fff"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function Spark() {
  return (
    <span className="mk-v-spark" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="12" height="12">
        <path
          d="M8 1.5c.4 3.3 1.9 4.9 5.2 5.3v.4c-3.3.4-4.8 2-5.2 5.3h-.4c-.4-3.3-2-4.9-5.3-5.3v-.4c3.3-.4 4.9-2 5.3-5.3Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

function Ask({ t }: { t: SiteText }) {
  return (
    <div className="mk-v mk-v-ask">
      <div className="mk-v-bubble">{t('Draft a brief for the spring campaign')}</div>
      <div className="mk-v-reply">
        <Spark />
        <div className="mk-v-typing">
          <i />
          <i />
          <i />
        </div>
        <div className="mk-v-file">
          <span className="mk-v-doc" />
          <span>
            <b>{t('Campaign brief')}</b>
            <small>{t('Saved to the work’s files')}</small>
          </span>
        </div>
      </div>
      <div className="mk-v-composer">
        <span>{t('Tell an assistant what you need')}</span>
        <span className="mk-v-send" />
      </div>
    </div>
  );
}

function Own({ t }: { t: SiteText }) {
  return (
    <div className="mk-v mk-v-own">
      <div className="mk-v-sheet">
        <div className="mk-v-row mk-v-head">
          <b>{t('Supplier review')}</b>
          <span className="mk-v-status">
            <em>{t('Not started')}</em>
            <em>{t('In progress')}</em>
            <em>{t('Done')}</em>
          </span>
        </div>
        <div className="mk-v-owner">
          <span className="mk-v-avatar">AK</span>
          <span>
            <small>{t('Owner')}</small>
            <b>Aziza K.</b>
          </span>
        </div>
        <div className="mk-v-bar">
          <span />
        </div>
        <div className="mk-v-row mk-v-meta">
          <span className="mk-v-faces">
            <i />
            <i />
            <i />
          </span>
          <small>{t('3 people can see this')}</small>
        </div>
      </div>
    </div>
  );
}

function Approve({ t }: { t: SiteText }) {
  return (
    <div className="mk-v mk-v-approve">
      <div className="mk-v-sheet">
        <small className="mk-v-label">{t('Waiting for your approval')}</small>
        <b className="mk-v-title">{t('Send the spring campaign email')}</b>
        <div className="mk-v-asker">
          <Spark />
          <span>{t('Asked by the Planner assistant')}</span>
        </div>
        <div className="mk-v-decide">
          <div className="mk-v-actions">
            <span className="mk-v-btn">{t('Turn down')}</span>
            <span className="mk-v-btn mk-v-btn-go">{t('Approve', 'button')}</span>
          </div>
          <div className="mk-v-stamp">
            <Check />
            {t('Approved by you')}
          </div>
        </div>
        <Pointer />
      </div>
    </div>
  );
}

const STEPS = ['Read the work', 'Drafted the brief', 'Waited for approval', 'Saved to files'];

function Record({ t }: { t: SiteText }) {
  return (
    <div className="mk-v mk-v-record">
      <div className="mk-v-sheet">
        <small className="mk-v-label">{t('Assistant run')}</small>
        <ol className="mk-v-steps">
          {STEPS.map((step, index) => (
            <li key={step} style={{ '--i': index } as CSSProperties}>
              <span className="mk-v-dot">
                <Check />
              </span>
              {t(step)}
            </li>
          ))}
        </ol>
        <div className="mk-v-row mk-v-meta">
          <small>{t('Finished')}</small>
          <small>{t('Cost recorded')}</small>
        </div>
      </div>
    </div>
  );
}

function Meet({ t }: { t: SiteText }) {
  return (
    <div className="mk-v mk-v-meet">
      <div className="mk-v-sheet mk-v-notes">
        <small className="mk-v-label">{t('Meeting notes')}</small>
        <span className="mk-v-line" />
        <span className="mk-v-line mk-v-mark" />
        <span className="mk-v-line" />
        <span className="mk-v-line mk-v-short" />
      </div>
      <div className="mk-v-suggest">
        <Spark />
        <span>
          <small>{t('Suggested work')}</small>
          <b>{t('Update the price list')}</b>
        </span>
        <span className="mk-v-mini">{t('Create work')}</span>
      </div>
    </div>
  );
}

const SCENES: Record<ShowcaseId, (props: { t: SiteText }) => ReactNode> = {
  ask: Ask,
  own: Own,
  approve: Approve,
  record: Record,
  meet: Meet,
};

export async function Vignette({ id }: { id: ShowcaseId }) {
  const { t } = await siteLanguage();
  const Scene = SCENES[id];
  return (
    <div className="mk-v-stage" aria-hidden="true">
      <Scene t={t} />
    </div>
  );
}

/** A colourful card with a title, a line and its scene: the landing's fan, and elsewhere. */
export async function ShowcaseCard({ id, cta }: { id: ShowcaseId; cta?: ReactNode }) {
  const { t } = await siteLanguage();
  const item = showcaseOf(id);
  const [c1, c2, c3, c4] = item.palette;
  const style = {
    '--card-a': item.card[0],
    '--card-b': item.card[1],
    '--c1': c1,
    '--c2': c2,
    '--c3': c3,
    '--c4': c4,
  } as CSSProperties;
  return (
    <article className="mk-card" style={style}>
      <div className="mk-card-title">
        <h3>{t(item.title)}</h3>
        <span>{t(item.line)}</span>
        {cta && <div className="mk-card-cta">{cta}</div>}
      </div>
      <Vignette id={id} />
    </article>
  );
}

/** A scene on its own card, in the scene's colours: beside a page's title, a feature or a call to action. */
export function SceneCard({ id, className = '' }: { id: ShowcaseId; className?: string }) {
  const item = showcaseOf(id);
  const [c1, c2, c3, c4] = item.palette;
  const style = { '--c1': c1, '--c2': c2, '--c3': c3, '--c4': c4 } as CSSProperties;
  return (
    <div className={`mk-scene ${className}`.trim()} style={style}>
      <Vignette id={id} />
    </div>
  );
}
