import { 
  getBoxesForPerson, 
  getNotesForPerson, 
  getPeopleForNote, 
  getPeople,
  getNotes,
  getBoxById
} from '../state/noteboxStore';
import { Person, Box, Note } from '../types/notebox';

export { getBoxesForPerson, getNotesForPerson, getPeopleForNote };

export function getFilteredPeople(query: string): Person[] {
  const people = getPeople();
  return people.filter(p => {
    if (p.deletedAt) return false;
    return p.name.toLowerCase().includes(query.toLowerCase());
  });
}

export function getNoteCountForPerson(personId: string): number {
  return getNotesForPerson(personId).length;
}

export function getConnectedBoxesForPerson(personId: string): Box[] {
  return getBoxesForPerson(personId);
}

export function getAllActivePeopleCount(): number {
  return getPeople().filter(p => !p.deletedAt).length;
}

export function getConfirmedNotesForPerson(personId: string): Note[] {
  return getNotes().filter(n => {
    if (n.deletedAt) return false;
    return (n.personIds || []).includes(personId);
  });
}

export function getPossibleNotesForPerson(personId: string, personName: string): Note[] {
  const nameLower = personName.toLowerCase();
  return getNotes().filter(n => {
    if (n.deletedAt) return false;
    const textLower = n.text.toLowerCase();
    const hasName = textLower.includes(nameLower);
    const isNotConfirmed = !(n.personIds || []).includes(personId);
    return hasName && isNotConfirmed;
  });
}

export function getActivePeopleExcluding(personId: string): Person[] {
  return getPeople().filter(p => {
    if (p.deletedAt) return false;
    return p.id !== personId;
  });
}

export function getPersonById(personId: string): Person | undefined {
  return getPeople().find(p => p.id === personId);
}

export function getVisiblePeopleForPicker(people: Person[], query: string): Person[] {
  return people.filter(p => {
    if (p.deletedAt) return false;
    return p.name.toLowerCase().includes(query.toLowerCase());
  });
}

export function getFirstPersonForNote(noteId: string): Person | undefined {
  const people = getPeopleForNote(noteId);
  return people[0];
}

