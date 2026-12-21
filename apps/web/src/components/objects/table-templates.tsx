import { randomUUID } from 'node:crypto';
import { SubmitButton } from '@/components/submit-button';
import { TABLE_TEMPLATES } from '@/lib/table-templates';
import type { Text } from '@/lib/text';
import { createFromTemplateAction } from '@/server/object-actions';

/** Tables to start from, so the first one takes a press instead of a form (ADR-083). */
export function TableTemplates({ t, organizationId }: { t: Text; organizationId: string }) {
  return (
    <section className="grid gap-3" aria-labelledby="templates-heading">
      <div className="section-intro">
        <h2 id="templates-heading">{t('Start from a ready-made table')}</h2>
        <p>{t('It becomes your own: rename it, and add, change or remove its columns.')}</p>
      </div>
      <ul className="grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-3 p-0">
        {TABLE_TEMPLATES.map((template) => (
          <li
            key={template.id}
            className="grid content-between gap-3 rounded-lg border border-border p-4"
          >
            <div className="grid gap-1">
              <strong>{t(template.name)}</strong>
              <span className="text-muted-foreground">{t(template.about)}</span>
              <small>{template.fields.map((field) => t(field.label)).join(', ')}</small>
            </div>
            <form action={createFromTemplateAction}>
              <input type="hidden" name="organizationId" value={organizationId} />
              <input type="hidden" name="template" value={template.id} />
              <input type="hidden" name="requestKey" value={randomUUID()} />
              <SubmitButton
                className="secondary"
                // It begins with the words on the button, so it can be asked for by what is seen.
                label={`${t('Make this table')}: ${t(template.name)}`}
              >
                {t('Make this table')}
              </SubmitButton>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
