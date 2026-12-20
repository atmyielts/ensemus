import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import type { ModelProfileView } from '@ensemus/contracts/ai';
import type { ReactNode } from 'react';
import type { Text } from '@/lib/text';
import { CAPABILITY_LABEL, CLASS_LABEL, PURPOSE_LABEL, RETENTION_LABEL } from './model-form';

function Choices({
  t,
  legend,
  help,
  name,
  labels,
  chosen,
}: {
  t: Text;
  legend: string;
  help?: string;
  name: string;
  labels: Record<string, string>;
  chosen: readonly string[];
}) {
  return (
    <fieldset className="group">
      <legend>{legend}</legend>
      {help && <small className="muted">{help}</small>}
      <div className="option-grid">
        {Object.entries(labels).map(([value, label]) => (
          <Label className="check" key={value}>
            <input
              type="checkbox"
              name={name}
              value={value}
              defaultChecked={chosen.includes(value)}
            />
            {t(label)}
          </Label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * What a new profile and an edit have in common. `text` is how a text field is drawn, because a new
 * profile's fields keep what was typed across a refusal and an edit's start from the saved values.
 */
export function ProfileFields({
  t,
  profile,
  others,
  text,
}: {
  t: Text;
  profile: ModelProfileView | null;
  others: readonly { id: string; alias: string }[];
  text: (field: {
    name: string;
    defaultValue: string;
    required?: boolean;
    maxLength: number;
    type?: string;
    inputMode?: 'numeric';
    placeholder?: string;
  }) => ReactNode;
}) {
  return (
    <>
      <Label>
        {t('Name people will see')}
        {text({
          name: 'alias',
          defaultValue: profile?.alias ?? '',
          required: true,
          maxLength: 80,
        })}
      </Label>
      <Label>
        {t('Model name at the provider')}
        {text({
          name: 'modelId',
          defaultValue: profile?.model_id ?? '',
          required: true,
          maxLength: 200,
        })}
      </Label>
      <Label>
        {t('Address')}
        {text({
          name: 'endpointUrl',
          defaultValue: profile?.endpoint_url ?? '',
          required: profile !== null,
          maxLength: 500,
          type: 'url',
        })}
        <small>
          {profile
            ? t(
                'Changing this removes the key and sends the model back to be tested, because a key is only ever good for the address it was given for.',
              )
            : t(
                'Leave this empty for OpenAI, Anthropic and Google Gemini. For any other, use the address your provider or your own team gave you.',
              )}
        </small>
      </Label>
      <Label>
        {t('Region (optional)')}
        {text({ name: 'region', defaultValue: profile?.region ?? '', maxLength: 64 })}
        <small>
          {t(
            'Where the provider processes what it is sent, such as eu or us-east-1. A provider outside your company needs one before it can be sent internal information.',
          )}
        </small>
      </Label>
      <section className="form-section" aria-labelledby="model-limits">
        <h3 id="model-limits">{t('Limits', undefined, 'model')}</h3>
        <p className="muted">
          {t(
            'Measured in tokens, the pieces of text a model reads and writes. A token is roughly three-quarters of a word. The model’s own documentation gives these numbers.',
          )}
        </p>
        <Label>
          {t('Longest input, in tokens')}
          {text({
            name: 'maxInputTokens',
            defaultValue: profile ? String(profile.limits.max_input_tokens) : '',
            required: true,
            maxLength: 10,
            inputMode: 'numeric',
          })}
        </Label>
        <Label>
          {t('Longest answer, in tokens')}
          {text({
            name: 'maxOutputTokens',
            defaultValue: profile ? String(profile.limits.max_output_tokens) : '',
            required: true,
            maxLength: 10,
            inputMode: 'numeric',
          })}
        </Label>
      </section>
      <section className="form-section" aria-labelledby="model-uses">
        <h3 id="model-uses">{t('Uses and access')}</h3>
        <Choices
          t={t}
          legend={t('What it can do')}
          name="capabilities"
          labels={CAPABILITY_LABEL}
          chosen={profile?.capabilities ?? ['text']}
        />
        <Choices
          t={t}
          legend={t('What it may be sent, by who can see it')}
          help={t(
            'Work marked with a level you leave clear is never sent to this model. Assistants need Internal at least.',
          )}
          name="allowedClasses"
          labels={CLASS_LABEL}
          chosen={profile?.allowed_classes ?? ['public']}
        />
        <Choices
          t={t}
          legend={t('What it may be used for')}
          help={t('Assistants need “Working things out”.')}
          name="allowedPurposes"
          labels={PURPOSE_LABEL}
          chosen={profile?.allowed_purposes ?? []}
        />
      </section>
      <section className="form-section" aria-labelledby="model-terms">
        <h3 id="model-terms">{t('How they keep your data')}</h3>
        <Label>
          {t('What is known about how they keep data')}
          <NativeSelect
            name="retentionBasis"
            defaultValue={profile?.retention_basis ?? 'unreviewed'}
          >
            {Object.entries(RETENTION_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {t(label)}
              </option>
            ))}
          </NativeSelect>
        </Label>
        <Label>
          {t('Where their terms are recorded (optional)')}
          {text({ name: 'contractRef', defaultValue: profile?.contract_ref ?? '', maxLength: 200 })}
          <small>{t('Without this, confidential work is never sent to this model.')}</small>
        </Label>
      </section>
      {others.length > 0 && (
        <section className="form-section" aria-labelledby="model-fallback">
          <h3 id="model-fallback">{t('When it is unavailable')}</h3>
          <fieldset className="group">
            <legend>
              {t('If this model is unavailable, try these (off unless you choose one)')}
            </legend>
            <div className="option-grid">
              {others.map((other) => (
                <Label className="check" key={other.id}>
                  <input
                    type="checkbox"
                    name="fallback"
                    value={other.id}
                    defaultChecked={profile?.fallback_profile_ids.includes(other.id) ?? false}
                  />
                  {other.alias}
                </Label>
              ))}
            </div>
          </fieldset>
        </section>
      )}
    </>
  );
}
