import { apiAdapter } from './apiAdapter';
import { AuthSessionResponse, APIResponseDTO } from '../shared/contracts';
import { clearLocalSessionSecrets } from './backendClient';

export const sessionService = {
  // status: implemented_backend_route
  async signInWithApple(identityToken: string): Promise<APIResponseDTO<AuthSessionResponse>> {
    return await apiAdapter.signInWithApple(identityToken);
  },

  // status: implemented_backend_route
  async refreshToken(): Promise<APIResponseDTO<{ accessToken: string }>> {
    return await apiAdapter.refreshToken();
  },

  // status: implemented_backend_route
  async signOut(): Promise<APIResponseDTO<{ success: boolean }>> {
    try {
      return await apiAdapter.signOut();
    } finally {
      clearLocalSessionSecrets();
    }
  }
};
