import { apiAdapter } from './apiAdapter';
import { CreateNoteRequest, UpdateNoteRequest } from '../shared/contracts';
import { setStoreNotes, getNotes, setStoreReceipts, getReceipts, setStoreAddMores, getAddMores } from '../state/noteboxStore';

export const noteService = {
  // status: implemented_backend_route
  async getNotes() {
    const res = await apiAdapter.getNotes();
    if (res.data && res.data.notes) {
      setStoreNotes(res.data.notes);
    }
    return res;
  },

  // status: implemented_backend_route
  async createNote(req: CreateNoteRequest) {
    const res = await apiAdapter.createNote(req);
    if (res.data && res.data.note) {
      const current = getNotes();
      setStoreNotes([...current, res.data.note]);
    }
    return res;
  },

  // status: implemented_backend_route
  async updateNote(req: UpdateNoteRequest) {
    const res = await apiAdapter.updateNote(req);
    if (res.data && res.data.note) {
      const current = getNotes();
      const updated = current.map(n => n.id === req.id ? res.data!.note : n);
      setStoreNotes(updated);
    }
    return res;
  },

  // status: implemented_backend_route
  async deleteNote(id: string) {
    const res = await apiAdapter.deleteNote(id);
    if (res.data && res.data.success) {
      const current = getNotes();
      const updated = current.filter(n => n.id !== id);
      setStoreNotes(updated);
    }
    return res;
  },

  // status: implemented_backend_route
  async generateAI(noteId: string, regenerate?: boolean) {
    const res = await apiAdapter.generateAIResponse({ noteId, regenerate });
    if (res.data && res.data.perspectives) {
      const current = getNotes();
      const updated = current.map(n => {
        if (n.id === noteId) {
          return { ...n, perspectives: res.data!.perspectives };
        }
        return n;
      });
      setStoreNotes(updated);
    }
    return res;
  }
};
