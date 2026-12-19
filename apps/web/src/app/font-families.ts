// All font bytes and licenses ship inside the app; private and offline installs contact no font host.
import localFont from 'next/font/local';

// Each role is one font family in up to four files. The Latin file carries the English pages and is the only
// one preloaded; the others join the same family (the `font-family` declaration repeats the Latin constant's
// name) and the browser fetches one only when a page has a letter in its `unicode-range`. Next reads these
// calls at build time, so every value has to be written out in place.
//
// ǵ (U+01F5) is in none of these fonts. The Latin files hold g and the combining acute, so the browser builds
// it from those; the extended ranges leave U+01F4-01F5 out so that it looks there.

const display = localFont({
  src: './fonts/space-grotesk/space-grotesk-latin-wght-normal.woff2',
  weight: '300 700',
  display: 'swap',
  variable: '--font-tech-display',
  fallback: ['Arial', 'sans-serif'],
});
const displayLatinExt = localFont({
  src: './fonts/space-grotesk/space-grotesk-latin-ext-wght-normal.woff2',
  weight: '300 700',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-tech-display-latin-ext',
  declarations: [
    { prop: 'font-family', value: 'display' },
    {
      prop: 'unicode-range',
      value:
        'U+0100-01F3, U+01F6-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF',
    },
  ],
});
// Space Grotesk has no Cyrillic, so Russian headings take theirs from IBM Plex Sans.
const displayCyrillic = localFont({
  src: './fonts/ibm-plex-sans/ibm-plex-sans-cyrillic-wght-normal.woff2',
  weight: '300 700',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-tech-display-cyrillic',
  declarations: [
    { prop: 'font-family', value: 'display' },
    {
      prop: 'unicode-range',
      value: 'U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116',
    },
  ],
});
const displayCyrillicExt = localFont({
  src: './fonts/ibm-plex-sans/ibm-plex-sans-cyrillic-ext-wght-normal.woff2',
  weight: '300 700',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-tech-display-cyrillic-ext',
  declarations: [
    { prop: 'font-family', value: 'display' },
    {
      prop: 'unicode-range',
      value:
        'U+0460-048F, U+0492-04AF, U+04B2-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F',
    },
  ],
});

const sans = localFont({
  src: './fonts/ibm-plex-sans/ibm-plex-sans-latin-wght-normal.woff2',
  weight: '100 700',
  display: 'swap',
  variable: '--font-tech-sans',
  fallback: ['Arial', 'sans-serif'],
});
const sansLatinExt = localFont({
  src: './fonts/ibm-plex-sans/ibm-plex-sans-latin-ext-wght-normal.woff2',
  weight: '100 700',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-tech-sans-latin-ext',
  declarations: [
    { prop: 'font-family', value: 'sans' },
    {
      prop: 'unicode-range',
      value:
        'U+0100-01F3, U+01F6-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF',
    },
  ],
});
const sansCyrillic = localFont({
  src: './fonts/ibm-plex-sans/ibm-plex-sans-cyrillic-wght-normal.woff2',
  weight: '100 700',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-tech-sans-cyrillic',
  declarations: [
    { prop: 'font-family', value: 'sans' },
    {
      prop: 'unicode-range',
      value: 'U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116',
    },
  ],
});
const sansCyrillicExt = localFont({
  src: './fonts/ibm-plex-sans/ibm-plex-sans-cyrillic-ext-wght-normal.woff2',
  weight: '100 700',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-tech-sans-cyrillic-ext',
  declarations: [
    { prop: 'font-family', value: 'sans' },
    {
      prop: 'unicode-range',
      value:
        'U+0460-048F, U+0492-04AF, U+04B2-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F',
    },
  ],
});

const mono = localFont({
  src: './fonts/ibm-plex-mono/ibm-plex-mono-latin-400-normal.woff2',
  weight: '400',
  display: 'swap',
  variable: '--font-tech-mono',
  fallback: ['Consolas', 'monospace'],
});
const monoLatinExt = localFont({
  src: './fonts/ibm-plex-mono/ibm-plex-mono-latin-ext-400-normal.woff2',
  weight: '400',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-tech-mono-latin-ext',
  declarations: [
    { prop: 'font-family', value: 'mono' },
    {
      prop: 'unicode-range',
      value:
        'U+0100-01F3, U+01F6-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF',
    },
  ],
});
const monoCyrillic = localFont({
  src: './fonts/ibm-plex-mono/ibm-plex-mono-cyrillic-400-normal.woff2',
  weight: '400',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-tech-mono-cyrillic',
  declarations: [
    { prop: 'font-family', value: 'mono' },
    {
      prop: 'unicode-range',
      value: 'U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116',
    },
  ],
});
const monoCyrillicExt = localFont({
  src: './fonts/ibm-plex-mono/ibm-plex-mono-cyrillic-ext-400-normal.woff2',
  weight: '400',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-tech-mono-cyrillic-ext',
  declarations: [
    { prop: 'font-family', value: 'mono' },
    {
      prop: 'unicode-range',
      value:
        'U+0460-048F, U+0492-04AF, U+04B2-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F',
    },
  ],
});

/** Put on <html>: declares --font-tech-display, --font-tech-sans and --font-tech-mono. */
export const fontVariables = [
  display,
  displayLatinExt,
  displayCyrillic,
  displayCyrillicExt,
  sans,
  sansLatinExt,
  sansCyrillic,
  sansCyrillicExt,
  mono,
  monoLatinExt,
  monoCyrillic,
  monoCyrillicExt,
]
  .map((font) => font.variable)
  .join(' ');
