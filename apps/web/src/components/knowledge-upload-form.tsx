'use client';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';

import { useActionState, useEffect, useId, useRef, useState } from 'react';
import type { Classification } from '@ensemus/domain/policy';
import { KNOWLEDGE_FILE_ACCEPT } from '@/lib/knowledge-files';
import type { KnowledgeFormState } from '@/lib/knowledge-form-state';
import { sourceSharingChoiceAllowed } from '@/lib/knowledge-source-view';
import { uploadKnowledgeAction } from '@/server/knowledge-actions';
import { DescribedChoices, KNOWLEDGE_CLASSES, type DescribedChoice } from './knowledge-view';
import { SubmitButton } from './submit-button';
import { ErrorNotice } from './ui';
import { useText } from './words';

/** The server enforces the same class/principal rules. A sensitivity change requires a new explicit
 * sharing choice when the old one becomes ineligible; it never silently drops a promised grant.
 * The page writes the levels, the file help and every sharing choice in the person's language. */
export function KnowledgeUploadForm({
  organizationId,
  requestKey,
  levels,
  fileHelp,
  sharingChoices,
}: {
  organizationId: string;
  requestKey: string;
  levels: readonly DescribedChoice[];
  fileHelp: string;
  /** Everyone the document could be shared with at its most open level. The form keeps those its level allows. */
  sharingChoices: readonly { value: string; label: string }[];
}) {
  const t = useText('knowledge-upload');
  const [state, action] = useActionState<KnowledgeFormState, FormData>(uploadKnowledgeAction, {});
  const [classification, setClassification] = useState<Classification>(() =>
    KNOWLEDGE_CLASSES.some((option) => option.value === state.values?.classification)
      ? (state.values!.classification as Classification)
      : 'restricted',
  );
  const [sharing, setSharing] = useState(() => state.values?.sharing ?? 'private'),
    [title, setTitle] = useState(() => state.values?.title ?? '');
  const prefix = useId(),
    notice = useRef<HTMLDivElement>(null),
    choices = sharingChoices.filter((choice) =>
      sourceSharingChoiceAllowed(classification, choice.value),
    ),
    selected = choices.some((choice) => choice.value === sharing) ? sharing : '';
  useEffect(() => {
    if (state.code) notice.current?.focus();
  }, [state]);
  return (
    <>
      <div className="form-width form-notice" tabIndex={-1} ref={notice}>
        <ErrorNotice code={state.code} message={state.message} />
      </div>
      <form className="card fields" action={action}>
        <input type="hidden" name="organizationId" value={organizationId} />
        <input type="hidden" name="requestKey" value={state.values?.requestKey ?? requestKey} />
        <Label htmlFor={prefix + '-file'}>
          <span id={prefix + '-file-label'}>{t('Document')}</span>
          <small id={prefix + '-file-help'}>
            {fileHelp} {t('If saving fails, choose the file again.')}
          </small>
          <input
            id={prefix + '-file'}
            name="file"
            type="file"
            aria-labelledby={prefix + '-file-label'}
            aria-describedby={prefix + '-file-help'}
            accept={KNOWLEDGE_FILE_ACCEPT}
            required
          />
        </Label>
        <Label htmlFor={prefix + '-title'}>
          <span id={prefix + '-title-label'}>{t('Source name')}</span>
          <small id={prefix + '-title-help'}>
            {t('The name people will see in search results and answers.')}
          </small>
          <Input
            id={prefix + '-title'}
            name="title"
            aria-labelledby={prefix + '-title-label'}
            aria-describedby={prefix + '-title-help'}
            required
            maxLength={512}
            value={title}
            onChange={(event) => setTitle(event.currentTarget.value)}
          />
        </Label>
        <div className="form-section">
          <DescribedChoices
            id={prefix + '-class'}
            name="classification"
            legend={t('Who can see this')}
            help={t('Choose the level of the most private thing in the document.')}
            options={levels}
            value={classification}
            onChange={(next) => {
              setClassification(next as Classification);
              if (!sourceSharingChoiceAllowed(next as Classification, sharing)) setSharing('');
            }}
          />
          <Label htmlFor={prefix + '-sharing'}>
            <span id={prefix + '-sharing-label'}>{t('Share with')}</span>
            <small id={prefix + '-sharing-help'}>
              {!selected && `${t('Choose someone this level allows.')} `}
              {t('You can always read it yourself, and you can add more people after it is saved.')}
            </small>
            <NativeSelect
              id={prefix + '-sharing'}
              name="sharing"
              aria-labelledby={prefix + '-sharing-label'}
              aria-describedby={prefix + '-sharing-help'}
              required
              value={selected}
              onChange={(event) => setSharing(event.currentTarget.value)}
            >
              <option value="">{t('Choose who can read this source')}</option>
              {choices.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          </Label>
          <noscript>
            <p className="notice">
              {t(
                'To share with a team without JavaScript, add the document first, then use Source access on its page. Restricted documents can only be shared with people you name.',
              )}
            </p>
          </noscript>
        </div>
        <div className="row">
          <SubmitButton>{t('Add source')}</SubmitButton>
        </div>
      </form>
    </>
  );
}
