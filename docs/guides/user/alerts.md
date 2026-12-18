---
title: Telegram and phone alerts
audience: user
area: work
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/notifications/alerts/page.tsx, apps/web/src/components/alerts/telegram-connect.tsx, apps/web/src/components/alerts/phone-alerts.tsx, apps/web/src/app/alerts-sw.js/route.ts, apps/web/src/server/alert-actions.ts, packages/application/src/alert-channels.ts, packages/domain/src/alerts.ts, packages/database/src/alerts.ts, packages/database/migrations/0862_alert_channels.sql, workers/workflow/src/alert-worker.ts, workers/workflow/src/alerts/loop.ts, apps/web/src/app/o/[organizationId]/inbox/page.tsx, apps/web/src/app/o/[organizationId]/notifications/page.tsx]
tests: []
---

# Telegram and phone alerts

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Get a short alert on Telegram or your phone when something needs you. Open **Inbox**, press **Email settings**, then press **Telegram and phone alerts** at the bottom. The button is there only when your company's Ensemus has alerts set up.

## What an alert says

One sentence about what kind of thing is waiting, such as "Something is waiting for your decision in Ensemus.", and a link to your inbox. It never says what the work is, who it is from, or which company it is in. Open the link to see it.

## Connect Telegram

1. Press **Connect Telegram**.
2. Press **Open Telegram**, then **Start** in the chat with the bot.
3. The bot answers "Connected". Reload your alerts page, and it lists the chat.

The link works once, for 15 minutes. If it runs out, reload the page and press **Connect Telegram** again.

## Turn on alerts on a phone or computer

Press **Get alerts on this device** and allow notifications when your browser asks. Do this on each device you want alerts on.

On an iPhone, first add Ensemus to your Home Screen from the Share menu, then open it from there.

## What you get alerts about

Alerts come only for topics you get by email **As it happens**. For each chat or device, tick the topics you want, then press **Save topics**. Approvals and reviews, and answers and mentions, are ticked to start with.

A few alerts about your company's access to Ensemus always come. You get at most 30 alerts an hour on each chat or device; anything past that waits in your inbox. Anything you open within half a minute is not alerted.

## Stop alerts

Press **Remove** under the chat or device, tick the box, and press **Remove it**. Nothing more is sent there.

If you block the bot in Telegram, or your device stops accepting alerts, Ensemus stops by itself, and your alerts page says why.

You get alerts only in the company where you set them up. Set them up in each company you belong to.
