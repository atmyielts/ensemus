'use client';

import { useActionState } from 'react';
import { SKILL_BUNDLE_MEDIA_TYPE } from '@ensemus/domain/skill';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useText } from '@/components/words';
import { uploadSkillBundleAction, type UploadFormState } from './actions';

const INITIAL: UploadFormState = {};

export function SkillBundleForm({
  organizationId,
  packageId,
}: {
  organizationId: string;
  packageId: string;
}) {
  const t = useText('skill-bundle');
  const [state, action] = useActionState(
    uploadSkillBundleAction,
    INITIAL,
    `/o/${organizationId}/skills/${packageId}`,
  );
  return (
    <form action={action} className="fields">
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="packageId" value={packageId} />
      <ErrorNotice code={state.code} message={state.message} />
      {state.stepUp && <a href={state.stepUp}>{t('Verify your identity')}</a>}
      <Label htmlFor="skill-bundle">{t('Signed skill bundle')}</Label>
      <Input
        id="skill-bundle"
        name="bundle"
        type="file"
        accept={`.json,${SKILL_BUNDLE_MEDIA_TYPE}`}
        aria-describedby="skill-bundle-limit"
        required
        className="h-auto max-w-sm px-0 py-0 file:mr-2.5 file:h-9 file:items-center file:rounded-none file:border-r file:border-input file:bg-muted file:px-3 file:py-0 file:align-middle"
      />
      <small id="skill-bundle-limit">{t('Up to 8 MiB. Verification starts after upload.')}</small>
      <div className="row">
        <SubmitButton working={t('Uploading bundle')}>{t('Upload bundle')}</SubmitButton>
      </div>
    </form>
  );
}
