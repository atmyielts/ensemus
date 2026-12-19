import type { MetadataRoute } from 'next';

// The installable web app (ADR-058). A manifest only: no service worker caches pages, so nothing a person
// can see is kept on a phone, and the look is the product's own. The colours are the design system's own
// light background and copper, as declared in design-system.css; the icons are the app's existing ones.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Ensemus',
    short_name: 'Ensemus',
    description: 'Work, people and governed assistants, in one place.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#f5f5f7',
    theme_color: '#94624c',
    icons: [
      { src: '/icon.png', sizes: '128x128', type: 'image/png', purpose: 'any' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png', purpose: 'any' },
    ],
  };
}
