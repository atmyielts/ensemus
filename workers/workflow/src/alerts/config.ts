// The alert worker's settings (ADR-044). Telegram and phones are each on only when all of their settings
// are given. A malformed one stops the worker at start with the setting's name, never its value.
import { ConfigError, readSecret } from '@ensemus/config';
import { parseAlertRoutes, type AlertRoutes } from './routed-fetch';
import type { SpeechConfig } from './speech';
import type { VapidKeys } from './web-push';

export type AlertConfig = {
  publicUrl: string;
  telegramToken: string | null;
  push: VapidKeys | null;
  /** The service that turns a voice message into words (ADR-079 D7). Null where none is set up. */
  speech: SpeechConfig | null;
  /** One gateway per outside host. `direct` is for a developer's machine only. */
  routes: AlertRoutes | 'direct';
};

/** A channel an operator does not use has `off` in its file, since a mounted secret cannot be empty. */
function optionalSecret(env: NodeJS.ProcessEnv, name: string): string | null {
  if (!env[name] && !env[`${name}_FILE`]) return null;
  const value = readSecret(name, env);
  return value === 'off' ? null : value;
}

/** All of it or none of it: an address with no key, or with no way out, stops the worker at start. */
function loadSpeech(env: NodeJS.ProcessEnv, routes: AlertRoutes | 'direct'): SpeechConfig | null {
  const key = optionalSecret(env, 'ENSEMUS_SPEECH_KEY');
  const address = env.ENSEMUS_SPEECH_URL?.trim();
  const model = env.ENSEMUS_SPEECH_MODEL?.trim();
  if (!key && !address && !model) return null;
  if (!key || !/^[\x21-\x7e]{8,512}$/.test(key))
    throw new ConfigError('Invalid setting ENSEMUS_SPEECH_KEY');
  if (!model || !/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,99}$/.test(model))
    throw new ConfigError('Invalid setting ENSEMUS_SPEECH_MODEL');
  let url: URL;
  try {
    url = new URL(address ?? '');
  } catch {
    throw new ConfigError('Invalid setting ENSEMUS_SPEECH_URL');
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
    throw new ConfigError('Invalid setting ENSEMUS_SPEECH_URL');
  if (routes !== 'direct' && !routes.has(url.hostname))
    throw new ConfigError('Invalid setting ENSEMUS_ALERT_ROUTES');
  return { url: url.toString(), key, model };
}

export function loadAlertConfig(env: NodeJS.ProcessEnv = process.env): AlertConfig {
  let publicUrl: URL;
  try {
    publicUrl = new URL(env.ENSEMUS_PUBLIC_URL?.trim() ?? '');
  } catch {
    throw new ConfigError('Invalid setting ENSEMUS_PUBLIC_URL');
  }
  if (!['https:', 'http:'].includes(publicUrl.protocol) || publicUrl.pathname !== '/')
    throw new ConfigError('Invalid setting ENSEMUS_PUBLIC_URL');

  const telegramToken = optionalSecret(env, 'ENSEMUS_TELEGRAM_BOT_TOKEN');
  if (telegramToken !== null && !/^[0-9]{1,20}:[A-Za-z0-9_-]{30,64}$/.test(telegramToken))
    throw new ConfigError('Invalid setting ENSEMUS_TELEGRAM_BOT_TOKEN');

  const privateKey = optionalSecret(env, 'ENSEMUS_WEB_PUSH_PRIVATE_KEY');
  const publicKey = env.ENSEMUS_WEB_PUSH_PUBLIC_KEY?.trim();
  const subject = env.ENSEMUS_WEB_PUSH_SUBJECT?.trim();
  let push: VapidKeys | null = null;
  if (privateKey || publicKey || subject) {
    if (!privateKey || !/^[A-Za-z0-9_-]{43}$/.test(privateKey))
      throw new ConfigError('Invalid setting ENSEMUS_WEB_PUSH_PRIVATE_KEY');
    if (!publicKey || !/^B[A-Za-z0-9_-]{86}$/.test(publicKey))
      throw new ConfigError('Invalid setting ENSEMUS_WEB_PUSH_PUBLIC_KEY');
    if (!subject || !/^(mailto:[^\s]{3,254}|https:\/\/[^\s]{3,254})$/.test(subject))
      throw new ConfigError('Invalid setting ENSEMUS_WEB_PUSH_SUBJECT');
    push = { publicKey, privateKey, subject };
  }
  if (!telegramToken && !push) throw new ConfigError('Alerts need Telegram or Web Push settings');

  const routeSetting = env.ENSEMUS_ALERT_ROUTES?.trim();
  if (!routeSetting) throw new ConfigError('Missing required setting ENSEMUS_ALERT_ROUTES');
  let routes: AlertRoutes | 'direct';
  try {
    routes = routeSetting === 'direct' ? 'direct' : parseAlertRoutes(routeSetting);
  } catch {
    throw new ConfigError('Invalid setting ENSEMUS_ALERT_ROUTES');
  }
  if (telegramToken && routes !== 'direct' && !routes.has('api.telegram.org'))
    throw new ConfigError('Invalid setting ENSEMUS_ALERT_ROUTES');
  const speech = loadSpeech(env, routes);
  return { publicUrl: publicUrl.toString(), telegramToken, push, speech, routes };
}
