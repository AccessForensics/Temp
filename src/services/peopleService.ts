import { apiAdapter } from './apiAdapter';
import { CreatePersonRequest, UpdatePersonRequest } from '../shared/contracts';
import { setStorePeople, getPeople } from '../state/noteboxStore';

export const peopleService = {
  // status: implemented_backend_route
  async getPeople() {
    const res = await apiAdapter.getPeople();
    if (res.data && res.data.people) {
      setStorePeople(res.data.people);
    }
    return res;
  },

  // status: implemented_backend_route
  async createPerson(req: CreatePersonRequest) {
    const res = await apiAdapter.createPerson(req);
    if (res.data && res.data.person) {
      const current = getPeople();
      setStorePeople([...current, res.data.person]);
    }
    return res;
  },

  // status: implemented_backend_route
  async updatePerson(req: UpdatePersonRequest) {
    const res = await apiAdapter.updatePerson(req);
    if (res.data && res.data.person) {
      const current = getPeople();
      const updated = current.map(p => p.id === req.id ? res.data!.person : p);
      setStorePeople(updated);
    }
    return res;
  },

  // status: implemented_backend_route
  async deletePerson(id: string) {
    const res = await apiAdapter.deletePerson(id);
    if (res.data && res.data.success) {
      const current = getPeople();
      const updated = current.filter(p => p.id !== id);
      setStorePeople(updated);
    }
    return res;
  }
};
