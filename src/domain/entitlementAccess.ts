import {
  EntitlementStatus
} from '../shared/contracts';

export type EntitlementAccessState =
  | 'confirmed_free'
  | 'confirmed_premium'
  | 'unavailable';

export function resolveEntitlementAccess(
  entitlementStatus: EntitlementStatus,
  isPremium: boolean
): EntitlementAccessState {
  if (entitlementStatus !== 'available') {
    return 'unavailable';
  }

  return isPremium
    ? 'confirmed_premium'
    : 'confirmed_free';
}
