// Backend dependency: replace /v1/areas with /v1/categories when Antigravity updates the backend.
import { apiAdapter } from './apiAdapter';
import { Category, APIResponseDTO } from '../shared/contracts';

export const categoryService = {
  // status: implemented_backend_route
  async listCategories(): Promise<APIResponseDTO<{ categories: Category[] }>> {
    return await apiAdapter.getCategories();
  },

  // status: implemented_backend_route
  async createCategory(name: string): Promise<APIResponseDTO<{ category: Category }>> {
    return await apiAdapter.createCategory(name);
  },

  // status: implemented_backend_route
  async updateCategory(id: string, name: string): Promise<APIResponseDTO<{ category: Category }>> {
    return await apiAdapter.updateCategory(id, name);
  },

  // status: implemented_backend_route
  async deleteCategory(id: string): Promise<APIResponseDTO<{ success: boolean }>> {
    return await apiAdapter.deleteCategory(id);
  }
};
