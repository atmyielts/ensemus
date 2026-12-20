'use client';

import { useSyncExternalStore } from 'react';
import { parseLanguage, siteTranslator } from '@/lib/marketing/i18n';

// The last resort, for when the root layout itself fails. It replaces the whole document, so it has
// to bring its own, and it cannot rely on the stylesheet having loaded. The few rules it needs travel
// with it, in both themes, using the same neutral surfaces and copper accent as the rest of Ensemus.
const STYLE = `
:root{color-scheme:light dark;--bg:#f5f5f7;--surface:#fff;--fg:#25262d;--muted-foreground:#696a75;--line:#898a96;--fill:#94624c;--fill-hover:#80513e;--on-fill:#fff;--ring:#94624c;--brand-light:var(--fill)}
@media (prefers-color-scheme:dark){:root{--bg:#15161b;--surface:#1a1b21;--fg:#e4e4e9;--muted-foreground:#a0a0ac;--line:#737581;--fill:#c79b84;--fill-hover:#d7b39f;--on-fill:#271c17;--ring:#c79b84}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:0.96875rem/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:28rem;margin:0 auto;padding:clamp(2rem,10vh,6rem) 1rem 3rem}
.brand{display:inline-flex;margin:0 0 2rem 0.25rem;color:var(--fg);border-radius:8px}
.brand svg{display:block;height:2rem;width:auto}
.sheet{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:1.5rem}
h1{margin:0 0 0.5rem;font:550 1.5rem/1.3 system-ui,sans-serif;letter-spacing:-0.035em}
p{margin:0 0 0.75rem}
.lede{color:var(--muted-foreground);margin-bottom:1.5rem}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem 0.75rem;margin-top:1.5rem}
button,.button{display:inline-flex;align-items:center;justify-content:center;min-height:2.625rem;padding:0.5rem 1.125rem;font:inherit;font-size:0.9375rem;font-weight:560;line-height:1.25;border-radius:8px;cursor:pointer;text-decoration:none}
button{color:var(--on-fill);background:var(--fill);border:1px solid transparent}
button:hover{background:var(--fill-hover)}
.button{color:var(--fg);background:var(--surface);border:1px solid var(--line)}
:focus-visible{outline:2px solid var(--ring);outline-offset:2px}
@media (forced-colors:active){.sheet,button{border:1px solid CanvasText}}
`;

// The page before this one said its language on <html>. Nothing else here can tell what was chosen, so a first page
// that fails is in English.
const noChanges = () => () => {};

export default function GlobalError() {
  const language = parseLanguage(
    useSyncExternalStore(
      noChanges,
      () => document.documentElement.lang,
      () => 'en',
    ),
  );
  const t = siteTranslator(language);
  return (
    <html lang={language}>
      <head>
        <title>{`${t('Something went wrong')} | Ensemus`}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* A fixed string written here, never anything from the request. */}
        <style dangerouslySetInnerHTML={{ __html: STYLE }} />
      </head>
      <body>
        <main>
          {/* Plain links, not the client router: the app that could navigate is what failed. */}
          <a className="brand" href="/">
            <span style={{ fontWeight: 600, letterSpacing: '-0.04em' }}>ensemus</span>
          </a>
          <div className="sheet">
            <h1>{t('Something went wrong')}</h1>
            <p className="lede" role="alert">
              {t('This page could not be shown. Nothing you saved has been lost.')}
            </p>
            <p>{t('Try again in a moment, or start again from your home page.')}</p>
            <div className="row">
              {/* A full reload, like the link beside it: the app that could redraw this page is what failed. */}
              <button type="button" onClick={() => window.location.reload()}>
                {t('Try again')}
              </button>
              <a className="button" href="/">
                {t('Go to your home page')}
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
