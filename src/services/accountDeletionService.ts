import { apiAdapter } from './apiAdapter';

export const accountDeletionService = {
  // status: implemented_backend_route
  async createAccountDeletionJob() {
    return await apiAdapter.createAccountDeletionJob();
  },

  // status: backend_dependency
  async getAccountDeletionJobStatus(jobId: string) {
    return await apiAdapter.getAccountDeletionJobStatus(jobId);
  }
};
