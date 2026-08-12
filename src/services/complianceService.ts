import { apiAdapter } from './apiAdapter';
import { UserComplianceState, APIResponseDTO } from '../shared/contracts';

export const complianceService = {
  // status: implemented_backend_route
  async getComplianceState(): Promise<APIResponseDTO<UserComplianceState>> {
    return await apiAdapter.getComplianceState();
  },

  // status: implemented_backend_route
  async setAdultEligibilityConfirmed(confirmed: boolean): Promise<APIResponseDTO<{ complianceState: UserComplianceState }>> {
    return await apiAdapter.setComplianceState(confirmed);
  },

  // status: implemented_backend_route
  async declineEligibility(): Promise<APIResponseDTO<{ success: boolean }>> {
    return await apiAdapter.declineEligibility();
  }
};
