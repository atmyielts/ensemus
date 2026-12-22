// Conversations under the day they were last written in, as any chat lists them (ADR-083).

export type ChatDay = 'Today' | 'Yesterday' | 'Earlier';

const DAY = 86_400_000;

/** `offset` is the reader's minutes ahead of UTC. The order within a day stays as it was given. */
export function chatDays<Each extends { at: string }>(
  chats: readonly Each[],
  now: string,
  offset: number,
): { day: ChatDay; chats: Each[] }[] {
  const dayOf = (iso: string) => Math.floor((Date.parse(iso) + offset * 60_000) / DAY);
  const today = dayOf(now);
  const groups: { day: ChatDay; chats: Each[] }[] = [
    { day: 'Today', chats: [] },
    { day: 'Yesterday', chats: [] },
    { day: 'Earlier', chats: [] },
  ];
  for (const chat of chats)
    groups[Math.min(2, Math.max(0, today - dayOf(chat.at)))]!.chats.push(chat);
  return groups.filter((group) => group.chats.length > 0);
}
