---
title: Your own assistant
audience: user
area: agents
tickets: [UX-19]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/assistant/page.tsx, apps/web/src/app/o/[organizationId]/assistant/[workUnitId]/page.tsx, apps/web/src/app/o/[organizationId]/settings/assistant/page.tsx, apps/web/src/app/o/[organizationId]/settings/conversations/page.tsx, apps/web/src/components/assistant/draft-card.tsx, apps/web/src/components/assistant/ask-field.tsx, apps/web/src/components/assistant/chats.tsx, packages/application/src/ai/personal-assistant.ts, packages/application/src/ai/conversations.ts, packages/application/src/ai/self-approval.ts, packages/domain/src/personal-assistant.ts, packages/domain/src/telegram-commands.ts, workers/workflow/src/alerts/speech.ts, packages/database/migrations/0936_personal_assistants.sql, packages/database/migrations/0937_telegram_ask.sql, apps/web/src/components/chat-list.tsx]
tests: [tests/unit/chat-first-workspace.test.ts]
---

# Your own assistant

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Everyone in the company can have an assistant of their own. You say what you need, it prepares it, and nothing leaves the company until a person approves.

## Ask for something

1. Press **New chat** at the top of the menu. This page also opens when you sign in.
2. Write what you need, for example "reply to the customer about their order". The ideas under the box put the first words in for you.
3. Under the text, choose who can see it, and press **Send** (the arrow). On a computer, Enter sends too, and Shift+Enter starts a new line.

The conversation shows the answer and the company documents your assistant was given. To go on, write your next message in the box at the bottom. Your latest conversations are in the menu, by day, and **All conversations** opens the rest. **New chat** starts another. To call a conversation something else, open the three dots beside it in the menu and choose **Rename**, or open **Rename this conversation** in it. When you need nothing more, press **Mark as done**.

## Approve what it wants to send

An email your assistant wrote is shown whole, with three choices:

| Choice | What happens |
|---|---|
| **Approve and send** | It is sent once, exactly as shown |
| **Edit this email** | You change it. The changed email needs its own approval, and the old one can never be sent |
| **Reject** | It is not sent, and the conversation ends |

Afterwards the same card says who approved it and when, with a link to the receipt.

Whether you can approve it yourself is the company's choice. If not, the card says who is asked. Confidential work always goes to someone else.

## While assistants are off

The box still takes what you write. Press **Save as a task** and it becomes your own piece of work.

## Make it yours

Under **Make it yours**, give your assistant a name and say how you like it to work: short answers, which language, how to sign. Only you can read this note. It changes how the assistant writes, never what it may do.

## What it can see

Only what you can see. It works with your access and loses it when you do.

## Who can read your conversations

You, and your company's owners and admins. They can read a conversation only on work they can open themselves, and each time they open one it is recorded in the audit log. Messages sent to an assistant before this was introduced stay yours alone.

## Speak instead of typing

If the company allows voice, **Speak** (the microphone) appears in the box. What you say is written there, and you read it before you press **Send**. Your browser's maker turns the sound into text. Not every browser can do it.

In Telegram, with commands turned on for your chat, send `/ask` and what you need. Where the server has a speech service, you can send a voice message of up to two minutes. The bot writes back what it heard and does nothing until you answer `/yes`, within ten minutes. Answers stay in Ensemus and are never sent to Telegram.

## For owners and admins

**Administration**, then **Personal assistants**:

Until assistants are on, **Switch assistants on** shows the six steps on that page, one at a time, and keeps what is done:

1. **Connect an AI model.** Opens the AI models page, where the key goes.
2. **Set a monthly spending limit.** Assistants stop when it is reached. A limit covers one calendar month, so set the next one before the month ends.
3. **Prepare the assistant.** Ensemus adds its ready-made personal assistant and rehearses it on a made-up example. You choose the most one request may cost.
4. **Read what it may do, and approve it.** If it may do more than read and draft, a colleague has to approve it.
5. **Try it on your AI model.** The checks use your model and cost a little.
6. **Give it to everyone.** It is published, and each employee has their own.

Nothing is skipped: these are the same rehearsal, review and checks as in the Automation Studio, and you may be asked for your authenticator app. If you have already published an assistant, you can choose it below instead.

- **Everyone's assistant** is the published assistant each person gets. It can write email only if its published version may use the email tool.
- **People approve their own assistant's everyday email** can be turned on by an owner only. Email in confidential work, and email where you require two people, still goes to someone else.
- **Allow voice** covers the microphone and Telegram.

**Activity** in the menu shows owners and admins who has asked what, and what came of it.

## When something is refused

| You see | What it means | What to do |
|---|---|---|
| Your company’s assistant is not switched on yet. | Nobody has chosen one | The page names who can switch it on. Until then, what you write is saved as a task for you |
| Assistants are paused: no spending limit is set for this month. | A limit covers one month | Ask an owner or admin to set this month's |
| No spending limit is set yet, so assistants cannot start. An administrator can set one in the budget settings. | There is no budget | Ask an administrator |
| An assistant is already working on this. Wait for it to finish, or stop it first. | Your last message is still being worked on | Wait |

## What another organization can see

Nothing. Your assistant and your conversations belong to one organization.
