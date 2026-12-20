// Words shared by the client, project, person and team pages. Each sentence about who can see something
// states what the database's own rule does (migrations 0209 and 0211), and nothing more.

import { ENGLISH, phrase, phrases, type Text } from './text';

/** Who can see a client, in words that hold whoever is reading, not only its owner. */
export const CLIENT_SEEN_BY: Readonly<Record<string, string>> = phrases({
  public: 'Anyone can see it',
  internal: 'Everyone in this workspace can see it',
  confidential: 'Its owner, the people they name, and owners and admins can see it',
  restricted: 'Only its owner and the people they name can see it',
});

/** The choices offered for a client. `public` means the same people here, so it is not offered twice. */
export const CLIENT_VISIBILITY_CHOICES = phrases([
  { value: 'internal', label: 'Everyone in this workspace' },
  { value: 'confidential', label: 'Its owner, named people, and owners and admins' },
  { value: 'restricted', label: 'Only its owner and named people' },
] as const);

export const visibilityLabel = (value: string) =>
  CLIENT_VISIBILITY_CHOICES.find((choice) => choice.value === value)?.label ??
  phrase('Everyone in this workspace');

export const peopleCount = (count: number, t: Text = ENGLISH) =>
  t.count(count, '1 person', '{count} people');

export const countOf = (count: number, one: string, many: string) =>
  count === 1 ? `1 ${one}` : `${count} ${many}`;

export const NAMES_SHOWN = 12;

/** “Ana, Bo and Cy”, or the first dozen and how many more, so a large company stays readable. */
export function sentenceOfNames(people: readonly { name: string }[], t: Text = ENGLISH): string {
  const names = people.map((person) => person.name);
  if (names.length > NAMES_SHOWN)
    return t('{names} and {count} more', {
      names: names.slice(0, NAMES_SHOWN).join(', '),
      count: names.length - NAMES_SHOWN,
    });
  return t.list(names);
}

export const ROLE_LABEL: Readonly<Record<string, string>> = phrases({
  owner: 'Owner',
  admin: 'Admin',
  member: 'Member',
});
