# ADR-044: Alerts on Telegram and on a phone

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: new tables a person writes and a sender reads across tenants, and a sender that calls two outside services (migration 0862).
**Date:** 2026-12-18
**Extends:** ADR-027 (platform email)

## Context

Everything Ensemus tells a person lands in their inbox, and the mail worker can email it (ADR-027). People in our first markets live in Telegram and on their phones, and asked to be told there when something needs them. Two channels cover that without a paid provider: a Telegram bot the operator creates, and Web Push, which a phone's browser receives when the site is installed to the home screen or open in a tab.

## Decisions

**D1. An alert says almost nothing.** It is one fixed sentence per topic ("Something is waiting for your decision in Ensemus.") and a link to the person's inbox in that company. No titles, names, company name or content leave Ensemus in an alert. Telegram stores what it is sent, so this is the line that keeps company content off it. A Web Push body is also encrypted to the browser (RFC 8291), so the push service sees none of it.

**D2. Each person connects their own, and nothing else can.** Only a person at the web tier, for themself, may add, rename or remove a channel. A Telegram channel starts pending with a single-use code, valid 15 minutes, stored only as its SHA-256. It becomes active only when that code arrives at the bot in a private chat, which binds that chat. A phone channel is the browser's push subscription, accepted only for the known push services' HTTPS hosts, so the sender can never be pointed at an internal address. At most five live channels per person in a company.

**D3. Alerts follow the email choices.** A notification is alerted only when its topic is set to "As it happens" for that person, or it is one nobody can turn off. A notification already opened is not alerted. Each channel can narrow the topics further. At most 30 alerts per channel an hour; the rest wait in the inbox.

**D4. Only recent notifications.** The sender looks at notifications from the last 30 minutes, at least 30 seconds old, so an outage never turns into a burst of old alerts and something read at once is not sent. Each notification goes to each channel at most once (the primary key is the pair).

**D5. The sender reuses the mail worker's login, in its own process, behind its own gateways.** `ensemus_mailer` already reads notifications, memberships and preferences across tenants and nothing else. The alert sender is a separate process (`alert-worker`, compose profile `alerts`) that opens that login through its own module, which lint lets only its files import; the mail worker's fence is unchanged. It gains, on the new tables only: read, Telegram activation, revocation with a reason, its own delivery log, and a notification's kind and time. It stays on the internal `mail` network and reaches each outside host only through that host's one-target egress gateway, as the suites' routes do (ADR-038): `api.telegram.org`, `fcm.googleapis.com` (Chrome and Android), `web.push.apple.com` (iPhone and Safari) and `updates.push.services.mozilla.com` (Firefox). TLS runs end to end with the real host's name. A host with no gateway is never called, so Edge on Windows (`*.notify.windows.com`) gets no alerts in the compose install. Splitting the login into an `ensemus_alerter` is a question for the reviewer.

**D6. Off unless an operator turns it on.** With no bot token and username, Telegram is not offered. With no VAPID keys, phones are not offered. A Sovereign install that sets neither sends nothing anywhere. The bot token and the VAPID private key are read from mounted secret files by the sender only. The web tier holds only the bot's username and the VAPID public key.

**D7. A channel that the far end refuses is revoked.** Telegram 403 (the person blocked the bot) and push 404/410 (the subscription is gone) revoke the channel with a code the person sees. Other failures retry three times, then give up on that alert.

**D8. Erasing a company erases its alert channels and their log.** Every other `platform` table is retained through erasure (0501), but these hold a person's chat and device and name their membership. So 0862 marks just these two erasable, the way 0516 widened the same rule. The eraser then reaches them before the memberships, the erasure count knows them, and no new row is born while a company is being erased. The Telegram cursor has no tenant and is not touched.

## Not proven

Written and unit tested where it is pure: the topic sentences, the decision, the push encryption against RFC 8291's own example, and the VAPID signature. The database rules, the sender against real Telegram and push services, and a phone receiving an alert have not been run. No SMS: it needs a paid local provider and an operator account.
