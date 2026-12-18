'use client';
// Makes the website change theme in one step. Links and buttons fade between colors, and a theme switch starts
// hundreds of those fades at once: on a busy computer they stall, and the page sits half in each theme, with
// text that cannot be read. This turns the fades off for the moment of the switch only. The switch itself is
// the product's own control, unchanged.
import { useEffect } from 'react';

const SWITCHING = 'data-mk-switching';

export function InstantTheme() {
  useEffect(() => {
    const root = document.documentElement;
    const begin = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('.theme-control')) return;
      root.setAttribute(SWITCHING, '');
      // After the control has changed the theme: settle every color now, then let fades work again.
      setTimeout(() => {
        void document.body.offsetHeight;
        root.removeAttribute(SWITCHING);
      }, 0);
    };
    // Before the control's own handler.
    document.addEventListener('click', begin, true);
    return () => {
      document.removeEventListener('click', begin, true);
      root.removeAttribute(SWITCHING);
    };
  }, []);
  return null;
}
