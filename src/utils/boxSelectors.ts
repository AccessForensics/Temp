import { 
  getRecentNotesForBox, 
  getPeopleForBox, 
  getActiveBoxes, 
  getCountableActiveBoxes, 
  getNotesForBox, 
  getCountableNotesForBox,
  getNotes,
  getBoxById,
  getReceiptsForNote,
  getNoteById,
  getPersonById
} from '../state/noteboxStore';
import { Box, Note } from '../types/notebox';

export { 
  getRecentNotesForBox, 
  getPeopleForBox, 
  getActiveBoxes, 
  getCountableActiveBoxes, 
  getNotesForBox, 
  getCountableNotesForBox, 
  getBoxById,
  getReceiptsForNote,
  getNoteById,
  getPersonById
};

export function selectActiveRealBoxes(boxes: Box[]): Box[] {
  return boxes.filter(b => !b.isSample && !b.archivedAt && !b.deletedAt);
}

export function getFilteredRecentNotes(boxId: string, query: string): Note[] {
  const isSampleActive = typeof window !== 'undefined' && localStorage.getItem('nb_selected_setup_path') === 'sample';
  const activeBoxes = getActiveBoxes();
  const activeBoxIds = activeBoxes.map(b => b.id);
  
  return getNotes().filter(note => {
    if (note.deletedAt) return false;
    if (note.isSample && !isSampleActive) return false;
    if (!activeBoxIds.includes(note.boxId)) return false;
    if (boxId !== 'All' && note.boxId !== boxId) return false;
    if (query && !note.text.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }).sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
}

export function getNotesInBoxFiltered(boxId: string, searchQuery: string, allPeople: any[]): Note[] {
  const rawBoxNotes = getNotesForBox(boxId);
  if (!searchQuery.trim()) return rawBoxNotes;
  const q = searchQuery.toLowerCase();
  return rawBoxNotes.filter((n) => {
    if (n.text.toLowerCase().includes(q)) return true;
    const hasPerson = n.personIds.some(pId => {
      const personObj = allPeople.find(p => p.id === pId);
      return personObj && personObj.name.toLowerCase().includes(q);
    });
    return hasPerson;
  });
}

export function getVisibleComposerBoxes(boxes: Box[]): Box[] {
  return boxes.filter(b => !b.archivedAt && !b.isSample);
}

