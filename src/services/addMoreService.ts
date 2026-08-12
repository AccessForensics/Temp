import {
  apiAdapter
} from './apiAdapter';
import {
  CreateAddMoreRequest
} from '../shared/contracts';
import {
  setStoreAddMores,
  getAddMores,
  setStoreNotes,
  getNotes
} from '../state/noteboxStore';

export const addMoreService = {
  // status: backend_dependency
  async listAddMores() {
    return await apiAdapter.listAddMores();
  },

  // status: implemented_backend_route
  async createAddMore(
    req: CreateAddMoreRequest
  ) {
    const res = await apiAdapter.createAddMore(req);

    if (
      res.data &&
      res.data.addMore
    ) {
      const currentAddMores =
        getAddMores();

      setStoreAddMores([
        ...currentAddMores,
        res.data.addMore
      ]);

      const currentNotes =
        getNotes();

      const updatedNotes =
        currentNotes.map(note => {
          if (
            note.id === req.noteId
          ) {
            const addMoreIds =
              Array.from(
                new Set([
                  ...(
                    note.addMoreIds ||
                    []
                  ),
                  res.data!.addMore.id
                ])
              );

            return {
              ...note,
              addMoreIds
            };
          }

          return note;
        });

      setStoreNotes(
        updatedNotes
      );
    }

    return res;
  }
};
