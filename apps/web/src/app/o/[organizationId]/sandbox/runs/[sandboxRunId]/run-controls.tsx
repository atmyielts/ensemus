'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
import { Button } from '@/components/ui/button';
import { useText } from '@/components/words';
import { stopSandboxTrial, type SandboxCancelFormState } from '../../actions';

const initial: SandboxCancelFormState = {};

export function SandboxRunControls({
  organizationId,
  sandboxRunId,
}: {
  organizationId: string;
  sandboxRunId: string;
}) {
  const t = useText('skill-trial-run');
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') router.refresh();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [router]);
  const href = `/o/${organizationId}/sandbox/runs/${sandboxRunId}`;
  const [state, action] = useActionState(
    stopSandboxTrial.bind(null, organizationId, sandboxRunId),
    initial,
    href,
  );
  return (
    <div className="grid gap-3">
      <ErrorNotice code={state.code} message={state.message} />
      {state.requested && <p role="status">{t('Cancellation requested.')}</p>}
      <div className="flex flex-wrap items-start gap-2">
        <Button asChild variant="outline" className="w-full sm:w-auto">
          <a href={href}>{t('Refresh status')}</a>
        </Button>
        {!state.requested && (
          <form action={action} className="w-full sm:w-auto">
            <SubmitButton
              className="w-full sm:w-auto secondary"
              working={t('Requesting cancellation')}
            >
              {t('Cancel trial')}
            </SubmitButton>
          </form>
        )}
      </div>
    </div>
  );
}
