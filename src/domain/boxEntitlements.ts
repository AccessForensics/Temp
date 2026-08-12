import { Entitlement, AccessTier, BoxEntitlement } from '../shared/contracts';

export function isLocalDeveloperOverrideEnabled(): boolean {
  return (
    import.meta.env.DEV === true &&
    import.meta.env.VITE_DEV_OVERRIDE_DEVELOPER === 'true'
  );
}

export function resolveEffectiveAccessTier(
  entitlement: Entitlement,
): AccessTier {
  if (isLocalDeveloperOverrideEnabled()) {
    return 'developer';
  }

  if (entitlement.tier) {
    return entitlement.tier;
  }

  return entitlement.isPremium ? 'paid' : 'free';
}

export function resolveBoxEntitlement(
  entitlement: Entitlement,
): BoxEntitlement {
  const tier = resolveEffectiveAccessTier(entitlement);

  if (
    tier === 'developer' ||
    tier === 'trial' ||
    tier === 'paid'
  ) {
    return {
      tier,
      maxActiveBoxes: null,
      canCreateUnlimitedBoxes: true,
    };
  }

  return {
    tier: 'free',
    maxActiveBoxes: 5,
    canCreateUnlimitedBoxes: false,
  };
}
