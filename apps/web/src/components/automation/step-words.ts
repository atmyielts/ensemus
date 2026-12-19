// What an assistant's step is called on the automation pages. English shows the step's own name, the one typed
// into the approval rules. The other languages say what it does.
import { parseConnectedToolId } from '@ensemus/domain/connected-tools';
import { businessActionWords } from '@/lib/business-action-payload';
import { phrase, phrases, type Text } from '@/lib/text';

const STEPS: Readonly<Record<string, string>> = phrases({
  'work.read': 'Read the work',
  'work.review': 'Review this work',
  'artifact.read_text': 'Read attached files',
  'artifact.draft.create': 'Prepare a draft file',
  'email.send': 'Send an email',
  'agent.delegate': 'Ask another assistant for help',
  'gmail.search': 'Search Gmail',
  'gmail.read_thread': 'Read a Gmail conversation',
  'gmail.create_draft': 'Save a draft in Gmail',
  'gmail.send': 'Send an email from Gmail',
  'drive.search': 'Search Google Drive',
  'drive.create_file': 'Create a file in Google Drive',
  'docs.read': 'Read a Google document',
  'docs.edit': 'Edit a Google document',
  'sheets.read_range': 'Read a Google sheet',
  'sheets.write_range': 'Write cells in a Google sheet',
  'calendar.list_events': 'Read the calendar',
  'calendar.create_event': 'Create a calendar event',
  'calendar.update_event': 'Change a calendar event',
  'outlook.search': 'Search Outlook',
  'outlook.read_thread': 'Read an Outlook conversation',
  'outlook.create_draft': 'Save a draft in Outlook',
  'outlook.send': 'Send an email from Outlook',
  'onedrive.search': 'Search OneDrive',
  'onedrive.create_file': 'Create a file in OneDrive',
  'word.read': 'Read a Word document',
  'excel.read_range': 'Read an Excel workbook',
  'excel.write_range': 'Write cells in an Excel workbook',
  'teams.post_message': 'Post a message in a Teams channel',
});

function inWords(id: string): string | null {
  const connected = parseConnectedToolId(id);
  if (connected)
    return id.startsWith('mcp.read')
      ? phrase('Read something in a connected system')
      : phrase('Change something in a connected system');
  return STEPS[id] ?? businessActionWords(id);
}

/** With `named`, the step's own name follows in brackets, so it can be copied into the approval rules. */
export function stepName(id: string, t: Text, named = false): string {
  if (t.language === 'en') return id;
  const words = inWords(id);
  if (!words) return id;
  return named ? `${t(words)} (${id})` : t(words);
}
