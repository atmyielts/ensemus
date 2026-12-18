// tests/helpers/forms.ts puts a streamed page back together. The stack and parity suites compare whole pages
// with it (PAR-TEN-01: another tenant's project reads exactly like one that does not exist), so the same page
// has to come out the same whether a part of it was ready at once or arrived late.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { mainOf, withoutFormTiming } from '../helpers/flows';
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

describe('the numbers React gives forms', () => {
  /** A form whose action is a Server Action, which React names by number so it can be posted without scripts. */
  const form = (wait: number, label: string) => {
    const action = Object.assign(async () => {}, {
      $$FORM_ACTION: (number: string) => ({ name: `$ACTION_REF_${number}`, data: null }),
    });
    const content = () => h('form', { action: action as never }, h('button', null, label));
    const later = async () => {
      await new Promise((done) => setTimeout(done, wait));
      return content();
    };
    return h(wait > 0 ? later : content);
  };
  const beside = async (sidebar: number, label = 'Save') => {
    const stream = await renderToReadableStream(
      h(
        'html',
        null,
        h(
          'body',
          null,
          h('aside', null, form(sidebar, 'Sign out')),
          h('main', null, form(0, label)),
        ),
      ),
    );
    return mainOf(assembled(await new Response(stream).text()));
  };

  it('depend on what rendered first, and are left out when pages are compared', async () => {
    const sidebarFirst = await beside(0);
    const pageFirst = await beside(50);
    // The control: one page, two numbers.
    expect(sidebarFirst).toContain('$ACTION_REF_1');
    expect(pageFirst).toContain('$ACTION_REF_0');

    expect(withoutFormTiming(pageFirst)).toBe(withoutFormTiming(sidebarFirst));
    expect(withoutFormTiming(await beside(0, 'Other'))).not.toBe(withoutFormTiming(sidebarFirst));
  });

  it('do not hide a difference in what an action was given, only the order it was written in', () => {
    const field = (part: number, value: string) =>
      `<input type="hidden" name="$ACTION_1:${part}" value="${value}"/>`;
    const page = (...fields: string[]) =>
      withoutFormTiming(
        `<form><input type="hidden" name="$ACTION_REF_1"/>${fields.join('')}</form>`,
      );
    expect(page(field(1, 'company'), field(0, 'save'))).toBe(
      page(field(0, 'save'), field(1, 'company')),
    );
    expect(page(field(0, 'save'), field(1, 'other'))).not.toBe(
      page(field(0, 'save'), field(1, 'company')),
    );
    expect(page(field(0, 'save'))).not.toBe(page(field(0, 'save'), field(1, 'company')));
  });

  it('are all that is left out', () => {
    expect(withoutFormTiming('name="$ACTION_2:0" name="$ACTION_REF_12"')).toBe(
      'name="$ACTION_n:0" name="$ACTION_REF_n"',
    );
    const which = 'name="$ACTION_ID_40ab" value="2"';
    expect(withoutFormTiming(which)).toBe(which);
  });
});
