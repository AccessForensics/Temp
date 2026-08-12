import { apiAdapter } from './apiAdapter';
import { BoxEntitlement, Entitlement } from '../types';
import { resolveBoxEntitlement as domainResolveBoxEntitlement } from '../domain/boxEntitlements';
import { request } from './backendClient';
import { isPrototypeMode } from './config';

export function getBoxEntitlementFromEntitlement(entitlement: Entitlement): BoxEntitlement {
    return domainResolveBoxEntitlement(entitlement);
}

export const entitlementService = {
  getBoxEntitlementFromEntitlement,


  // status: backend_dependency
  async getEntitlement() {
    if (!isPrototypeMode()) {
      try {
        const body = await request<any>('/entitlements/me', 'GET');
        return { data: body };
      } catch (err: any) {
        throw err;
      }
    }
    return await apiAdapter.getEntitlement();
  },

  // status: backend_dependency
  async verifyStoreKitReceipt(receiptData: string) {
    if (!isPrototypeMode()) {
      try {
        const body = await request<any>('/billing/storekit/verify', 'POST', { receiptData });
        return { data: body };
      } catch (err: any) {
        throw err;
      }
    }
    return await apiAdapter.verifyStoreKitReceipt(receiptData);
  }
};


