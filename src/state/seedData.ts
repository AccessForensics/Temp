import { Pattern } from '../types';
type Box = any;
type Note = any;
type Person = any;

export const initialBoxes: Box[] = [
  { id: 'box-1', name: 'Mom', displayStyle: 'initial', category: 'Family' },
  { id: 'box-2', name: 'Work', displayStyle: 'photo', category: 'Work' },
  { id: 'box-3', name: 'Apartment', displayStyle: 'name_only', category: 'Personal' },
];

export const initialNotes: Note[] = [
  {
    id: 'note-1',
    boxId: 'box-2',
    text: 'She said I never sent it, but the screenshot says otherwise.',
    receipts: ['screenshot.png', 'email_pdf_export.pdf'],
    people: ['person-susan', 'person-alex'],
    perspectives: {
      aligned: 'A supportive read of the saved Note.',
      objective: 'A neutral read of the saved Note.',
      unfiltered: 'A direct read of the saved Note.',
    },
    addMoreBlocks: [
      {
        text: 'Meeting moved after I asked.',
        timestamp: '2026-03-04 14:30',
        receipts: ['screenshot.png'],
        people: ['person-susan'],
      },
    ],
    timestamp: '2026-03-04 10:15',
  },
  {
    id: 'note-2',
    boxId: 'box-1',
    text: 'I want to remember exactly how this was handled.',
    receipts: ['receipt.pdf'],
    people: ['person-deborah'],
    perspectives: {
      aligned: 'A supportive read of the saved Note.',
      objective: 'A neutral read of the saved Note.',
      unfiltered: 'A direct read of the saved Note.',
    },
    addMoreBlocks: [],
    timestamp: '2026-03-02 18:40',
  },
  {
    id: 'note-3',
    boxId: 'box-3',
    text: 'Conversation about the sublet. Keys will be left under the mat on Tuesday.',
    receipts: ['chat_log.png'],
    people: ['person-jamie'],
    perspectives: {
      aligned: 'A supportive read of the saved Note.',
      objective: 'A neutral read of the saved Note.',
      unfiltered: 'A direct read of the saved Note.',
    },
    addMoreBlocks: [],
    timestamp: '2026-03-03 11:20',
  },
];

export const initialPatterns: Pattern[] = [
  {
    id: 'pattern-1',
    title: 'Repeated schedule changes',
    explanation: 'Several saved Notes mention plans changing after you asked for clarity.',
    supportingSnippets: [
      { date: 'Yesterday', boxName: 'Work', excerpt: 'Meeting moved after I asked.' },
      { date: 'Monday', boxName: 'Work', excerpt: 'The time changed again after I followed up.' },
    ],
  },
];

export const initialPeopleList = [
  'Susan',
  'Deborah',
  'Alex',
  'Jamie'
];

export const initialPeople: Person[] = [
  {
    id: 'person-susan',
    name: 'Susan',
    fullName: 'Susan Chen',
    contextLabel: 'Work Manager',
    aliases: [
      { name: 'Susan', scope: 'Everywhere' },
      { name: 'my manager', scope: 'Work' }
    ],
    boxIds: ['box-2'],
    confirmedNoteIds: ['note-1'],
    possibleNoteIds: []
  },
  {
    id: 'person-deborah',
    name: 'Deborah',
    fullName: 'Deborah Miller',
    contextLabel: 'Mother',
    aliases: [
      { name: 'Deborah', scope: 'Everywhere' },
      { name: 'Mom', scope: 'Everywhere' }
    ],
    boxIds: ['box-1'],
    confirmedNoteIds: ['note-2'],
    possibleNoteIds: []
  },
  {
    id: 'person-alex',
    name: 'Alex',
    fullName: 'Alex Carter',
    contextLabel: 'Roommate',
    aliases: [
      { name: 'Alex', scope: 'Everywhere' }
    ],
    boxIds: ['box-2'],
    confirmedNoteIds: ['note-1'],
    possibleNoteIds: []
  },
  {
    id: 'person-jamie',
    name: 'Jamie',
    fullName: 'Jamie Lee',
    contextLabel: 'Sublet Tenant',
    aliases: [
      { name: 'Jamie', scope: 'Everywhere' }
    ],
    boxIds: ['box-3'],
    confirmedNoteIds: ['note-3'],
    possibleNoteIds: []
  },
  {
    id: 'person-laura-b',
    name: 'Laura',
    fullName: 'Laura Bennett',
    contextLabel: 'Mother-in-law',
    aliases: [
      { name: 'Laura', scope: 'Everywhere' },
      { name: 'MIL', scope: 'Everywhere' }
    ],
    boxIds: ['box-1'],
    confirmedNoteIds: [],
    possibleNoteIds: []
  },
  {
    id: 'person-laura-c',
    name: 'Laura',
    fullName: 'Laura Chen',
    contextLabel: 'Work Marketing',
    aliases: [
      { name: 'Laura', scope: 'Everywhere' },
      { name: 'Laura from work', scope: 'Work' }
    ],
    boxIds: ['box-2'],
    confirmedNoteIds: [],
    possibleNoteIds: []
  }
];
