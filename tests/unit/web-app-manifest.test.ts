// ADR-058: the installable web app is a manifest and nothing more.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from '../../apps/web/src/app/manifest';

const app = join(import.meta.dirname, '../../apps/web/src/app');

describe('the web app manifest', () => {
  const value = manifest();

  it('opens the app on its own, from the start page', () => {
    expect(value).toMatchObject({
      name: 'Ensemus',
      start_url: '/',
      scope: '/',
      display: 'standalone',
    });
  });

  it('uses the design system’s own colours and the app’s own icons', () => {
    const css = readFileSync(join(app, 'design-system.css'), 'utf8');
    expect(css).toContain(`--background: ${value.background_color}`);
    expect(css).toContain(`--primary: ${value.theme_color}`);
    for (const icon of value.icons ?? [])
      expect(existsSync(join(app, icon.src.slice(1)))).toBe(true);
  });
});
