// What still stands between a model and an assistant using it, in words. Pure, so each sentence is checked in a
// unit test. It only explains: the worker decides again, by the same rules, before anything is sent.
import type { ModelProfileView } from '@ensemus/contracts/ai';
import { AGENT_TURN_PURPOSE, isHostedProviderKind, type ProviderKind } from '@ensemus/domain/ai';
import { ENGLISH, type Text } from '../../../../../lib/text';
import { PROVIDER_LABEL, PURPOSE_LABEL } from './model-form';

/** Who can do it: anyone who manages models here, or the person who runs this Ensemus installation. */
export type MissingPart = { who: 'you' | 'installer'; text: string };

export function whatIsMissing(
  profile: ModelProfileView,
  site: { keysAllowed: boolean; hasRoute: boolean; hasPrice: boolean },
  t: Text = ENGLISH,
): MissingPart[] {
  const kind = profile.provider_kind as ProviderKind;
  // A provider's own name, or nothing when the address is one only the company knows.
  const provider = isHostedProviderKind(kind) ? PROVIDER_LABEL[kind] : undefined;
  const missing: MissingPart[] = [];
  const you = (text: string) => missing.push({ who: 'you', text });
  const installer = (text: string) => missing.push({ who: 'installer', text });
  const onTheInternet = kind !== 'local_openai_compatible';

  if (!site.keysAllowed)
    installer(
      t(
        'Saving keys for models outside your company is turned off. The person who set up Ensemus for your company turns it on, once they are happy with how keys are protected.',
      ),
    );
  if (onTheInternet && !site.hasRoute)
    installer(
      provider
        ? t(
            'Ensemus has no way out to {provider} from here yet, so a test will not get an answer. The person who set up Ensemus for your company can open one, for {provider} alone.',
            { provider },
          )
        : t(
            'Ensemus has no way out to this provider from here yet, so a test will not get an answer. The person who set up Ensemus for your company can open one, for this provider alone.',
          ),
    );
  if (onTheInternet && site.keysAllowed && !profile.has_credential)
    you(t('It has no key. Add the one your provider gave you, under Key.'));
  if (!site.hasPrice)
    you(t('It has no prices, so spending could not be measured. Add them under What it costs.'));
  if (!profile.allowed_classes.includes('internal'))
    you(
      t(
        'It may only be sent public information. An assistant’s work is internal at least, so tick Internal under Details.',
      ),
    );
  else if (onTheInternet && !profile.region)
    you(
      t(
        'It has no region. Internal information only goes to a provider whose region is recorded, so fill in Region under Details.',
      ),
    );
  if (!profile.allowed_purposes.includes(AGENT_TURN_PURPOSE))
    you(
      t('It is not allowed to do an assistant’s work. Tick “{purpose}” under Details.', {
        purpose: t(PURPOSE_LABEL[AGENT_TURN_PURPOSE] ?? AGENT_TURN_PURPOSE),
      }),
    );
  return missing;
}
