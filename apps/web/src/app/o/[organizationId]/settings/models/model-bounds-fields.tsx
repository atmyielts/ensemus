import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ENGLISH, type Text } from '@/lib/text';

/** Shared native form for both authority requests. Every spending ceiling is entered explicitly. */
export function ModelBoundsFields({
  qualification = false,
  t = ENGLISH,
}: {
  qualification?: boolean;
  t?: Text;
}) {
  return (
    <fieldset className="fields">
      <legend>{t('Spending and execution limits')}</legend>
      <p className="muted">
        {t(
          'Limits apply to each job and remain subject to the organization budget and model policy. One US dollar is 1,000,000 micro-USD.',
        )}
      </p>
      <Label>
        {t('Maximum calls')}
        <Input
          name="maxCalls"
          type="number"
          required
          min="1"
          max="1000"
          {...(qualification ? { value: 1, readOnly: true } : {})}
        />
      </Label>
      <Label>
        {t('Maximum input tokens per call')}
        <Input name="maxInputTokens" type="number" required min="1" max="2147483647" />
      </Label>
      <Label>
        {t('Maximum output tokens per call')}
        <Input name="maxOutputTokens" type="number" required min="1" max="2147483647" />
      </Label>
      <Label>
        {t('Maximum total tokens per job')}
        <Input name="maxTotalTokens" type="number" required min="1" max="9007199254740991" />
      </Label>
      <Label>
        {t('Maximum cost per job (micro-USD)')}
        <Input name="maxCostMicros" type="number" required min="0" max="9007199254740991" />
      </Label>
      <Label>
        {t('Time limit per job (seconds)')}
        <Input name="timeoutSeconds" type="number" required min="1" max="86400" />
      </Label>
    </fieldset>
  );
}
