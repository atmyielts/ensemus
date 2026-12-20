import { CodeFields, FactorError } from './code-fields';
import { SubmitButton } from '../submit-button';
import { ENGLISH, type Text } from '@/lib/text';

/** Each server page supplies its own already-bound action and admission policy. */
export function IdentityConfirmationForm({
  t = ENGLISH,
  action,
  next,
  error,
}: {
  t?: Text;
  action: (form: FormData) => Promise<void>;
  next: string;
  error?: string | undefined;
}) {
  return (
    <>
      <FactorError code={error} t={t} />
      <form className="fields" action={action}>
        <input type="hidden" name="next" value={next} />
        <CodeFields t={t} />
        <div>
          <SubmitButton working={t('Confirming')}>{t('Confirm and continue')}</SubmitButton>
        </div>
      </form>
    </>
  );
}
