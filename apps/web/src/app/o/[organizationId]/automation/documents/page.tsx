import {
  DOCUMENT_KINDS,
  DOCUMENT_LANGUAGES,
  DOCUMENT_TITLES,
  fieldLabel,
  fieldsOf,
  renderDocument,
  type DocumentKind,
  type DocumentLanguage,
} from '@ensemus/domain/document-templates';
import Link from 'next/link';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { WorkPicker } from '@/components/work-picker';
import { saveDocumentAction } from '@/server/document-actions';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Document templates');

const LANGUAGE_NAMES: Record<DocumentLanguage, string> = { uz: "O'zbekcha", ru: 'Русский' };

export default async function DocumentsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; kind?: string; language?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const kind = (DOCUMENT_KINDS as readonly string[]).includes(query.kind ?? '')
    ? (query.kind as DocumentKind)
    : 'contract';
  const language = (DOCUMENT_LANGUAGES as readonly string[]).includes(query.language ?? '')
    ? (query.language as DocumentLanguage)
    : 'uz';
  const base = `/o/${organizationId}/automation/documents`;
  const sample = renderDocument(kind, language, {});
  return (
    <>
      <BackLink href={`/o/${organizationId}/clients`}>{t('Clients and projects')}</BackLink>
      <PageHead
        title={t('Document templates')}
        description={t(
          'A contract, an act of completed work or an invoice, in Uzbek or Russian, filled in and saved as a file on a piece of work. Each is a starting draft for you to check; it calculates nothing.',
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      <div className="stack">
        <section className="card fields" aria-labelledby="choose-heading">
          <h2 id="choose-heading">{t('Which document')}</h2>
          <p>
            {DOCUMENT_KINDS.map((k, i) => (
              <span key={k}>
                {i > 0 && ' · '}
                {k === kind ? (
                  <strong>{DOCUMENT_TITLES[k][language]}</strong>
                ) : (
                  <Link href={`${base}?kind=${k}&language=${language}`}>
                    {DOCUMENT_TITLES[k][language]}
                  </Link>
                )}
              </span>
            ))}
          </p>
          <p>
            {DOCUMENT_LANGUAGES.map((l, i) => (
              <span key={l}>
                {i > 0 && ' · '}
                {l === language ? (
                  <strong>{LANGUAGE_NAMES[l]}</strong>
                ) : (
                  <Link href={`${base}?kind=${kind}&language=${l}`}>{LANGUAGE_NAMES[l]}</Link>
                )}
              </span>
            ))}
          </p>
        </section>
        <section className="card fields" aria-labelledby="fill-heading">
          <h2 id="fill-heading">{DOCUMENT_TITLES[kind][language]}</h2>
          <form action={saveDocumentAction.bind(null, organizationId)} className="fields">
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="language" value={language} />
            {fieldsOf(kind).map((field) => (
              <div key={field} className="fields">
                <Label htmlFor={`doc-${field}`}>{fieldLabel(language, field)}</Label>
                <input id={`doc-${field}`} name={field} maxLength={300} />
              </div>
            ))}
            <WorkPicker
              t={t}
              id="doc-work"
              label={t('Save it on this work')}
              database={database}
              context={context}
            />
            <p className="muted">{t('Empty fields are left as blanks to fill by hand.')}</p>
            <div>
              <SubmitButton working={t('Saving')}>{t('Save as a file on the work')}</SubmitButton>
            </div>
          </form>
        </section>
        <section className="card fields" aria-labelledby="preview-heading">
          <h2 id="preview-heading">{t('How it reads')}</h2>
          <pre className="muted">{sample.text}</pre>
        </section>
      </div>
    </>
  );
}
