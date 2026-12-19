import { LANGUAGE_COOKIE, parseLanguage, type Language } from '@/lib/languages';
import type { Text } from '@/lib/text';
import { textIn } from '@/lib/words';

export const dynamic = 'force-dynamic';

// Where a person lands while their organization's database is behind the tombstone ledger (ADR-026).
// A route, because a page cannot answer 503. It names no organization, so anyone may see it.
const page = (language: Language) => {
  const t: Text = textIn(language);
  return `<!doctype html>
<html lang="${language}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${t('Being restored')} - Ensemus</title>
  </head>
  <body style="font-family: system-ui, sans-serif; max-width: 34rem; margin: 4rem auto; padding: 0 1rem">
    <h1>${t('This organization is being restored')}</h1>
    <p>
      ${t('Your administrator is restoring it from a backup, and it stays unavailable until that is finished. Try again later, or ask your administrator how it is going.')}
    </p>
    <p><a href="/">${t('Go to your organizations')}</a></p>
  </body>
</html>
`;
};

/** What this browser says in its cookie; a route has no page around it to ask. */
const languageOf = (request: Request) =>
  parseLanguage(
    new RegExp(`(?:^|;)\\s*${LANGUAGE_COOKIE}=([a-z]+)`).exec(
      request.headers.get('cookie') ?? '',
    )?.[1],
  );

export const GET = (request: Request) =>
  new Response(page(languageOf(request)), {
    status: 503,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Retry-After': '60',
    },
  });
