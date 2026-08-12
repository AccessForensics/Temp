import { Category, Box, Person, Note, Receipt, AddMore, BoxType } from '../types/notebox';
import { isPrototypeMode } from '../services/config';

// --- Default Categories ---
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'all', name: 'All', isDefault: true, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'work', name: 'Work', isDefault: true, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'personal', name: 'Personal', isDefault: true, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'family', name: 'Family', isDefault: true, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' }
];

// --- Seed Data with New Model Structures ---
const SEED_PEOPLE: Person[] = [
  { id: 'person-susan', name: 'Susan', linkedBoxId: 'box-2', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'person-deborah', name: 'Deborah', linkedBoxId: 'box-1', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'person-alex', name: 'Alex', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'person-jamie', name: 'Jamie', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'person-laura-b', name: 'Laura B', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'person-laura-c', name: 'Laura C', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' }
];

const SEED_BOXES: Box[] = [
  { id: 'box-1', name: 'Mom', categoryId: 'family', type: 'person', displayStyle: 'initial', personIds: ['person-deborah'], noteCount: 1, lastNoteAt: '2026-03-02T18:40:00Z', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'box-2', name: 'Boss', categoryId: 'work', type: 'person', displayStyle: 'photo', personIds: ['person-susan', 'person-alex'], noteCount: 1, lastNoteAt: '2026-03-04T10:15:00Z', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'box-3', name: 'Apartment', categoryId: 'personal', type: 'situation', displayStyle: 'name_only', personIds: ['person-jamie'], noteCount: 1, lastNoteAt: '2026-03-03T11:20:00Z', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'box-4', name: 'HR situation', categoryId: 'work', type: 'situation', displayStyle: 'name_only', personIds: [], noteCount: 0, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'box-5', name: 'Team meeting', categoryId: 'work', type: 'event', displayStyle: 'initial', personIds: ['person-alex'], noteCount: 0, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'box-6', name: 'Client issue', categoryId: 'work', type: 'situation', displayStyle: 'initial', personIds: ['person-alex'], noteCount: 0, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' }
];

const SEED_RECEIPTS: Receipt[] = [
  { id: 'receipt-1', noteId: 'note-1', type: 'screenshot', title: 'screenshot.png', hasExtractedText: true, useInResponse: true, extractedText: 'Original invoice total: $140.00. Payment completed successfully via bank transfer.', createdAt: '2026-03-04T10:15:00Z' },
  { id: 'receipt-2', noteId: 'note-1', type: 'pdf', title: 'email_pdf_export.pdf', hasExtractedText: false, useInResponse: false, createdAt: '2026-03-04T10:15:00Z' },
  { id: 'receipt-3', noteId: 'note-2', type: 'pdf', title: 'receipt.pdf', hasExtractedText: false, useInResponse: false, createdAt: '2026-03-02T18:40:00Z' },
  { id: 'receipt-4', noteId: 'note-3', type: 'screenshot', title: 'chat_log.png', hasExtractedText: false, useInResponse: false, createdAt: '2026-03-03T11:20:00Z' }
];

const SEED_ADD_MORES: AddMore[] = [
  { id: 'addmore-1', noteId: 'note-1', text: 'Meeting moved after I asked.', personIds: ['person-susan'], receiptIds: [], createdAt: '2026-03-04T14:30:00Z' }
];

const SEED_NOTES: Note[] = [
  {
    id: 'note-1',
    boxId: 'box-2',
    text: 'She said I never sent it, but the screenshot says otherwise.',
    personIds: ['person-susan', 'person-alex'],
    receiptIds: ['receipt-1', 'receipt-2'],
    addMoreIds: ['addmore-1'],
    createdAt: '2026-03-04T10:15:00Z',
    updatedAt: '2026-03-04T10:15:00Z',
    perspectives: {
      aligned: 'You did what was reasonable by confirming and checking in. Susan’s statement that you never sent it is directly contradicted by your records.',
      objective: 'A documentation trail exists showing the communication was sent. The discrepancy could stem from communication issues or missed messages on Susan’s end.',
      unfiltered: 'This is simple deflection. She forgot or didn’t look, and tried to blame you. Keep the screenshot saved.'
    }
  },
  {
    id: 'note-2',
    boxId: 'box-1',
    text: 'I want to remember exactly how this was handled.',
    personIds: ['person-deborah'],
    receiptIds: ['receipt-3'],
    addMoreIds: [],
    createdAt: '2026-03-02T18:40:00Z',
    updatedAt: '2026-03-02T18:40:00Z',
    perspectives: {
      aligned: 'Saving this receipt protects the timeline of events. It is a proactive and smart step.',
      objective: 'The note contains minimal context other than referring to a receipt. It documents a specific transactional moment.',
      unfiltered: 'This is an objective record. If anyone questions when or how it was done, the receipt has the answer.'
    }
  },
  {
    id: 'note-3',
    boxId: 'box-3',
    text: 'Conversation about the sublet. Keys will be left under the mat on Tuesday.',
    personIds: ['person-jamie'],
    receiptIds: ['receipt-4'],
    addMoreIds: [],
    createdAt: '2026-03-03T11:20:00Z',
    updatedAt: '2026-03-03T11:20:00Z',
    perspectives: {
      aligned: 'It is good practice to note down sublet and key arrangements so there are no surprises or lost access.',
      objective: 'A straightforward note of logistical key arrangements on a specific day.',
      unfiltered: 'Always save sublet arrangements. If the key isn’t there, you have the exact log of what was agreed.'
    }
  }
];

// --- Sample Onboarding Data ---
export const SAMPLE_PEOPLE: Person[] = [
  { id: 'person-maya', name: 'Maya', createdAt: '2026-07-12T17:12:00Z', updatedAt: '2026-07-12T17:12:00Z' },
  { id: 'person-jess', name: 'Jess', createdAt: '2026-07-12T17:12:00Z', updatedAt: '2026-07-12T17:12:00Z' }
];

export const SAMPLE_BOX: Box = {
  id: "sample-birthday-dinner",
  name: "Birthday Dinner",
  categoryId: "personal",
  type: "event",
  displayStyle: "initial",
  personIds: ["person-maya", "person-jess"],
  noteCount: 1,
  lastNoteAt: '2026-07-12T17:12:00Z',
  isSample: true,
  createdAt: '2026-07-12T17:12:00Z',
  updatedAt: '2026-07-12T17:12:00Z'
};

export const SAMPLE_RECEIPTS: Receipt[] = [
  { id: 'sample-receipt-screenshot', noteId: 'sample-note-birthday-dinner', type: 'screenshot', title: 'Text thread', hasExtractedText: true, useInResponse: true, extractedText: 'Maya: Why are you making this so complicated? Jess: Yeah, I am confused too.', createdAt: '2026-07-12T17:12:00Z' },
  { id: 'sample-receipt-reservation', noteId: 'sample-note-birthday-dinner', type: 'image', title: 'Reservation confirmed', hasExtractedText: true, useInResponse: true, extractedText: 'Reservation: Bistro 101. Guests: 3. Time: 7:30 PM. Deposit Paid: $50.00.', createdAt: '2026-07-12T17:12:00Z' }
];

export const SAMPLE_ADD_MORES: AddMore[] = [
  { id: 'sample-addmore-1', noteId: 'sample-note-birthday-dinner', text: 'Jess texted later that she also never got the final time.', personIds: ['person-jess'], receiptIds: [], createdAt: '2026-07-12T17:12:00Z' }
];

export const SAMPLE_NOTE: Note = {
  id: "sample-note-birthday-dinner",
  boxId: "sample-birthday-dinner",
  text: "Maya said I was making the dinner complicated when I asked what time we were meeting. But I had already asked twice, booked the reservation, and paid the deposit.",
  personIds: ["person-maya", "person-jess"],
  receiptIds: ["sample-receipt-screenshot", "sample-receipt-reservation"],
  addMoreIds: ["sample-addmore-1"],
  isSample: true,
  createdAt: '2026-07-12T17:12:00Z',
  updatedAt: '2026-07-12T17:12:00Z',
  perspectives: {
    aligned: "You were not being difficult. You were trying to get basic information after already doing the organizing. It makes sense that Maya’s response bothered you, because the screenshot and receipt show you were carrying the logistics, not creating the problem.",
    objective: "A fair outside read is that Maya may have felt pressured or annoyed in the moment, especially if she did not realize you had already handled the reservation and deposit. But the saved context still matters: your question was practical, repeated because it had not been answered, and tied to an actual plan you were managing.",
    unfiltered: "No, this is not you “making it complicated.” This is you doing the invisible work, then getting blamed for asking for the information required to finish the work. The screenshot is the whole point, because without it, she gets to make you sound dramatic. With it, the context is sitting right there."
  }
};

interface StoreState {
  categories: Category[];
  boxes: Box[];
  people: Person[];
  notes: Note[];
  receipts: Receipt[];
  addMores: AddMore[];
  isAddMoreAvailable: boolean;
}

let storeState: StoreState = {
  categories: [],
  boxes: [],
  people: [],
  notes: [],
  receipts: [],
  addMores: [],
  isAddMoreAvailable: true
};

// --- Listeners for React components ---
type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach(l => l());
}

// --- Load / Save from Local Storage ---
export function loadStore() {
  if (typeof window === 'undefined') return;
  try {
    const categoriesStr = localStorage.getItem('nb_categories_v2');
    storeState.categories = categoriesStr ? JSON.parse(categoriesStr) : DEFAULT_CATEGORIES;

    if (!isPrototypeMode()) {
      // Production mode: Private records are NOT saved/loaded from localStorage
      storeState.boxes = [];
      storeState.people = [];
      storeState.receipts = [];
      storeState.addMores = [];
      storeState.notes = [];
    } else {
      // Prototype mode: Local isolated mockup storage
      const boxesStr = localStorage.getItem('nb_boxes_v2');
      const peopleStr = localStorage.getItem('nb_people_v2');
      const notesStr = localStorage.getItem('nb_notes_v2');
      const receiptsStr = localStorage.getItem('nb_receipts_v2');
      const addMoresStr = localStorage.getItem('nb_add_mores_v2');

      // Default loading: only load SAMPLE onboarding box/note, no real-looking seed Boxes
      storeState.boxes = boxesStr ? JSON.parse(boxesStr) : [SAMPLE_BOX];
      storeState.people = peopleStr ? JSON.parse(peopleStr) : [...SAMPLE_PEOPLE];
      storeState.receipts = receiptsStr ? JSON.parse(receiptsStr) : [...SAMPLE_RECEIPTS];
      storeState.addMores = addMoresStr ? JSON.parse(addMoresStr) : [...SAMPLE_ADD_MORES];
      storeState.notes = notesStr ? JSON.parse(notesStr) : [SAMPLE_NOTE];
    }
  } catch (err) {
    console.error('Error loading store:', err);
    storeState.categories = DEFAULT_CATEGORIES;
    storeState.boxes = [SAMPLE_BOX];
    storeState.people = [...SAMPLE_PEOPLE];
    storeState.receipts = [...SAMPLE_RECEIPTS];
    storeState.addMores = [...SAMPLE_ADD_MORES];
    storeState.notes = [SAMPLE_NOTE];
  }
}

export function saveStore() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('nb_categories_v2', JSON.stringify(storeState.categories));
    
    if (isPrototypeMode()) {
      // Private records are ONLY stored in localStorage under prototype mode
      localStorage.setItem('nb_boxes_v2', JSON.stringify(storeState.boxes));
      localStorage.setItem('nb_people_v2', JSON.stringify(storeState.people));
      localStorage.setItem('nb_notes_v2', JSON.stringify(storeState.notes));
      localStorage.setItem('nb_receipts_v2', JSON.stringify(storeState.receipts));
      localStorage.setItem('nb_add_mores_v2', JSON.stringify(storeState.addMores));
    }
  } catch (err) {
    console.error('Error saving store:', err);
  }
}

// Initial load
loadStore();

// --- Getters for raw arrays ---
export function getCategories() { return storeState.categories; }
export function getBoxes() { return storeState.boxes; }
export function getPeople() { return storeState.people; }
export function getNotes() { return storeState.notes; }
export function getReceipts() { return storeState.receipts; }
export function getAddMores() { return storeState.addMores; }

export function setStoreBoxes(boxes: Box[]) {
  storeState.boxes = boxes;
  saveStore();
  notify();
}

export function setStoreCategories(categories: Category[]) {
  storeState.categories = categories;
  saveStore();
  notify();
}

export function setStorePeople(people: Person[]) {
  storeState.people = people;
  saveStore();
  notify();
}

export function setStoreNotes(notes: Note[]) {
  storeState.notes = notes;
  saveStore();
  notify();
}

export function setStoreReceipts(receipts: Receipt[]) {
  storeState.receipts = receipts;
  saveStore();
  notify();
}

export function setStoreAddMores(addMores: AddMore[]) {
  storeState.addMores = addMores;
  saveStore();
  notify();
}

export function setAddMoreAvailable(available: boolean) {
  storeState.isAddMoreAvailable = available;
  notify();
}

// --- REQUIRED SELECTOR FUNCTIONS ---

export function getReceiptsForNote(noteId: string): Receipt[] {
  return storeState.receipts.filter(r => r.noteId === noteId && !r.deletedAt);
}

export function getAddMoresForNote(noteId: string): AddMore[] {
  return storeState.addMores.filter(am => am.noteId === noteId && !am.deletedAt);
}

export function getBoxById(id: string): Box | null {
  const isSampleActive = typeof window !== 'undefined' && localStorage.getItem('nb_selected_setup_path') === 'sample';
  const box = storeState.boxes.find(b => b.id === id);
  if (!box || box.deletedAt) return null;
  if (box.isSample && !isSampleActive) return null;
  return box;
}

export function getNoteById(id: string): Note | null {
  const isSampleActive = typeof window !== 'undefined' && localStorage.getItem('nb_selected_setup_path') === 'sample';
  const note = storeState.notes.find(n => n.id === id);
  if (!note || note.deletedAt) return null;
  if (note.isSample && !isSampleActive) return null;
  return note;
}

export function getPersonById(id: string): Person | null {
  const p = storeState.people.find(p => p.id === id);
  if (!p || p.deletedAt) return null;
  return p;
}

export function getActiveBoxes(): Box[] {
  const isSampleActive = typeof window !== 'undefined' && localStorage.getItem('nb_selected_setup_path') === 'sample';
  return storeState.boxes.filter(box => {
    if (box.archivedAt || box.deletedAt) return false;
    if (box.isSample && !isSampleActive) return false;
    return true;
  });
}

export function getCountableActiveBoxes(): Box[] {
  return storeState.boxes.filter(box => {
    if (box.archivedAt || box.deletedAt) return false;
    if (box.isSample) return false; // sample boxes do not count towards user limits
    return true;
  });
}

export function getBoxesForCategory(categoryId: string): Box[] {
  const activeBoxes = getActiveBoxes();
  
  let filtered = activeBoxes;
  if (categoryId !== 'all') {
    filtered = activeBoxes.filter(box => box.categoryId === categoryId);
  }

  // Sort by lastNoteAt desc, or createdAt desc
  return [...filtered].sort((a, b) => {
    const aTime = a.lastNoteAt || a.createdAt;
    const bTime = b.lastNoteAt || b.createdAt;
    return new Date(bTime).getTime() - new Date(aTime).getTime();
  });
}

export function getMostRecentBoxForCategory(categoryId: string): Box | null {
  const boxes = getBoxesForCategory(categoryId);
  return boxes.length > 0 ? (boxes[0] || null) : null;
}

export function getCategorySummaries(): { id: string; name: string; boxCount: number; noteCount: number }[] {
  const activeBoxes = getActiveBoxes();
  return storeState.categories.map(cat => {
    const catBoxes = activeBoxes.filter(b => cat.id === 'all' || b.categoryId === cat.id);
    const boxCount = catBoxes.length;
    const noteCount = catBoxes.reduce((acc, box) => {
      const boxNotes = getNotesForBox(box.id);
      return acc + boxNotes.length;
    }, 0);
    return {
      id: cat.id,
      name: cat.name,
      boxCount,
      noteCount
    };
  });
}

export function getNotesForBox(boxId: string): Note[] {
  const isSampleActive = typeof window !== 'undefined' && localStorage.getItem('nb_selected_setup_path') === 'sample';
  return storeState.notes.filter(note => {
    if (note.deletedAt) return false;
    if (note.isSample && !isSampleActive) return false;
    return note.boxId === boxId;
  });
}

export function getCountableNotesForBox(boxId: string): Note[] {
  return storeState.notes.filter(note => note.boxId === boxId && !note.deletedAt && !note.isSample);
}

export function getRecentNotesForBox(boxId: string, limit?: number): Note[] {
  const boxNotes = getNotesForBox(boxId);
  // Sort by createdAt desc
  const sorted = [...boxNotes].sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
  return limit ? sorted.slice(0, limit) : sorted;
}

export function getPeopleForBox(boxId: string): Person[] {
  const box = storeState.boxes.find(b => b.id === boxId && !b.deletedAt);
  if (!box) return [];

  // Union of box.personIds and personIds of all notes in this box
  const notePersonIds = getNotesForBox(boxId).flatMap(note => note.personIds);

  const allIds = Array.from(new Set([...box.personIds, ...notePersonIds]));
  return storeState.people.filter(p => allIds.includes(p.id) && !p.deletedAt);
}

export function getPeopleForNote(noteId: string): Person[] {
  const note = storeState.notes.find(n => n.id === noteId && !n.deletedAt);
  if (!note) return [];

  const addMoresInNote = getAddMoresForNote(noteId);
  const addMorePersonIds = addMoresInNote.flatMap(am => am.personIds);

  const allIds = Array.from(new Set([...note.personIds, ...addMorePersonIds]));
  return storeState.people.filter(p => allIds.includes(p.id) && !p.deletedAt);
}

export function getBoxesForPerson(personId: string): Box[] {
  return getActiveBoxes().filter(box => 
    box.personIds.includes(personId) || box.linkedPersonId === personId
  );
}

export function getNotesForPerson(personId: string): Note[] {
  const isSampleActive = typeof window !== 'undefined' && localStorage.getItem('nb_selected_setup_path') === 'sample';
  return storeState.notes.filter(note => {
    if (note.deletedAt) return false;
    if (note.isSample && !isSampleActive) return false;
    if (note.personIds.includes(personId)) return true;
    const noteAddMores = getAddMoresForNote(note.id);
    return noteAddMores.some(am => am.personIds.includes(personId));
  });
}

export function searchNotes(query: string, scope?: { boxId?: string; categoryId?: string }): any[] {
  if (!query.trim()) return [];
  const lowercaseQuery = query.toLowerCase();
  const isSampleActive = typeof window !== 'undefined' && localStorage.getItem('nb_selected_setup_path') === 'sample';

  // Search through active notes
  let notesToSearch = storeState.notes.filter(n => {
    if (n.deletedAt) return false;
    if (n.isSample && !isSampleActive) return false;
    return true;
  });

  if (scope?.boxId) {
    notesToSearch = notesToSearch.filter(n => n.boxId === scope.boxId);
  } else if (scope?.categoryId && scope.categoryId !== 'all') {
    const categoryBoxes = getBoxesForCategory(scope.categoryId).map(b => b.id);
    notesToSearch = notesToSearch.filter(n => categoryBoxes.includes(n.boxId));
  }

  const results: any[] = [];

  notesToSearch.forEach(note => {
    const box = storeState.boxes.find(b => b.id === note.boxId && !b.deletedAt);
    if (!box || box.archivedAt) return;
    if (box.isSample && !isSampleActive) return;

    let matchType: 'text' | 'addmore' | 'person' | 'ocr' | 'box' | null = null;
    let snippet = '';
    let matchedKeyword = '';
    let personTag = '';
    let hasReceipts = note.receiptIds.length > 0;

    // 1. Box name match
    if (box.name.toLowerCase().includes(lowercaseQuery)) {
      matchType = 'box';
      snippet = box.name;
      matchedKeyword = box.name;
    }

    // 2. Note text match
    if (!matchType && note.text.toLowerCase().includes(lowercaseQuery)) {
      matchType = 'text';
      snippet = note.text;
      matchedKeyword = query;
    }

    // 3. People name match
    if (!matchType) {
      const people = getPeopleForNote(note.id);
      const matchedPerson = people.find(p => p.name.toLowerCase().includes(lowercaseQuery));
      if (matchedPerson) {
        matchType = 'person';
        snippet = `Tagged: ${matchedPerson.name}`;
        matchedKeyword = matchedPerson.name;
        personTag = matchedPerson.name;
      }
    }

    // 4. Add more block text match
    if (!matchType) {
      const noteAddMores = storeState.addMores.filter(am => am.noteId === note.id);
      const matchedAddMore = noteAddMores.find(am => am.text.toLowerCase().includes(lowercaseQuery));
      if (matchedAddMore) {
        matchType = 'addmore';
        snippet = matchedAddMore.text;
        matchedKeyword = query;
      }
    }

    // 5. OCR text match (only if extracted and exists)
    if (!matchType) {
      const noteReceipts = storeState.receipts.filter(r => r.noteId === note.id && r.hasExtractedText && r.extractedText);
      const matchedReceipt = noteReceipts.find(r => r.extractedText && r.extractedText.toLowerCase().includes(lowercaseQuery));
      if (matchedReceipt) {
        matchType = 'ocr';
        snippet = `Found in receipt: ${matchedReceipt.extractedText}`;
        matchedKeyword = query;
      }
    }

    if (matchType) {
      results.push({
        note,
        box,
        matchType,
        snippet,
        matchedKeyword,
        personTag,
        hasReceipts,
        date: new Date(note.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
      });
    }
  });

  return results;
}

export function getSearchResults(query: string, scope?: { boxId?: string; categoryId?: string }): any[] {
  return searchNotes(query, scope);
}

// --- STATE MUTATORS WITH LOCALSTORAGE + NOTIFICATION ---

export function subscribeToStore(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function upsertStoreCategory(category: Category): Category {
  const index = storeState.categories.findIndex(c => c.id === category.id);
  if (index >= 0) {
    storeState.categories[index] = category;
  } else {
    storeState.categories.push(category);
  }
  saveStore();
  notify();
  return category;
}

export function createBox(input: {
  name: string;
  categoryId: string;
  type?: BoxType;
  displayStyle?: "photo" | "initial" | "name_only";
  displayImageUri?: string;
  personIds?: string[];
  isSample?: boolean;
}): Box {
  // Use pseudo-UUID generation as required by Part 4 (no Date.now() for production object IDs)
  const id = input.isSample ? 'sample-birthday-dinner' : 'box-' + Math.random().toString(36).substr(2, 9);
  
  let normalizedStyle: "photo" | "initial" | "name_only" = 'initial';
  if (input.displayStyle === 'photo') normalizedStyle = 'photo';
  if ((input.displayStyle as string) === 'name_for_only' || input.displayStyle === 'name_only' || (input.displayStyle as string) === 'nameOnly') normalizedStyle = 'name_only';

  const resolvedCategoryId = (() => {
    if (input.categoryId) return input.categoryId;
    const personalCat = storeState.categories.find(c => c.name.toLowerCase() === 'personal' || c.id === 'personal');
    if (personalCat) return personalCat.id;
    throw new Error('Category ID is required and default Personal Category is missing.');
  })();

  const newBox: Box = {
    id,
    name: input.name,
    categoryId: resolvedCategoryId,
    type: input.type || 'unspecified',
    displayStyle: normalizedStyle,
    displayImageUri: input.displayImageUri,
    personIds: input.personIds || [],
    noteCount: 0,
    isSample: input.isSample || false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  storeState.boxes.push(newBox);
  saveStore();
  notify();
  return newBox;
}

export function updateBox(boxId: string, updates: Partial<Box>) {
  storeState.boxes = storeState.boxes.map(box => {
    if (box.id === boxId) {
      return { ...box, ...updates, updatedAt: new Date().toISOString() };
    }
    return box;
  });
  saveStore();
  notify();
}

export function createPerson(name: string, linkedBoxId?: string): Person {
  const existing = storeState.people.find(p => p.name.toLowerCase() === name.toLowerCase());
  if (existing) return existing;

  const id = 'person-' + Math.random().toString(36).substr(2, 9);
  const newPerson: Person = {
    id,
    name,
    linkedBoxId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  storeState.people.push(newPerson);
  saveStore();
  notify();
  return newPerson;
}

export function createNote(input: {
  boxId: string;
  text: string;
  personIds: string[];
  receiptIds: string[];
  addMoreIds: string[];
  isSample?: boolean;
}): Note {
  const id = input.isSample ? 'sample-note-birthday-dinner' : 'note-' + Math.random().toString(36).substr(2, 9);
  const newNote: Note = {
    id,
    boxId: input.boxId,
    text: input.text,
    personIds: input.personIds,
    receiptIds: input.receiptIds,
    addMoreIds: input.addMoreIds,
    isSample: input.isSample || false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    perspectives: {
      aligned: 'A supportive read of the saved Note based on active Box context.',
      objective: 'A neutral read of the saved Note timeline.',
      unfiltered: 'A direct, honest read of the emotional dynamics in this Note.'
    }
  };

  storeState.notes.push(newNote);

  // Update box metadata
  storeState.boxes = storeState.boxes.map(box => {
    if (box.id === input.boxId) {
      return {
        ...box,
        noteCount: box.noteCount + 1,
        lastNoteAt: newNote.createdAt,
        updatedAt: new Date().toISOString()
      };
    }
    return box;
  });

  saveStore();
  notify();
  return newNote;
}

export function deleteNote(noteId: string) {
  const note = storeState.notes.find(n => n.id === noteId);
  if (!note) return;

  const deleteTime = new Date().toISOString();

  // Soft delete note: set deletedAt
  storeState.notes = storeState.notes.map(n => {
    if (n.id === noteId) {
      return { ...n, deletedAt: deleteTime, updatedAt: deleteTime };
    }
    return n;
  });

  // Cascade soft-deletion of receipts and addMores belonging to the deleted note
  storeState.receipts = storeState.receipts.map(r => {
    if (r.noteId === noteId) {
      return { ...r, deletedAt: deleteTime, updatedAt: deleteTime };
    }
    return r;
  });
  storeState.addMores = storeState.addMores.map(am => {
    if (am.noteId === noteId) {
      return { ...am, deletedAt: deleteTime, updatedAt: deleteTime };
    }
    return am;
  });

  // Decrement box count using remaining active notes
  storeState.boxes = storeState.boxes.map(box => {
    if (box.id === note.boxId) {
      const remainingNotes = storeState.notes.filter(n => n.boxId === box.id && !n.deletedAt);
      const sorted = [...remainingNotes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return {
        ...box,
        noteCount: Math.max(0, box.noteCount - 1),
        lastNoteAt: sorted[0] ? sorted[0].createdAt : undefined,
        updatedAt: deleteTime
      };
    }
    return box;
  });

  saveStore();
  notify();
}

export function createReceipt(input: {
  noteId: string;
  type: "screenshot" | "image" | "pdf" | "audio" | "link";
  title: string;
  uri?: string;
  hasExtractedText: boolean;
  useInResponse: boolean;
}): Receipt {
  const parentNote = storeState.notes.find(n => n.id === input.noteId && !n.deletedAt);
  if (!parentNote) {
    throw new Error(`Parent note with id ${input.noteId} not found or deleted.`);
  }

  const id = 'receipt-' + Math.random().toString(36).substr(2, 9);
  const newReceipt: Receipt = {
    id,
    noteId: input.noteId,
    type: input.type,
    title: input.title,
    uri: input.uri,
    hasExtractedText: input.hasExtractedText,
    useInResponse: input.useInResponse,
    createdAt: new Date().toISOString()
  };

  storeState.receipts.push(newReceipt);

  // update note with the reference
  storeState.notes = storeState.notes.map(note => {
    if (note.id === input.noteId) {
      return {
        ...note,
        receiptIds: Array.from(new Set([...(note.receiptIds || []), id])),
        updatedAt: new Date().toISOString()
      };
    }
    return note;
  });

  saveStore();
  notify();
  return newReceipt;
}

export function createAddMore(input: {
  noteId: string;
  text: string;
  personIds: string[];
  receiptIds: string[];
}): AddMore {
  const parentNote = storeState.notes.find(n => n.id === input.noteId && !n.deletedAt);
  if (!parentNote) {
    throw new Error(`Parent note with id ${input.noteId} not found or deleted.`);
  }

  const id = 'addmore-' + Math.random().toString(36).substr(2, 9);
  const newAddMore: AddMore = {
    id,
    noteId: input.noteId,
    text: input.text,
    personIds: input.personIds,
    receiptIds: input.receiptIds,
    createdAt: new Date().toISOString()
  };

  storeState.addMores.push(newAddMore);

  // update note with the reference
  let boxIdToUpdate: string | undefined = undefined;
  storeState.notes = storeState.notes.map(note => {
    if (note.id === input.noteId) {
      boxIdToUpdate = note.boxId;
      return {
        ...note,
        addMoreIds: Array.from(new Set([...(note.addMoreIds || []), id])),
        updatedAt: new Date().toISOString()
      };
    }
    return note;
  });

  if (boxIdToUpdate) {
    const now = new Date().toISOString();
    storeState.boxes = storeState.boxes.map(box => {
      if (box.id === boxIdToUpdate) {
        return {
          ...box,
          lastNoteAt: now,
          updatedAt: now
        };
      }
      return box;
    });
  }

  saveStore();
  notify();
  return newAddMore;
}

export function clearSampleContent() {
  storeState.boxes = storeState.boxes.filter(b => !b.isSample && b.id !== 'sample-birthday-dinner');
  storeState.notes = storeState.notes.filter(n => !n.isSample && n.id !== 'sample-note-birthday-dinner');
  storeState.receipts = storeState.receipts.filter(r => !r.id.startsWith('sample-') && r.noteId !== 'sample-note-birthday-dinner');
  storeState.addMores = storeState.addMores.filter(am => !am.id.startsWith('sample-') && am.noteId !== 'sample-note-birthday-dinner');
  storeState.people = storeState.people.filter(p => p.id !== 'person-maya' && p.id !== 'person-jess');
  saveStore();
  notify();
}

export function resetStore() {
  const isProto = isPrototypeMode();
  storeState.categories = [...DEFAULT_CATEGORIES];
  storeState.boxes = isProto ? [SAMPLE_BOX] : [];
  storeState.people = isProto ? [...SAMPLE_PEOPLE] : [];
  storeState.receipts = isProto ? [...SAMPLE_RECEIPTS] : [];
  storeState.addMores = isProto ? [...SAMPLE_ADD_MORES] : [];
  storeState.notes = isProto ? [SAMPLE_NOTE] : [];
  saveStore();
  notify();
}

export function deleteBox(boxId: string) {
  // Soft delete Box: set deletedAt
  storeState.boxes = storeState.boxes.map(b => {
    if (b.id === boxId) {
      return { ...b, deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    }
    return b;
  });
  // Also soft delete its notes
  storeState.notes = storeState.notes.map(n => {
    if (n.boxId === boxId) {
      return { ...n, deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    }
    return n;
  });
  saveStore();
  notify();
}

export function addMoreToNote(noteId: string, text: string, personIds: string[] = [], receiptIds: string[] = []) {
  return createAddMore({ noteId, text, personIds, receiptIds });
}

export function updateNotePeople(noteId: string, personIds: string[]) {
  storeState.notes = storeState.notes.map(note => {
    if (note.id === noteId) {
      return { ...note, personIds, updatedAt: new Date().toISOString() };
    }
    return note;
  });
  saveStore();
  notify();
}

export function updateNoteReceipts(noteId: string, receiptIds: string[]) {
  let boxIdToUpdate: string | undefined = undefined;
  storeState.notes = storeState.notes.map(note => {
    if (note.id === noteId) {
      boxIdToUpdate = note.boxId;
      return { ...note, receiptIds, updatedAt: new Date().toISOString() };
    }
    return note;
  });

  if (boxIdToUpdate) {
    const now = new Date().toISOString();
    storeState.boxes = storeState.boxes.map(box => {
      if (box.id === boxIdToUpdate) {
        return {
          ...box,
          lastNoteAt: now,
          updatedAt: now
        };
      }
      return box;
    });
  }
  saveStore();
  notify();
}

export function updatePerson(personId: string, updates: Partial<Person>) {
  storeState.people = storeState.people.map(p => {
    if (p.id === personId) {
      return { ...p, ...updates, updatedAt: new Date().toISOString() };
    }
    return p;
  });
  saveStore();
  notify();
}

export function deletePerson(personId: string) {
  storeState.people = storeState.people.filter(p => p.id !== personId);
  saveStore();
  notify();
}

// React custom hook for accessing state reactively
import { useState, useEffect } from 'react';

export function useNoteboxStore() {
  const [state, setState] = useState<StoreState>({ ...storeState });

  useEffect(() => {
    const unsubscribe = subscribeToStore(() => {
      setState({ ...storeState });
    });
    return unsubscribe;
  }, []);

  return {
    ...state,
    getReceiptsForNote,
    getAddMoresForNote,
    getBoxById,
    getNoteById,
    getPersonById,
    getActiveBoxes,
    getCountableActiveBoxes,
    getBoxesForCategory,
    getMostRecentBoxForCategory,
    getCategorySummaries,
    getNotesForBox,
    getCountableNotesForBox,
    getRecentNotesForBox,
    getPeopleForBox,
    getPeopleForNote,
    getBoxesForPerson,
    getNotesForPerson,
    getSearchResults,
    searchNotes,
    setStoreCategories,
    setStoreBoxes,
    setStorePeople,
    setStoreNotes,
    setStoreReceipts,
    setStoreAddMores,
    setAddMoreAvailable,
    upsertStoreCategory,
    createBox,
    updateBox,
    createPerson,
    createNote,
    deleteNote,
    createReceipt,
    createAddMore,
    clearSampleContent,
    resetStore,
    deleteBox,
    addMoreToNote,
    updateNotePeople,
    updateNoteReceipts,
    updatePerson,
    deletePerson
  };
}
