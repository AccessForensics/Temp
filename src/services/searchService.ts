import { apiAdapter } from './apiAdapter';
import { SearchRequest } from '../shared/contracts';

export const searchService = {
  // status: implemented_backend_route
  async search(req: SearchRequest) {
    return await apiAdapter.search(req);
  },

  // status: implemented_backend_route
  async searchPeople(query: string) {
    return await apiAdapter.searchPeople(query);
  }
};
