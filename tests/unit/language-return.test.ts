// Choosing a language brings someone back to the page they were on, and only ever to a page of this site.
import { describe, expect, it } from 'vitest';
import { samePagePath } from '../../apps/web/src/lib/return-path';

describe('the page someone returns to after choosing a language', () => {
  it('keeps the page and its query', () => {
    for (const path of [
      '/',
      '/sign-in',
      '/o/123/work?status=failed&page=2',
      '/portal/Ab_-9',
      '/help/a-guide',
    ])
      expect(samePagePath(path), path).toBe(path);
  });

  it('refuses another site, an API address and anything that is not an address', () => {
    for (const value of [
      undefined,
      null,
      7,
      '',
      'sign-in',
      'https://evil.example/',
      '//evil.example',
      '/\\evil.example',
      '/a\\b',
      '/a\nb',
      '/a b',
      'javascript:alert(1)',
      '/api/v1/files/1',
      '/API',
      `/${'a'.repeat(2000)}`,
    ])
      expect(samePagePath(value), String(value).slice(0, 40)).toBeUndefined();
  });
});
