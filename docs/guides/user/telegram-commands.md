---
title: Working from Telegram
audience: user
area: work
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/components/alerts/telegram-work.tsx, apps/web/src/server/telegram-work-actions.ts, packages/application/src/telegram-work.ts, packages/application/src/telegram-commands.ts, packages/domain/src/telegram-commands.ts, workers/workflow/src/alerts/loop.ts, packages/database/migrations/0900_telegram_commands.sql]
tests: []
---

# Working from Telegram

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can add work, see what waits for you, comment, and approve or reject simple steps by sending commands to your company's Ensemus bot in Telegram.

## Before you start

- Your company has a Telegram bot set up, and you have linked a chat on **Notifications**, **Telegram and phone alerts**.
- An owner or admin has allowed work in Telegram. When it is allowed, the bot sends work titles and step names to the chats that take commands, and Telegram keeps them.

## Allow it for the company (owners and admins)

1. Open **Notifications**, then **Telegram and phone alerts**.
2. In **Working from Telegram**, press **Allow work in Telegram**.

Press **Stop work in Telegram** to turn it off again. Chats stop taking commands at once.

## Take commands in your chat

1. In **Working from Telegram**, find your chat and press **Take commands here**.

A chat takes commands for one company at a time.

## Commands

- `/new` and a title: new work for you.
- `/list`: what waits for you, each with a code that works for a day.
- `/reply`, a code and your text: a comment on that work.
- `/approve` and a code: approve that step.
- `/reject`, a code and why: reject that step.
- `/ask` and what you need: ask [your own assistant](my-assistant.md). The answer is kept in Ensemus.
- A voice message, if your company allows voice: the bot writes back what it heard, and `/yes` asks your assistant for it.

The bot answers within a minute or so.

## What you cannot do from a chat

Steps that send something outside Ensemus, change something through a connection, ask you to review the work itself, or concern confidential or restricted work are decided in Ensemus. `/list` tells you how many of those are waiting. If a step changed after you listed it, send `/list` again. Your own confidential or restricted work is not listed, so its title never goes to Telegram.
