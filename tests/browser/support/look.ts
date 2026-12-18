// One pass over a page as it stands: run axe, check nothing overflows sideways, and save what it looks
// like. Screenshots go under .local/screenshots, which is ignored by git.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { repoRoot } from '../../helpers/stack';

// WCAG 2.2 AA, which is every level up to and including that one.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

export type Theme = 'light' | 'dark';
export const THEMES: Theme[] = ['light', 'dark'];
export const WIDTHS = [1280, 375] as const;

export type Finding = { rule: string; impact: string; where: string[]; why: string };

async function findingsOn(page: Page): Promise<Finding[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return violations.map((violation) => ({
    rule: violation.id,
    impact: violation.impact ?? 'unknown',
    where: violation.nodes.map((node) => node.target.join(' ')),
    why: violation.nodes[0]?.failureSummary ?? violation.help,
  }));
}

/**
 * Whether the page was opened with scripting off. Such a page still answers an evaluation, but it never
 * runs a timer, and axe waits on timers, so it would wait until the test times out. The HTML parser says
 * which it is: with scripting off, what is inside `<noscript>` is parsed as elements.
 */
const scriptingOff = (page: Page) =>
  page.evaluate(() => {
    const probe = document.createElement('div');
    probe.innerHTML = '<noscript><i></i></noscript>';
    return probe.querySelector('noscript i') !== null;
  });

/**
 * For a page opened with scripting off, axe checks an exact copy of what that page shows, at the same
 * address, width, height, theme and motion setting, in a context where axe can run. The copy is the page's
 * own document as it stands, with its `<script>` elements removed, so none of them runs, and each
 * `<noscript>` replaced by what it holds, which is what a browser with scripting off shows. Its styles and
 * images come from the proxy, as the page's own did. Nothing else is fetched.
 */
async function findingsWithScriptingOff(page: Page): Promise<Finding[]> {
  const shown = await page.evaluate(() => {
    const copy = document.documentElement.cloneNode(true) as HTMLElement;
    for (const script of copy.querySelectorAll('script')) script.remove();
    for (const fallback of copy.querySelectorAll('noscript')) {
      fallback.replaceWith(...fallback.childNodes);
    }
    return {
      html: `<!doctype html>${copy.outerHTML}`,
      dark: matchMedia('(prefers-color-scheme: dark)').matches,
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    };
  });
  const browser = page.context().browser();
  if (!browser) throw new Error('An accessibility check needs the browser the page runs in');
  // A request never carries the fragment, so the copy's own request is matched without one.
  const location = new URL(page.url());
  location.hash = '';
  const address = location.href;
  const origin = location.origin;
  const checking = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: page.viewportSize(),
    colorScheme: shown.dark ? 'dark' : 'light',
    reducedMotion: shown.reduced ? 'reduce' : 'no-preference',
  });
  try {
    const copy = await checking.newPage();
    await copy.route('**/*', async (route) => {
      const request = route.request();
      if (request.isNavigationRequest() && request.url() === address) {
        await route.fulfill({
          status: 200,
          contentType: 'text/html; charset=utf-8',
          body: shown.html,
        });
      } else if (new URL(request.url()).origin === origin) {
        await route.continue();
      } else {
        await route.abort();
      }
    });
    await copy.goto(address);
    return await findingsOn(copy);
  } finally {
    await checking.close();
  }
}

export async function axeFindings(page: Page): Promise<Finding[]> {
  return (await scriptingOff(page)) ? findingsWithScriptingOff(page) : findingsOn(page);
}

/**
 * The theme the page is really painted in, read from the color behind it. The workspace ignores the device's
 * setting, so emulating a dark device says nothing about what is on screen. Check this before a scan.
 */
export const paintedTheme = (page: Page): Promise<Theme> =>
  page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const brush = canvas.getContext('2d');
    if (!brush) throw new Error('This browser cannot read a color back');
    // The browser shows white where nothing is painted, so a transparent body counts as light.
    for (const color of ['white', getComputedStyle(document.body).backgroundColor]) {
      brush.fillStyle = color;
      brush.fillRect(0, 0, 1, 1);
    }
    const [red = 0, green = 0, blue = 0] = brush.getImageData(0, 0, 1, 1).data;
    return red + green + blue < (255 * 3) / 2 ? 'dark' : 'light';
  });

/**
 * Puts the page as it stands in this theme with its own control, as a person would, so a state that a
 * reload would lose can be checked in both. A click before React is ready does nothing, hence the retry.
 * Motion is reduced, so colors have finished changing by the time axe measures them.
 */
export async function switchTheme(page: Page, theme: Theme) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(async () => {
    if ((await paintedTheme(page)) !== theme) {
      await page
        .getByRole('button', { name: `Switch to ${theme} theme` })
        .click({ timeout: 2_000 });
      // Nothing is left looking hovered.
      await page.mouse.move(0, 0);
    }
    expect(await paintedTheme(page), 'the theme the page is painted in').toBe(theme);
  }).toPass({ timeout: 15_000 });
}

/** The themes this page can be in. With scripting off, Ensemus is always light. */
export const themesOf = async (page: Page): Promise<Theme[]> =>
  (await scriptingOff(page)) ? ['light'] : THEMES;

/** How far the page scrolls sideways, which is never right at any width (WCAG 1.4.10). */
export const sidewaysOverflow = (page: Page) =>
  page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return scrollWidth - clientWidth;
  });

const TILE = { 1280: 1300, 375: 1100 } as const;

/**
 * A full-page image, plus one tile per screenful for tall pages. A very tall image is scaled down to
 * nothing when viewed whole, and the tiles are what can actually be read.
 */
export async function saveLook(page: Page, state: string, label: string) {
  const directory = join(repoRoot, '.local', 'screenshots', state);
  mkdirSync(directory, { recursive: true });
  await page.screenshot({
    path: join(directory, `${label}.png`),
    fullPage: true,
    animations: 'disabled',
  });
  const { width, height } = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.scrollHeight,
  }));
  const tile = width >= 1000 ? TILE[1280] : TILE[375];
  if (height <= tile * 1.25) return;
  for (let part = 0; part * tile < height; part += 1) {
    await page.screenshot({
      path: join(directory, `${label}-part${part + 1}.png`),
      fullPage: true,
      animations: 'disabled',
      clip: { x: 0, y: part * tile, width, height: Math.min(tile, height - part * tile) },
    });
  }
}

/**
 * Opens every closed panel on the page, because axe and a person's eye cannot check what is not rendered.
 * The phone menu stays closed: it covers the page and hides it, so openPhoneMenu scans it by itself.
 */
export async function openPanels(page: Page) {
  return page.evaluate(() => {
    const closed = [...document.querySelectorAll('details:not([open], .mobile-navigation)')];
    for (const panel of closed) panel.setAttribute('open', '');
    return closed.length;
  });
}

/** Opens the phone menu where this page and width have one, and says whether it did. */
export async function openPhoneMenu(page: Page) {
  return page.evaluate(() => {
    const menu = document.querySelector('details.mobile-navigation');
    if (!menu?.getClientRects().length) return false;
    menu.setAttribute('open', '');
    return true;
  });
}
