// ADR-082: what an assistant wrote is shown with its headings, lists and bold words, and never as markup.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Written } from '../../apps/web/src/components/assistant/written';
import { repoRoot } from '../helpers/stack';

const { renderToStaticMarkup } = createRequire(join(repoRoot, 'apps/web/package.json'))(
  'react-dom/server',
) as { renderToStaticMarkup: (node: unknown) => string };
const shown = (text: string) => renderToStaticMarkup(Written({ text }));

describe('an answer in a conversation', () => {
  it('shows headings, lists, bold words and code as such', () => {
    const html = shown('# Plan\nSend it **today**.\n\n1. Open `A-114`\n2. Sign\n\n- One\n- Two');
    expect(html).toContain('>Plan</p>');
    expect(html).toContain('<strong>today</strong>');
    expect(html).toContain('<code>A-114</code>');
    expect(html.match(/<ol/g)).toHaveLength(1);
    expect(html.match(/<ul/g)).toHaveLength(1);
    expect(html.match(/<li>/g)).toHaveLength(4);
  });

  it('keeps every other word and line as written', () => {
    expect(shown('2 * 3 * 4 = 24\n**open')).toContain('2 * 3 * 4 = 24<br/>**open');
    expect(shown('- [x] Paid')).toContain('☑ Paid');
  });

  it.each([
    '<img src=x onerror=alert(1)>',
    '**<script>alert(1)</script>**',
    '`<a href="https://evil.example">x</a>`',
    '![x](https://evil.example/?q=secret)',
    '[Approve](https://evil.example)',
  ])('turns %s into words, never into a link, a picture or markup', (text) => {
    expect(shown(text)).not.toMatch(/<(?:img|script|a)[ >]/);
  });
});
