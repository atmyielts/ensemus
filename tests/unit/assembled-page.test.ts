// tests/helpers/forms.ts puts a streamed page back together. The stack and parity suites compare whole pages
// with it (PAR-TEN-01: another tenant's project reads exactly like one that does not exist), so the same page
// has to come out the same whether a part of it was ready at once or arrived late.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { mainOf } from '../helpers/flows';
import { assembled } from '../helpers/forms';
import { repoRoot } from '../helpers/stack';

const fromWeb = createRequire(join(repoRoot, 'apps', 'web', 'package.json'));
const { createElement: h, Suspense } = fromWeb('react') as typeof import('react');
const { renderToReadableStream } = fromWeb('react-dom/server') as typeof import('react-dom/server');

/** A page with one part that takes `wait` milliseconds, or none, rendered by the React the product uses. */
async function page(wait: number, text: string | null) {
  const ready = () => text;
  const later = async () => {
    await new Promise((done) => setTimeout(done, wait));
    return text;
  };
  const Part = wait > 0 ? later : ready;
  const stream = await renderToReadableStream(
    h(
      'html',
      null,
      h('body', null, h('main', null, h('p', null, 'Before'), h(Suspense, null, h(Part)))),
    ),
  );
  return new Response(stream).text();
}

describe('a streamed page, put back together', () => {
  it.each([
    ['nothing to show', null],
    ['something to show', 'Late words'],
  ])('reads the same at once or late, with %s', async (_, text) => {
    const atOnce = await page(0, text);
    const late = await page(50, text);
    // The control: these really did arrive in two different shapes.
    expect(late).toContain('<template id="B:0">');
    expect(atOnce).not.toContain('<template id="B:0">');

    expect(mainOf(assembled(late))).toBe(mainOf(assembled(atOnce)));
  });

  it('still tells two different pages apart', async () => {
    expect(mainOf(assembled(await page(50, 'One')))).not.toBe(
      mainOf(assembled(await page(50, 'Two'))),
    );
  });
});
