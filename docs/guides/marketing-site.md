# Marketing site and launch features

The public pages and the four launch features live in the web app (`apps/web`). This page tells you
where each piece is and what is still a placeholder.

## Where things are

| Piece | Path | Notes |
| --- | --- | --- |
| Landing | `/` | Visitors who are not signed in see `components/marketing/landing.tsx`. Signed-in people still get the organization picker. |
| Product | `/product` | Assistants, work, repeating work, approvals, alerts and skills. |
| Pricing | `/pricing` | The three commercial modes, each marked "Price to be announced". |
| About | `/about` | Mission and the two founders. |
| Contact / demo request | `/contact` | A `mailto:` form. Nothing is sent to or stored by Ensemus. |
| Terms, Privacy | `/terms`, `/privacy` | Drafts for lawyer review. |
| Payments | `/payments` | Payme, Click and Paddle. Placeholder only. |
| Demo company | `/demo` | Creates a demo organization with sample work, then opens its checklist. |
| Invite your team | `/start/invite` | Sends people to the checklist's invitation form. |
| First-day checklist | `/o/<org>/first-day` | Linked from the demo, from "Invite your team" and from Company setup. |

The marketing pages sit in the `app/(marketing)` route group with their own layout
(`components/marketing/shell.tsx`). Their styles are in `components/marketing/marketing.css`, scoped
under `.mk` and built only from the tokens in `globals.css`, so no product page changes.

## Words and languages

Every word on these pages is in `apps/web/src/lib/marketing/copy.ts`, keyed by locale. To add Uzbek or
Russian, add `'uz'` or `'ru'` to `MARKETING_LOCALES` in `lib/marketing/helpers.ts` and a matching entry
to `MARKETING_COPY`. TypeScript refuses a translation that misses a string.

## Honesty rules

- No invented prices, customers, testimonials, numbers, certifications or service levels.
- Placeholders say they are placeholders.
- `tests/unit/marketing-helpers.test.ts` fails if the copy names a price, a certification or an uptime
  figure, or stops saying payments are not live.

## How the launch features work

- **Demo company.** `startDemoAction` (`server/launch-actions.ts`) needs a signed-in person. It creates
  an organization named `Demo company (sample data) <date>` through the normal `createOrganization`
  service, then adds three work items whose titles start with "Sample:". A hidden request key makes a
  resent form reopen the same organization. Tenancy, RLS and audit apply as for any organization. The
  demo is not public without an account: a visitor signs up first.
- **First-day checklist.** `firstDaySteps` marks a step done only when a record proves it (a second
  member or an open invitation; at least one work item). Assistant publishing and notifications show
  "Check yourself", because this page does not read those records.
- **Invite your team.** Reuses `InviteForm` and `inviteAction`, so the existing invitation rules apply.
- **Payments.** No provider is connected and nothing calls a payment service.

## Placeholders to fill in before launch

1. Founder biographies, if wanted: `about.founders` in `copy.ts` names both founders with their role
   and nothing more, so nothing about them is made up.
2. Contact address: `MARKETING_CONTACT_EMAIL` in `helpers.ts`. While it is empty, `/contact` says the
   address is not published and offers sign-up and the demo instead.
3. Prices: `pricing` in `copy.ts` (every plan shows "Price to be announced").
4. Terms and privacy: legal entity, governing law, hosting locations, retention and the data
   protection contact, all in `[brackets]`, then lawyer review before removing the draft banner.
5. Payments: real Payme, Click and Paddle integration.
