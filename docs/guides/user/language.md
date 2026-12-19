---
title: Choose your language
audience: user
area: account
tickets: [UX-19]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/components/language-switch.tsx, apps/web/src/app/o/[organizationId]/account/page.tsx, apps/web/src/server/site-language-actions.ts, apps/web/src/server/remember-language.ts, packages/domain/src/mail-words.ts, apps/web/src/lib/i18n.ts, apps/web/src/lib/translated-routes.ts]
tests: [tests/unit/i18n.test.ts, tests/unit/app-words.test.ts, tests/browser/specs/languages.spec.ts]
---

# Choose your language

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can use Ensemus in English, Ózbekça or Русский.

1. Select the globe button, **Language**, beside the light and dark button. On a phone, open the menu first. It is there before you sign in too.
2. Choose your language. You stay on the same page.

You can also choose it on the **Account** page: under **Language**, choose, then select **Save language**.

Your choice is kept with your account, so a new browser follows it when you sign in with your password. If you sign in through your company on a new browser, choose it there once. The emails we send you follow it too.

What people write is never translated, and neither are names from connected systems. Replies from the Telegram bot are in English.

A native speaker still has to check the Uzbek and the Russian, so some words may be wrong.
