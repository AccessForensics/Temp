import { ScreenName } from '../types';

export interface GuardParams {
  isAuthenticated: boolean;
  isAdultConfirmed: boolean;
  onboardingValueIntroCompleted: boolean;
  privacyLockRequired: boolean;
  selectedSetupPath: 'sample' | 'real' | null;
  hasRealBox: boolean;
  isPrototypeMode: boolean;
}

export function getGuardedScreen(params: GuardParams, currentTarget: ScreenName): ScreenName {
  const {
    isAuthenticated,
    isAdultConfirmed,
    onboardingValueIntroCompleted,
    privacyLockRequired,
    selectedSetupPath,
    hasRealBox,
    isPrototypeMode
  } = params;

  // Unprotected onboarding routes that do NOT require authentication
  const unprotectedRoutes: ScreenName[] = [
    'splash', 'valueIntro', 'sampleBoxDemo', 'sampleNoteDemo', 'sampleScreenshotDemo',
    'sampleReceiptDemo', 'samplePeopleDemo', 'sampleAddMoreDemo', 'samplePerspectivePayoff',
    'signIn'
  ];

  // If it's not unprotected, it is a private route requiring auth
  const isPrivate = !unprotectedRoutes.includes(currentTarget);

  if (isPrivate) {
    if (!isAuthenticated) {
      return 'signIn';
    }
    if (!isAdultConfirmed) {
      return 'adultEligibility';
    }
    // Only redirect to privacyReturn if lock is active AND we aren't already going to/on privacyReturn
    if (privacyLockRequired && currentTarget !== 'privacyReturn') {
      return 'privacyReturn';
    }

    // These setup screens are permitted when user has no real Box
    const setupPermitted: ScreenName[] = ['createFirstBox', 'setupChoice', 'saveSuccessPerspectiveIntro', 'privacyReturn', 'adultEligibility'];

    if (!hasRealBox && !setupPermitted.includes(currentTarget)) {
      if (selectedSetupPath === 'sample') {
        return 'setupChoice';
      }
      return 'createFirstBox';
    }
  }

  return currentTarget;
}
