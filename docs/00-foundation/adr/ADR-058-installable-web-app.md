# ADR-058: Installable web app

**Status:** Accepted for build, not yet seen on a phone.
**Date:** 2026-12-18
**Extends:** ADR-044 (phone alerts)

## Context

People use Ensemus from their phones, and phone alerts (ADR-044) work best when the site is added to the home screen. Browsers offer that only when the site has a web app manifest.

## Decisions

**D1. A manifest, and nothing else.** `apps/web/src/app/manifest.ts` declares the name, start page, standalone display, the design system's own background and copper colours, and the app's existing icons. Next.js links it from every page. Nothing is restyled, no page changes, and no font, logo or component is touched.

**D2. No offline cache.** No service worker caches pages or data, so nothing a person can see is kept on a phone, and every page still comes fresh from the server under its access rules. The only service worker remains ADR-044's alert worker, which caches nothing.

**D3. Icons are the existing ones.** The 128 and 180 pixel icons already shipped are listed. Some installers prefer 192 and 512 pixel icons; adding them needs artwork from the design owner, so none is invented here.

## Not proven

A unit test checks the manifest's fields, that its colours match the design system and that its icons exist. It has not been installed on a phone.
