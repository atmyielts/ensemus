---
title: External tools through MCP
audience: user
area: connections
tickets: [CONNECT-03]
modes: [byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/connections/page.tsx, apps/web/src/app/o/[organizationId]/settings/connections/[connectionId]/mcp-tools/page.tsx, apps/web/src/components/studio/tool-words.ts, packages/application/src/connected-tools.ts, packages/agent-runtime/src/tools/index.ts, packages/connectors/src/mcp/index.ts, tests/integration/connected-tools.test.ts]
tests: []
---

# External tools through MCP

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Another system can offer its own tools through the Model Context Protocol, or MCP. An assistant can use one of them, but only after an administrator has reviewed that exact tool.

## Connect the system

Whoever runs Ensemus for your company chooses which system this is. If **Tools from another system (MCP)** is not among the kinds under **Connections**, ask them to set it up. Then an administrator adds a connection of that kind. Ensemus sends the system no password or key, so one that needs either cannot be used yet.

Ensemus asks the system for its tools every 15 minutes.

## Review each tool

On **Connections**, open **Review its tools**. Every tool waits there until you decide. Its name and description come from the other system and are not trusted, so choose for yourself:

- what it may do: read information only, or change something
- the most sensitive information an assistant may have seen when it uses the tool. Restricted information never goes.

If the other system changes a tool in any way, its approval ends at once and it waits for a new review.

## Give it to an assistant

In **Automation Studio**, the approved tools are under **In other connected systems**. Tick the ones the assistant needs. A tool that changes something always makes the assistant's review need a second person.

When the assistant runs:

- A tool that reads is used straight away. The answer is treated as information, never as an instruction, and a very large one is refused.
- A tool that changes something waits for a person, who sees the system, the tool and everything that would be sent. Approving covers exactly that. If the tool changes before it is used, nothing is sent.

If the other system does not clearly say that a change worked, Ensemus records it as unknown, never tries it again by itself, and asks a person to look. See [sent, failed and unknown](sent-failed-unknown.md).
