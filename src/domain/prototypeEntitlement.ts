import {
  Entitlement,
  EntitlementStatus
} from '../shared/contracts';

export interface EntitlementState {
  entitlement: Entitlement;
  status: EntitlementStatus;
}

export function getPrototypeEntitlement(
  enabled: boolean
): Entitlement {
  if (enabled) {
    return {
      isPremium: true,
      maxNotesPerBox: 1000,
      hasExtraRegen: true,
      hasPaidScope: true,
      hasPatterns: true,
      hasExport: true,
      tier: 'paid'
    };
  }

  return {
    isPremium: false,
    maxNotesPerBox: 5,
    hasExtraRegen: false,
    hasPaidScope: false,
    hasPatterns: false,
    hasExport: false,
    tier: 'free'
  };
}

export function getInitialEntitlementState(
  isPrototypeMode: boolean
): EntitlementState {
  return {
    entitlement:
      getPrototypeEntitlement(false),
    status: isPrototypeMode
      ? 'available'
      : 'backend_dependency'
  };
}
