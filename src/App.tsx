import { useState, useEffect, useRef, useMemo } from 'react';
import { ScreenName, ModalName, Pattern, Entitlement } from './types';
import { Box, Note, Person, Receipt } from './types/notebox';
import { EntitlementStatus } from './shared/contracts';
import { resolveEntitlementAccess } from './domain/entitlementAccess';
import {
  getInitialEntitlementState,
  getPrototypeEntitlement
} from './domain/prototypeEntitlement';
import { initialPatterns, initialPeopleList } from './state/seedData';
import { useNoteboxStore } from './state/noteboxStore';
import { getDefaultPersonalCategory, getSelectableCategories } from './utils/categorySelectors';
import { createFirstBoxFlow } from './flows/createFirstBoxFlow';

// Component imports
import { AppShell } from './components/AppShell';
import { triggerVibration } from './utils/haptics';

// Screen imports
import { Splash } from './screens/Splash';
import { SignIn } from './screens/SignIn';
import { AdultEligibility } from './screens/AdultEligibility';
import { CreateFirstBox } from './screens/CreateFirstBox';
import { NoteComposer } from './screens/NoteComposer';
import { SaveSuccess } from './screens/SaveSuccess';
import { NoteDetail } from './screens/NoteDetail';
import { Home } from './screens/Home';
import { PeopleDirectory } from './screens/PeopleDirectory';
import { PersonDetail } from './screens/PersonDetail';
import { Search } from './screens/Search';
import { Categories } from './screens/Categories';
import { CategoryDetail } from './screens/CategoryDetail';
import { BoxDetail } from './screens/BoxDetail';
import { Upgrade } from './screens/Upgrade';
import { PatternsPreview } from './screens/PatternsPreview';
import { PatternDetail } from './screens/PatternDetail';
import { Profile } from './screens/Profile';
import { PrivacySecurity } from './screens/PrivacySecurity';
import { ViewAllBoxes } from './screens/ViewAllBoxes';
import { ViewAllRecentNotes } from './screens/ViewAllRecentNotes';

// Onboarding & Demo Screen imports
import { ValueIntro } from './screens/ValueIntro';
import { SampleBoxDemo } from './screens/SampleBoxDemo';
import { SampleNoteDemo } from './screens/SampleNoteDemo';
import { SampleScreenshotDemo } from './screens/SampleScreenshotDemo';
import { SampleReceiptDemo } from './screens/SampleReceiptDemo';
import { SamplePeopleDemo } from './screens/SamplePeopleDemo';
import { SampleAddMoreDemo } from './screens/SampleAddMoreDemo';
import { SamplePerspectivePayoff } from './screens/SamplePerspectivePayoff';
import { SetupChoice } from './screens/SetupChoice';
// Modal imports
import { AddReceiptSheet } from './modals/AddReceiptSheet';
import { TagPeopleSheet } from './modals/TagPeopleSheet';
import { PerspectiveExpandedModal } from './modals/PerspectiveExpandedModal';
import { AddMoreModal } from './modals/AddMoreModal';
import { LockedBoxModal } from './modals/LockedBoxModal';
import { PrivacyReturn } from './screens/PrivacyReturn';
import { CreateBox } from './screens/CreateBox';
import { getGuardedScreen } from './navigation/routeGuards';
import { isPrototypeMode, apiAdapter } from './services/apiAdapter';
import { sessionService } from './services/sessionService';
import { clearLocalSessionSecrets } from './services/backendClient';
import { isAuthenticationFailure } from './domain/sessionErrors';
import { prototypeComplianceStorage, PROTOTYPE_USER_ID } from './prototype/prototypeComplianceStorage';
import { complianceService } from './services/complianceService';
import { entitlementService } from './services/entitlementService';
import { selectActiveRealBoxes } from './utils/boxSelectors';
import { purchasePlusAndGetReceipt, restorePurchasesAndGetReceipt } from './services/storeKitService';
import { boxService } from './services/boxService';
import { noteService } from './services/noteService';
import { uploadAndConfirmReceipt, receiptService } from './services/receiptService';
import { addMoreService } from './services/addMoreService';
import { categoryService } from './services/categoryService';
import { peopleService } from './services/peopleService';
import { runAuthenticatedBootstrap } from './bootstrap/runAuthenticatedBootstrap';

export default function App() {
  const {
    boxes,
    notes,
    people: peopleList,
    categories: storeCategories,
    clearSampleContent,
    resetStore,
    getBoxById,
    getNoteById,
    getPersonById,
    getCountableNotesForBox,
    getCountableActiveBoxes,
    setStoreBoxes,
    setStoreCategories,
    setStorePeople,
    setStoreNotes,
    setStoreReceipts,
    setStoreAddMores,
    setAddMoreAvailable,
  } = useNoteboxStore();

  const defaultPersonalCategory = useMemo(
    () => getDefaultPersonalCategory(storeCategories),
    [storeCategories]
  );

  const composerSaveInFlightRef = useRef(false);

  // === NAVIGATION & ROUTING ===
  const [currentScreen, setCurrentScreen] = useState<ScreenName>('splash');
  const [activeModal, setActiveModal] = useState<ModalName | null>(null);
  const [screenHistory, setScreenHistory] = useState<ScreenName[]>([]);
  const [lastUnlockedScreen, setLastUnlockedScreen] = useState<ScreenName>('home');

  // === GLOBAL STATE ===
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [bootstrapState, setBootstrapState] = useState<'not_started' | 'loading' | 'loaded' | 'unauthenticated' | 'backend_unavailable' | 'failed'>('not_started');

  // === SUBMISSION LOCKS & ROUTING MARKER ===
  const firstBoxSubmissionLockRef = useRef(false);

  // === ONBOARDING STATES ===
  const [onboardingValueIntroCompleted, setOnboardingValueIntroCompleted] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nb_onboarding_intro_completed') === 'true';
    }
    return false;
  });
  const [sampleDemoCompleted, setSampleDemoCompleted] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nb_sample_demo_completed') === 'true';
    }
    return false;
  });
  const [selectedSetupPath, setSelectedSetupPath] = useState<'sample' | 'real' | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nb_selected_setup_path') as 'sample' | 'real' | null;
    }
    return null;
  });
  const [setupChoiceCompleted, setSetupChoiceCompleted] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nb_setup_choice_completed') === 'true';
    }
    return false;
  });
  const [sampleBoxCreated, setSampleBoxCreated] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nb_sample_box_created') === 'true';
    }
    return false;
  });
  const [realBoxCreated, setRealBoxCreated] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nb_real_box_created') === 'true';
    }
    return false;
  });
  const [firstNoteSetupCompleted, setFirstNoteSetupCompleted] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nb_first_note_setup_completed') === 'true';
    }
    return false;
  });
  const [homeCoachmarkCompleted, setHomeCoachmarkCompleted] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nb_home_coachmark_completed') === 'true';
    }
    return false;
  });

  // === CREATE BOX FLOW STATES ===
  const [createBoxInitialCategoryId, setCreateBoxInitialCategoryId] = useState<string>('');
  const [createBoxTargetFlow, setCreateBoxTargetFlow] = useState<'boxDetail' | 'noteComposer'>('boxDetail');

  const openCreateBox = (
    requestedCategoryId: string,
    targetFlow:
      | 'boxDetail'
      | 'noteComposer' = 'boxDetail'
  ) => {
    const resolvedCategoryId =
      requestedCategoryId === 'all'
        ? defaultPersonalCategory?.id
        : requestedCategoryId;

    if (!resolvedCategoryId) {
      setToastMessage(
        'The default Personal Category is unavailable.'
      );
      return;
    }

    setCreateBoxInitialCategoryId(resolvedCategoryId);
    setCreateBoxTargetFlow(targetFlow);
    navigateTo('createBox');
  };

  const setOnboardingIntroDone = (v: boolean) => {
    setOnboardingValueIntroCompleted(v);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nb_onboarding_intro_completed', v ? 'true' : 'false');
    }
  };
  const setSampleDemoDone = (v: boolean) => {
    setSampleDemoCompleted(v);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nb_sample_demo_completed', v ? 'true' : 'false');
    }
  };
  const setSelectedSetupPathVal = (v: 'sample' | 'real' | null) => {
    setSelectedSetupPath(v);
    if (typeof window !== 'undefined') {
      if (v) {
        localStorage.setItem('nb_selected_setup_path', v);
      } else {
        localStorage.removeItem('nb_selected_setup_path');
      }
    }
  };
  const setSetupChoiceDone = (v: boolean) => {
    setSetupChoiceCompleted(v);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nb_setup_choice_completed', v ? 'true' : 'false');
    }
  };
  const setSampleBoxDone = (v: boolean) => {
    setSampleBoxCreated(v);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nb_sample_box_created', v ? 'true' : 'false');
    }
  };
  const setRealBoxDone = (v: boolean) => {
    setRealBoxCreated(v);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nb_real_box_created', v ? 'true' : 'false');
    }
  };
  const setFirstNoteSetupDone = (v: boolean) => {
    setFirstNoteSetupCompleted(v);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nb_first_note_setup_completed', v ? 'true' : 'false');
    }
  };
  const setHomeCoachmarkDone = (v: boolean) => {
    setHomeCoachmarkCompleted(v);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nb_home_coachmark_completed', v ? 'true' : 'false');
    }
  };
  const [appIsPrototypeMode, setAppIsPrototypeMode] = useState(isPrototypeMode());
  const [isAdultConfirmed, setIsAdultConfirmed] = useState(() => {
    if (isPrototypeMode()) {
      return prototypeComplianceStorage.isAdultConfirmed();
    }
    return false;
  });

  useEffect(() => {
    if (appIsPrototypeMode) {
      prototypeComplianceStorage.setAdultConfirmed(isAdultConfirmed);
    }
  }, [isAdultConfirmed, appIsPrototypeMode]);

  const initialEntitlementStateRef = useRef(
    getInitialEntitlementState(
      appIsPrototypeMode
    )
  );

  const [entitlement, setEntitlement] =
    useState<Entitlement>(
      initialEntitlementStateRef
        .current.entitlement
    );

  const [
    entitlementStatus,
    setEntitlementStatus
  ] = useState<EntitlementStatus>(
    initialEntitlementStateRef
      .current.status
  );

  const entitlementAccess =
    resolveEntitlementAccess(
      entitlementStatus,
      entitlement.isPremium
    );

  const isPremium =
    entitlementAccess ===
    'confirmed_premium';

  const resetEntitlementState = () => {
    const initialState =
      getInitialEntitlementState(
        appIsPrototypeMode
      );

    setEntitlement(
      initialState.entitlement
    );

    setEntitlementStatus(
      initialState.status
    );
  };

  const setPrototypePremium =
    (enabled: boolean) => {
      if (!appIsPrototypeMode) {
        return;
      }

      setEntitlement(
        getPrototypeEntitlement(
          enabled
        )
      );

      setEntitlementStatus(
        'available'
      );
    };

  type SessionExitScreen =
    | 'splash'
    | 'signIn';

  const clearPrivateRuntimeState = (
    targetScreen:
      SessionExitScreen = 'splash'
  ) => {
    resetStore();
    resetEntitlementState();

    firstBoxSubmissionLockRef.current = false;
    composerSaveInFlightRef.current = false;

    setIsAuthenticated(false);
    setIsAdultConfirmed(false);
    setPrivacyLockRequired(false);

    setCurrentScreen(targetScreen);
    setActiveModal(null);
    setScreenHistory([]);
    setLastUnlockedScreen('home');

    setSelectedPersonId('');
    setSelectedBoxId('');
    setSelectedNoteId('');
    setSelectedPatternId('pattern-1');
    setSelectedCategoryId('');
    setHomeCategoryId('all');
    setSelectedPerspectiveType('aligned');
    setEditingNoteId(null);
    setNoteDetailInitialTab('Note');

    setComposerBoxId('');
    setComposerText('');
    setComposerReceipts([]);
    setComposerPeople([]);

    setNewBoxName('');
    setNewBoxStyle('initial');
    setCreateBoxInitialCategoryId('');
    setCreateBoxTargetFlow('boxDetail');
    setSearchQuery('');

    setAllPeople(
      appIsPrototypeMode
        ? initialPeopleList
        : []
    );

    setToastMessage(null);
    setToastActionLabel(null);
    setOnToastAction(null);
    setAutosaveNotice('');
    setForceBoxLimit(true);
  };

  const clearAuthenticatedSessionState = (
    targetScreen:
      SessionExitScreen = 'splash'
  ) => {
    clearLocalSessionSecrets();
    clearPrivateRuntimeState(targetScreen);

    setOnboardingIntroDone(false);
    setSampleDemoDone(false);
    setSelectedSetupPathVal(null);
    setSetupChoiceDone(false);
    setSampleBoxDone(false);
    setRealBoxDone(false);
    setFirstNoteSetupDone(false);
    setHomeCoachmarkDone(false);
  };

  useEffect(() => {
    const handleSessionExpired = () => {
      clearAuthenticatedSessionState(
        'signIn'
      );
    };

    window.addEventListener(
      'nb_session_expired',
      handleSessionExpired
    );

    return () => {
      window.removeEventListener(
        'nb_session_expired',
        handleSessionExpired
      );
    };
  }, [appIsPrototypeMode]);

  const refreshEntitlements = async () => {
    try {
      const res = await entitlementService.getEntitlement();
      if (res.data && res.data.entitlement) {
        setEntitlement(res.data.entitlement);
        setEntitlementStatus('available');
      }
    } catch (err: any) {
      if (err && err.name === 'BackendRouteNotImplemented') {
        setEntitlementStatus('backend_dependency');
      } else {
        setEntitlementStatus('failed');

        console.error(
          'Unexpected entitlement refresh failure:',
          err
        );
      }
    }
  };

  const checkActiveSessionAndBootstrap = async () => {
    setBootstrapState('loading');
    try {
      const result = await runAuthenticatedBootstrap({
        getComplianceState: complianceService.getComplianceState,
        getEntitlement: entitlementService.getEntitlement,
        listCategories: categoryService.listCategories,
        listBoxes: boxService.getBoxes,
        listNotes: noteService.getNotes,
        listPeople: peopleService.getPeople,
        listReceipts: receiptService.listReceipts,
        listAddMores: addMoreService.listAddMores,
      }, {
        setCategories: setStoreCategories,
        setBoxes: setStoreBoxes,
        setNotes: setStoreNotes,
        setPeople: setStorePeople,
        setReceipts: setStoreReceipts,
        setAddMores: setStoreAddMores,
        setAddMoreAvailable: setAddMoreAvailable,
      }, appIsPrototypeMode);

      setIsAuthenticated(result.authenticated);
      setIsAdultConfirmed(result.ageAttested);
      setPrivacyLockRequired(result.privacyLockRequired);

      if (result.authenticated) {
        if (
          result.entitlementStatus === 'available' &&
          result.entitlement
        ) {
          setEntitlement(result.entitlement);
          setEntitlementStatus('available');
        } else if (
          result.entitlementStatus ===
          'backend_dependency'
        ) {
          setEntitlementStatus(
            'backend_dependency'
          );
        } else {
          setEntitlementStatus(
            'failed'
          );
        }
      } else {
        clearAuthenticatedSessionState(
          'signIn'
        );
      }

      setBootstrapState('loaded');
    } catch (err: any) {
      console.error(
        'Bootstrap sequence failed:',
        err
      );

      const errMsg = err
        ? (
            err.message ||
            String(err)
          ).toLowerCase()
        : '';

      const isNetworkError =
        !err?.status &&
        !err?.statusCode &&
        (
          errMsg.includes('fetch') ||
          errMsg.includes('network') ||
          errMsg.includes('cors') ||
          errMsg.includes('failed to') ||
          errMsg.includes('load failed') ||
          errMsg.includes('dns')
        );

      const isUnauth =
        isAuthenticationFailure(err);

      if (isUnauth) {
        clearAuthenticatedSessionState(
          'signIn'
        );

        setBootstrapState('loaded');
      } else {
        /*
         * Private records and UI state must
         * not remain visible after bootstrap
         * failure.
         *
         * Valid local credentials are preserved
         * so Retry can recover after a temporary
         * backend outage.
         */
        clearPrivateRuntimeState('splash');

        if (isNetworkError) {
          setEntitlementStatus(
            'backend_dependency'
          );

          setBootstrapState(
            'backend_unavailable'
          );
        } else {
          setEntitlementStatus(
            'failed'
          );

          setBootstrapState(
            'failed'
          );
        }
      }
    }
  };

  useEffect(() => {
    checkActiveSessionAndBootstrap();
  }, []);

  const handleToggleAdultConfirmed = async (confirmed: boolean) => {
    setIsAdultConfirmed(confirmed);
    if (!appIsPrototypeMode) {
      await complianceService.setAdultEligibilityConfirmed(confirmed);
    }
  };

  const [privacyLockRequired, setPrivacyLockRequired] = useState(false);

  useEffect(() => {
    const guarded = getGuardedScreen({
      isAuthenticated,
      isAdultConfirmed,
      onboardingValueIntroCompleted,
      privacyLockRequired,
      selectedSetupPath,
      hasRealBox: selectActiveRealBoxes(boxes).length > 0,
      isPrototypeMode: appIsPrototypeMode
    }, currentScreen);
    if (guarded !== currentScreen) {
      setCurrentScreen(guarded);
    }
  }, [currentScreen, isAuthenticated, isAdultConfirmed, onboardingValueIntroCompleted, privacyLockRequired, selectedSetupPath, boxes, appIsPrototypeMode]);

  const [forceBoxLimit, setForceBoxLimit] = useState(true); // Default to check limits for high fidelity

  const [patterns] = useState<Pattern[]>(initialPatterns);
  const [allPeople, setAllPeople] = useState<string[]>(initialPeopleList);
  const [selectedPersonId, setSelectedPersonId] = useState<string>('person-laura-b');

  // === ACTIVE ID SELECTIONS ===
  const [selectedBoxId, setSelectedBoxId] = useState<string>('box-2');
  const [selectedNoteId, setSelectedNoteId] = useState<string>('note-1');
  const [selectedPatternId, setSelectedPatternId] = useState<string>('pattern-1');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('work');
  const [homeCategoryId, setHomeCategoryId] = useState<string>('all');
  const [selectedPerspectiveType, setSelectedPerspectiveType] = useState<'aligned' | 'objective' | 'unfiltered'>('aligned');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDetailInitialTab, setNoteDetailInitialTab] = useState<'Note' | 'Receipts' | 'Perspectives'>('Note');

  // === COMPOSER / INPUT DRAFT STATES ===
  const [composerBoxId, setComposerBoxId] = useState<string>('box-2');
  const [composerText, setComposerText] = useState<string>('');
  const [composerReceipts, setComposerReceipts] = useState<string[]>([]);
  const [composerPeople, setComposerPeople] = useState<string[]>([]);

  const [newBoxName, setNewBoxName] = useState<string>('');
  const [newBoxStyle, setNewBoxStyle] = useState<'photo' | 'initial' | 'name_only'>('initial');

  const [searchQuery, setSearchQuery] = useState<string>('');

  // === TOAST MESSAGES ===
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastActionLabel, setToastActionLabel] = useState<string | null>(null);
  const [onToastAction, setOnToastAction] = useState<(() => void) | null>(null);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
        setToastActionLabel(null);
        setOnToastAction(null);
      }, toastActionLabel ? 5000 : 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage, toastActionLabel]);

  // === DRAFT AUTOSAVE SIMULATOR ===
  const [autosaveNotice, setAutosaveNotice] = useState<string>('');

  useEffect(() => {
    if (composerText.trim().length > 0) {
      const timer = setTimeout(() => {
        setAutosaveNotice(
          'Draft autosaved at ' +
            new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        );
      }, 1200);
      return () => clearTimeout(timer);
    } else {
      setAutosaveNotice('');
    }
  }, [composerText, composerReceipts, composerPeople, composerBoxId]);

  // === ROUTING & ELIGIBILITY GUARD ===
  useEffect(() => {
    const unauthAllowed: ScreenName[] = [
      'splash',
      'valueIntro',
      'sampleBoxDemo',
      'sampleNoteDemo',
      'sampleScreenshotDemo',
      'sampleReceiptDemo',
      'samplePeopleDemo',
      'sampleAddMoreDemo',
      'samplePerspectivePayoff',
      'signIn'
    ];

    if (isAuthenticated) {
      if (!isAdultConfirmed && !['splash', 'signIn', 'adultEligibility'].includes(currentScreen)) {
        setCurrentScreen('adultEligibility');
      }
    } else {
      if (!unauthAllowed.includes(currentScreen)) {
        setCurrentScreen('signIn');
      }
    }
  }, [isAuthenticated, isAdultConfirmed, currentScreen]);

  // Count helpers for plan limit calculation
  const getCountedNotesForBox = (boxId: string): number => {
    return getCountableNotesForBox(boxId).length;
  };

  const getCountedActiveBoxes = (): number => {
    return getCountableActiveBoxes().length;
  };

  // === ROUTING ACTIONS ===
  const createSampleContentAndOpen = () => {
    setSelectedSetupPathVal('sample');
    setSampleBoxDone(true);
    setSetupChoiceDone(true);
    setSelectedBoxId('sample-birthday-dinner');
    setSelectedNoteId('sample-note-birthday-dinner');
    navigateTo('saveSuccessPerspectiveIntro');
  };

  const startRealBoxSetup = () => {
    setSelectedSetupPathVal('real');
    setSetupChoiceDone(true);
    navigateTo('createFirstBox');
  };

  const resolveSetupPath = (overridePath?: 'sample' | 'real' | null, authOverride?: boolean) => {
    const path = overridePath !== undefined ? overridePath : selectedSetupPath;
    const isAuthed = authOverride !== undefined ? authOverride : isAuthenticated;

    if (!onboardingValueIntroCompleted) {
      navigateTo('valueIntro');
      return;
    }
    if (!isAuthed) {
      navigateTo('signIn');
      return;
    }
    if (!isAdultConfirmed) {
      navigateTo('adultEligibility');
      return;
    }

    if (path === 'sample' && !sampleBoxCreated) {
      createSampleContentAndOpen();
      return;
    }
    if (path === 'real' && !realBoxCreated) {
      navigateTo('createFirstBox');
      return;
    }
    if (realBoxCreated && !firstNoteSetupCompleted) {
      // Find a real box to preselect
      const realBox = getCountableActiveBoxes()[0];
      if (realBox) {
        setComposerBoxId(realBox.id);
        setSelectedBoxId(realBox.id);
      }
      navigateTo('firstNoteComposer');
      return;
    }
    if (realBoxCreated && firstNoteSetupCompleted) {
      if (privacyLockRequired) {
        navigateTo('privacyReturn');
      } else {
        navigateTo('home');
      }
      return;
    }
    if (sampleBoxCreated && !realBoxCreated) {
      // route to home with sample Box visible and marked Sample
      navigateTo('home');
      return;
    }

    navigateTo('setupChoice');
  };

  const navigateTo = (screen: ScreenName, forceHasRealBox?: boolean) => {
    const targetScreen = getGuardedScreen({
      isAuthenticated,
      isAdultConfirmed,
      onboardingValueIntroCompleted,
      privacyLockRequired,
      selectedSetupPath,
      hasRealBox: forceHasRealBox || selectActiveRealBoxes(boxes).length > 0,
      isPrototypeMode: appIsPrototypeMode
    }, screen);

    if (targetScreen === 'privacyReturn') {
      if (!['splash', 'signIn', 'privacyReturn', 'adultEligibility'].includes(currentScreen)) {
        setLastUnlockedScreen(currentScreen);
      }
    }
    if (targetScreen !== 'noteDetail') {
      setNoteDetailInitialTab('Note');
    }
    setScreenHistory((prev) => [...prev, currentScreen]);
    setCurrentScreen(targetScreen);
    setActiveModal(null);
  };

  const navigateBack = () => {
    if (currentScreen === 'firstNoteComposer' && editingNoteId) {
      // Exit editing mode, clear editor
      setComposerText('');
      setComposerReceipts([]);
      setComposerPeople([]);
      setEditingNoteId(null);
    }
    
    let target: ScreenName = 'home';
    if (screenHistory.length > 0) {
      const prev = screenHistory[screenHistory.length - 1];
      setScreenHistory((history) => history.slice(0, history.length - 1));
      if (prev) {
        target = prev;
      }
    }

    const guardedTarget = getGuardedScreen({
      isAuthenticated,
      isAdultConfirmed,
      onboardingValueIntroCompleted,
      privacyLockRequired,
      selectedSetupPath,
      hasRealBox: selectActiveRealBoxes(boxes).length > 0,
      isPrototypeMode: appIsPrototypeMode
    }, target);

    setCurrentScreen(guardedTarget);
    setActiveModal(null);
  };

  // === DATA MODIFIERS ===
  const handleCreateBoxAndContinue = async () => {
    if (!newBoxName.trim()) {
      return;
    }

    if (firstBoxSubmissionLockRef.current) {
      return;
    }

    if (!defaultPersonalCategory) {
      setToastMessage(
        'The default Personal Category is unavailable.'
      );
      return;
    }

    firstBoxSubmissionLockRef.current = true;

    try {
      await createFirstBoxFlow(
        {
          name: newBoxName,
          categoryId: defaultPersonalCategory.id,
          type: 'unspecified',
          displayStyle: newBoxStyle
        },
        {
          createBox: boxService.createBox,
          setSelectedBoxId,
          setComposerBoxId,
          completeSetup: boxId => {
            setNewBoxName('');
            setRealBoxDone(true);
            setSelectedSetupPathVal('real');
            triggerVibration('light');
          },
          navigateToFirstComposer: () => {
            navigateTo('firstNoteComposer', true);
          }
        }
      );
    } catch (error) {
      if (
        error instanceof Error &&
        error.name === 'BOX_LIMIT_REACHED'
      ) {
        setToastMessage(
          'Box limit reached. Upgrade or archive a Box to continue.'
        );
        return;
      }

      setToastMessage(
        error instanceof Error
          ? error.message
          : 'The first Box could not be created.'
      );
    } finally {
      firstBoxSubmissionLockRef.current = false;
    }
  };

  const handleSignOut = async () => {
    try {
      await sessionService.signOut();
    } catch (err) {
      console.error('Failed to revoke session on sign out:', err);
    }
    clearAuthenticatedSessionState(
      'splash'
    );
  };

  // Helper selectors
  const activeRealBoxes = useMemo(() => selectActiveRealBoxes(boxes), [boxes]);
  const activeNotes = notes;
  const activeBoxRecord = getBoxById(selectedBoxId);
  const activeNoteRecord = getNoteById(selectedNoteId);
  const activePatternRecord = patterns.find((p) => p.id === selectedPatternId) || null;
  const activePersonRecord = getPersonById(selectedPersonId);

  if (bootstrapState === 'loading') {
    return (
      <div className="w-full h-screen bg-[#FAF9F6] flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-[var(--nb-rose-gold)]/20 border-t-[var(--nb-rose-gold)] rounded-full animate-spin"></div>
        <p className="text-xs font-black text-[var(--nb-charcoal)] uppercase tracking-wider animate-pulse">Initializing Secure Environment...</p>
      </div>
    );
  }

  if (bootstrapState === 'failed') {
    return (
      <div className="w-full h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 text-center space-y-6" id="failed-screen">
        <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center border border-red-100">
          <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div className="space-y-2 max-w-sm">
          <h2 className="text-sm font-black text-[var(--nb-charcoal)] uppercase tracking-wider">Initialization Failed</h2>
          <p className="text-xs text-gray-500 font-medium">An unexpected error occurred during initialization. Please check your system configuration.</p>
        </div>
        <button
          id="retry-failed-btn"
          onClick={() => {
            checkActiveSessionAndBootstrap();
          }}
          className="px-6 py-2.5 bg-[var(--nb-charcoal)] hover:bg-[var(--nb-charcoal)]/90 text-white text-[11px] font-black uppercase tracking-wider rounded-md transition-all active:scale-95 shadow-[var(--nb-shadow-button)] cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  if (bootstrapState === 'backend_unavailable') {
    return (
      <div className="w-full h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 text-center space-y-6" id="backend-unavailable-screen">
        <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center border border-amber-100">
          <svg className="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div className="space-y-2 max-w-sm">
          <h2 className="text-sm font-black text-[var(--nb-charcoal)] uppercase tracking-wider">Backend Unavailable</h2>
          <p className="text-xs text-gray-500 font-medium">Unable to communicate with the secure backend. Please check your network and retry.</p>
        </div>
        <button
          id="retry-unavailable-btn"
          onClick={() => {
            checkActiveSessionAndBootstrap();
          }}
          className="px-6 py-2.5 bg-[var(--nb-charcoal)] hover:bg-[var(--nb-charcoal)]/90 text-white text-[11px] font-black uppercase tracking-wider rounded-md transition-all active:scale-95 shadow-[var(--nb-shadow-button)] cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div data-testid="notebox-app-shell">
      <AppShell
      currentScreen={currentScreen}
      activeModal={activeModal}
      navigateTo={navigateTo}
      setActiveModal={setActiveModal}
      isPremium={isPremium}
      setIsPremium={setPrototypePremium}
      isAdultConfirmed={isAdultConfirmed}
      setIsAdultConfirmed={setIsAdultConfirmed}
      isAuthenticated={isAuthenticated}
      setIsAuthenticated={setIsAuthenticated}
      privacyLockRequired={privacyLockRequired}
      setPrivacyLockRequired={setPrivacyLockRequired}
      onResetSession={clearAuthenticatedSessionState}
    >
      {/* SCREEN DISPATCH ROUTER */}
      {currentScreen === 'splash' && (
        <Splash
          onEnter={() => {
            if (!onboardingValueIntroCompleted) {
              navigateTo('valueIntro');
            } else if (!isAuthenticated) {
              navigateTo('signIn');
            } else if (!isAdultConfirmed) {
              navigateTo('adultEligibility');
            } else if (privacyLockRequired) {
              navigateTo('privacyReturn');
            } else {
              navigateTo('home');
            }
          }}
          onUnauth={() => {
            clearAuthenticatedSessionState('signIn');
          }}
          onAuth={() => {
            setIsAuthenticated(true);
            navigateTo('home');
          }}
          onLocked={() => {
            setIsAuthenticated(true);
            setPrivacyLockRequired(true);
            navigateTo('privacyReturn');
          }}
        />
      )}

      {currentScreen === 'valueIntro' && (
        <ValueIntro
          onShowHow={() => {
            setOnboardingIntroDone(true);
            navigateTo('sampleBoxDemo');
          }}
          onSignIn={() => {
            setOnboardingIntroDone(true);
            navigateTo('signIn');
          }}
        />
      )}

      {currentScreen === 'sampleBoxDemo' && (
        <SampleBoxDemo
          onContinue={() => navigateTo('sampleNoteDemo')}
          onBack={() => navigateTo('valueIntro')}
        />
      )}

      {currentScreen === 'sampleNoteDemo' && (
        <SampleNoteDemo
          onContinue={() => navigateTo('sampleScreenshotDemo')}
          onBack={() => navigateTo('sampleBoxDemo')}
        />
      )}

      {currentScreen === 'sampleScreenshotDemo' && (
        <SampleScreenshotDemo
          onContinue={() => navigateTo('sampleReceiptDemo')}
          onBack={() => navigateTo('sampleNoteDemo')}
        />
      )}

      {currentScreen === 'sampleReceiptDemo' && (
        <SampleReceiptDemo
          onContinue={() => navigateTo('samplePeopleDemo')}
          onBack={() => navigateTo('sampleScreenshotDemo')}
        />
      )}

      {currentScreen === 'samplePeopleDemo' && (
        <SamplePeopleDemo
          onContinue={() => navigateTo('sampleAddMoreDemo')}
          onBack={() => navigateTo('sampleReceiptDemo')}
        />
      )}

      {currentScreen === 'sampleAddMoreDemo' && (
        <SampleAddMoreDemo
          onContinue={() => navigateTo('samplePerspectivePayoff')}
          onBack={() => navigateTo('samplePeopleDemo')}
        />
      )}

      {currentScreen === 'samplePerspectivePayoff' && (
        <SamplePerspectivePayoff
          onSelectPath={(path) => {
            setSelectedSetupPathVal(path);
            setSampleDemoDone(true);
            navigateTo('signIn');
          }}
          onBack={() => navigateTo('sampleAddMoreDemo')}
        />
      )}

      {currentScreen === 'setupChoice' && (
        <SetupChoice
          onChooseSample={() => {
            setSelectedSetupPathVal('sample');
            createSampleContentAndOpen();
          }}
          onChooseReal={() => {
            setSelectedSetupPathVal('real');
            if (!isAuthenticated) {
              navigateTo('signIn');
            } else if (!isAdultConfirmed) {
              navigateTo('adultEligibility');
            } else {
              navigateTo('createFirstBox');
            }
          }}
          onChooseSetup={(path) => {
            const chosen = path === 'restore' ? 'sample' : 'real';
            setSelectedSetupPathVal(chosen);
            if (chosen === 'sample') {
              createSampleContentAndOpen();
            } else {
              if (!isAuthenticated) {
                navigateTo('signIn');
              } else if (!isAdultConfirmed) {
                navigateTo('adultEligibility');
              } else {
                navigateTo('createFirstBox');
              }
            }
          }}
          onBack={() => {
            if (isAdultConfirmed) {
              navigateTo('adultEligibility');
            } else {
              navigateTo('signIn');
            }
          }}
        />
      )}

      {currentScreen === 'signIn' && (
        <SignIn
          onSignInSuccess={async () => {
            await checkActiveSessionAndBootstrap();
            resolveSetupPath(null, true);
          }}
          onBack={() => navigateTo('valueIntro')}
        />
      )}

      {currentScreen === 'adultEligibility' && (
        <AdultEligibility
          isConfirmed={isAdultConfirmed}
          onToggleConfirm={handleToggleAdultConfirmed}
          onContinue={() => {
            if (isAdultConfirmed) {
              resolveSetupPath();
            }
          }}
          onDecline={() => {
            setSetupChoiceDone(false);
            void handleSignOut();
          }}
        />
      )}

      {currentScreen === 'createFirstBox' && (
        <CreateFirstBox
          boxName={newBoxName}
          setBoxName={setNewBoxName}
          boxStyle={newBoxStyle}
          setBoxStyle={setNewBoxStyle}
          onBack={navigateBack}
          onSubmit={handleCreateBoxAndContinue}
          isFirst={selectActiveRealBoxes(boxes).length === 0 || screenHistory.includes('adultEligibility')}
          categoryName={
            defaultPersonalCategory?.name ??
            'Category unavailable'
          }
        />
      )}

      {(currentScreen === 'firstNoteComposer' || currentScreen === 'noteComposer') && (
        <NoteComposer
          initialBoxId={composerBoxId}
          initialText={composerText}
          initialPersonIds={composerPeople}
          onBack={navigateBack}
          isPremium={isPremium}
          entitlementStatus={entitlementStatus}
          maxNotesPerBox={entitlement.maxNotesPerBox}
          onUpgradeClick={() => navigateTo('upgrade')}
          isFirstNote={currentScreen === 'firstNoteComposer' || notes.length === 0}
          onSave={async ({ boxId, text, personIds, receiptDrafts }) => {
            setComposerText(text);
            setComposerBoxId(boxId);
            setComposerPeople(personIds);
            if (composerSaveInFlightRef.current) {
              return;
            }
            composerSaveInFlightRef.current = true;
            try {
              const res = await noteService.createNote({
                boxId,
                text,
                personIds,
                receiptIds: []
              });

              if (!res.data || !res.data.note) {
                setToastMessage("Note could not be saved.");
                return;
              }

              const newNote = res.data.note;
              const failedReceiptTitles: string[] = [];

              for (const draft of receiptDrafts) {
                try {
                  const confirmation = await uploadAndConfirmReceipt(
                    newNote.id,
                    draft
                  );

                  if (
                    !confirmation.data?.success ||
                    !confirmation.data.receipt?.id
                  ) {
                    throw new Error(
                      "Receipt confirmation did not return a saved Receipt."
                    );
                  }
                } catch (error) {
                  failedReceiptTitles.push(draft.title);
                }
              }

              setSelectedNoteId(newNote.id);
              setSelectedBoxId(boxId);
              setFirstNoteSetupDone(true);

              if (failedReceiptTitles.length > 0) {
                setNoteDetailInitialTab("Receipts");
                if (failedReceiptTitles.length === 1) {
                  setToastMessage("Note saved, but 1 Receipt failed to upload.");
                } else {
                  setToastMessage(`Note saved, but ${failedReceiptTitles.length} Receipts failed to upload.`);
                }
                navigateTo('noteDetail');
                return;
              }

              navigateTo('saveSuccessPerspectiveIntro');
            } catch (error) {
              console.error("Unexpected note save failure:", error);
              setToastMessage("Note could not be saved.");
            } finally {
              composerSaveInFlightRef.current = false;
            }
          }}
        />
      )}

      {currentScreen === 'saveSuccessPerspectiveIntro' && (
        <SaveSuccess
          selectedBoxName={activeBoxRecord?.name || 'Mom'}
          isSample={activeNoteRecord?.isSample === true || selectedSetupPath === 'sample'}
          onCreateRealBox={() => navigateTo('createFirstBox')}
          noteText={activeNoteRecord?.text || composerText}
          noteDate={activeNoteRecord?.createdAt || 'Just now'}
          onWriteAnotherNote={() => {
            setComposerText('');
            setComposerReceipts([]);
            setComposerPeople([]);
            setEditingNoteId(null);
            navigateTo('firstNoteComposer');
          }}
          onOpenNote={() => {
            setNoteDetailInitialTab('Note');
            navigateTo('noteDetail');
          }}
          onOpenPerspectives={() => {
            setNoteDetailInitialTab('Perspectives');
            navigateTo('noteDetail');
          }}
          onEditNote={() => {
            const noteToEdit = activeNoteRecord || notes.find(n => n.id === selectedNoteId);
            if (noteToEdit) {
              setComposerText(noteToEdit.text);
              setComposerReceipts(noteToEdit.receiptIds || []);
              setComposerPeople(noteToEdit.personIds || []);
              setComposerBoxId(noteToEdit.boxId);
              setEditingNoteId(noteToEdit.id);
            }
            navigateTo('firstNoteComposer');
          }}
          onBackHome={() => navigateTo('home')}
          onCardClick={(type) => {
            setSelectedPerspectiveType(type);
            setActiveModal('perspectiveExpandedModal');
          }}
          onAddMoreClick={() => {
            setNoteDetailInitialTab('Note');
            navigateTo('noteDetail');
            setActiveModal('addMoreModal');
          }}
          onReceiptsClick={() => {
            setNoteDetailInitialTab('Receipts');
            navigateTo('noteDetail');
          }}
          peopleList={peopleList}
          onCreatePerson={async (newPerson) => { await peopleService.createPerson({ name: newPerson.name }); }}
          noteId={activeNoteRecord?.id || ''}
          onUpdateNotePeople={async (noteId, personIds) => { await noteService.updateNote({ id: noteId, personIds }); }}
        />
      )}

      {currentScreen === 'noteDetail' && (
        <NoteDetail
          noteId={selectedNoteId}
          onBack={navigateBack}
          onBoxChipClick={() => {
            const activeNote = getNoteById(selectedNoteId);
            if (activeNote) {
              setSelectedBoxId(activeNote.boxId);
              navigateTo('boxDetail');
            }
          }}
          onPerspectiveClick={(type) => {
            setSelectedPerspectiveType(type);
            setActiveModal('perspectiveExpandedModal');
          }}
          onNavigate={navigateTo}
          initialTab={noteDetailInitialTab}
          isPremium={isPremium}
        />
      )}

      {currentScreen === 'peopleDirectory' && (
        <PeopleDirectory
          onBack={navigateBack}
          onNavigate={navigateTo}
          onSelectPerson={(id) => {
            setSelectedPersonId(id);
            navigateTo('personDetail');
          }}
          onAddNewPerson={async (p) => { await peopleService.createPerson({ name: p.name }); }}
        />
      )}

      {currentScreen === 'personDetail' && activePersonRecord && (
        <PersonDetail
          person={activePersonRecord}
          onBack={navigateBack}
          onUpdatePerson={async (p) => { await peopleService.updatePerson({ id: p.id, name: p.name }); }}
          onUpdateNotes={async (updatedNotes) => {
            for (const un of updatedNotes) {
              const original = getNoteById(un.id);
              if (original && JSON.stringify(original.personIds) !== JSON.stringify(un.personIds)) {
                await noteService.updateNote({ id: un.id, personIds: un.personIds });
              }
            }
          }}
          onDeletePerson={async (id) => {
            await peopleService.deletePerson(id);
            navigateBack();
          }}
          onSelectNote={(noteId) => {
            setSelectedNoteId(noteId);
            navigateTo('noteDetail');
          }}
        />
      )}

      {currentScreen === 'home' && (
        <Home
          selectedBoxId={selectedBoxId}
          onNavigate={navigateTo}
          onCreateBox={openCreateBox}
          onPlusClick={(boxId) => {
            const targetId = boxId || selectedBoxId;
            if (targetId) {
              setComposerBoxId(targetId);
              navigateTo('noteComposer');
            } else {
              openCreateBox('all', 'noteComposer');
            }
          }}
          onSelectBox={setSelectedBoxId}
          onSelectNote={setSelectedNoteId}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategoryId={homeCategoryId}
          setSelectedCategoryId={setHomeCategoryId}
          onReplaceSampleBox={() => {
            clearSampleContent();
            
            // Set setup status
            setSelectedSetupPathVal('real');
            setRealBoxDone(false);
            setFirstNoteSetupDone(false);
            
            // Clear current selection
            setSelectedBoxId('');
            
            navigateTo('createFirstBox');
          }}
        />
      )}

      {currentScreen === 'search' && (
        <Search
          onNavigate={navigateTo}
          onSelectBox={setSelectedBoxId}
          onSelectNote={setSelectedNoteId}
          query={searchQuery}
          setQuery={setSearchQuery}
        />
      )}

      {currentScreen === 'createBox' && (
        <CreateBox
          initialCategoryId={createBoxInitialCategoryId}
          targetFlow={createBoxTargetFlow}
          onBack={navigateBack}
          boxEntitlement={entitlementService.getBoxEntitlementFromEntitlement(entitlement)}
          entitlementStatus={entitlementStatus}
          onUpgradeClick={() => navigateTo('upgrade')}
          onArchiveClick={() => navigateTo('viewAllBoxes')}
          onSuccess={(boxId, categoryId, targetFlow) => {
            setSelectedBoxId(boxId);
            if (targetFlow === 'noteComposer') {
              setComposerBoxId(boxId);
              navigateTo('noteComposer');
            } else {
              navigateTo('boxDetail');
            }
          }}
        />
      )}

      {currentScreen === 'categories' && (
        <Categories
          onNavigate={navigateTo}
          onSelectCategory={setSelectedCategoryId}
        />
      )}

      {currentScreen === 'categoryDetail' && (
        <CategoryDetail
          categoryId={selectedCategoryId}
          onBack={navigateBack}
          onNavigate={navigateTo}
          onCreateBox={openCreateBox}
          onSelectBox={setSelectedBoxId}
          onSelectNote={setSelectedNoteId}
        />
      )}

      {currentScreen === 'boxDetail' && (
        <BoxDetail
          boxId={selectedBoxId}
          onBack={navigateBack}
          onNavigate={navigateTo}
          onSelectNote={setSelectedNoteId}
          onComposeInBox={() => {
            setComposerBoxId(selectedBoxId);
            navigateTo('firstNoteComposer');
          }}
        />
      )}

      {currentScreen === 'upgrade' && (
        <Upgrade
          isPremium={isPremium}
          entitlementStatus={entitlementStatus}
          onPurchase={async () => {
            const receipt = await purchasePlusAndGetReceipt();
            await entitlementService.verifyStoreKitReceipt(receipt);
            await refreshEntitlements();
          }}
          onRestore={async () => {
            const receipt = await restorePurchasesAndGetReceipt();
            await entitlementService.verifyStoreKitReceipt(receipt);
            await refreshEntitlements();
          }}
          onBack={navigateBack}
        />
      )}

      {currentScreen === 'patternsPreview' && (
        <PatternsPreview
          patterns={patterns}
          onSelectPattern={setSelectedPatternId}
          onNavigate={navigateTo}
          onBack={navigateBack}
          isPremium={isPremium}
          entitlementStatus={entitlementStatus}
        />
      )}

      {currentScreen === 'patternDetail' && (
        <PatternDetail
          pattern={activePatternRecord}
          onBack={navigateBack}
          onViewRelatedNotes={() => {
            setSearchQuery('Meeting');
            navigateTo('search');
          }}
          onViewThroughPerspective={() => {
            setSelectedNoteId('note-1');
            setSelectedPerspectiveType('unfiltered');
            setActiveModal('perspectiveExpandedModal');
          }}
        />
      )}

      {currentScreen === 'profile' && (
        <Profile
          isPremium={isPremium}
          entitlementStatus={entitlementStatus}
          boxEntitlement={entitlementService.getBoxEntitlementFromEntitlement(entitlement)}
          onNavigate={navigateTo}
          onPlusClick={() => {
            const fallbackId = selectedBoxId || (activeRealBoxes[0]?.id || '');
            if (fallbackId) setComposerBoxId(fallbackId);
            navigateTo('firstNoteComposer');
          }}
          onSignOut={handleSignOut}
        />
      )}

      {currentScreen === 'privacySecurity' && (
        <PrivacySecurity
          privacyLockRequired={privacyLockRequired}
          setPrivacyLockRequired={setPrivacyLockRequired}
          onBack={navigateBack}
        />
      )}
      {currentScreen === 'privacyReturn' && (
        <PrivacyReturn
          onUnlockSuccess={() => {
            if (lastUnlockedScreen && !['splash', 'signIn', 'privacyReturn'].includes(lastUnlockedScreen)) {
              navigateTo(lastUnlockedScreen);
            } else {
              navigateTo('home');
            }
          }}
          onBack={() => {
            if (lastUnlockedScreen && !['splash', 'signIn', 'privacyReturn'].includes(lastUnlockedScreen)) {
              navigateTo(lastUnlockedScreen);
            } else {
              navigateTo('home');
            }
          }}
        />
      )}

      {currentScreen === 'viewAllBoxes' && (
        <ViewAllBoxes
          onBack={navigateBack}
          onNavigate={navigateTo}
          onSelectBox={setSelectedBoxId}
          onCreateBox={openCreateBox}
        />
      )}

      {currentScreen === 'viewAllRecentNotes' && (
        <ViewAllRecentNotes
          onBack={navigateBack}
          onNavigate={navigateTo}
          onSelectBox={setSelectedBoxId}
          onSelectNote={setSelectedNoteId}
        />
      )}

      {/* MODAL LAYER */}
      <AddReceiptSheet
        isOpen={activeModal === 'addReceiptSheet'}
        onClose={() => setActiveModal(null)}
        attachedReceipts={composerReceipts}
        onAddReceipt={(file) => setComposerReceipts((prev) => [...prev, file])}
        onRemoveReceipt={(file) => setComposerReceipts((prev) => prev.filter((r) => r !== file))}
      />

      <TagPeopleSheet
        isOpen={activeModal === 'tagPeopleSheet'}
        onClose={() => setActiveModal(null)}
        allPeople={allPeople}
        taggedPeople={composerPeople}
        onTogglePerson={(person) => {
          if (composerPeople.includes(person)) {
            setComposerPeople((prev) => prev.filter((p) => p !== person));
          } else {
            setComposerPeople((prev) => [...prev, person]);
          }
        }}
        onAddNewPerson={(person) => {
          if (!allPeople.includes(person)) {
            setAllPeople((prev) => [...prev, person]);
          }
        }}
      />

      <PerspectiveExpandedModal
        isOpen={activeModal === 'perspectiveExpandedModal'}
        onClose={() => setActiveModal(null)}
        type={selectedPerspectiveType}
        content={activeNoteRecord?.perspectives?.[selectedPerspectiveType] || ''}
        hardRead={false}
        isPremium={isPremium}
        entitlementStatus={entitlementStatus}
        onUpgradeClick={() => navigateTo('upgrade')}
      />

      <AddMoreModal
        isOpen={activeModal === 'addMoreModal'}
        onClose={() => setActiveModal(null)}
        onSave={async (text, people) => {
          if (selectedNoteId) {
            await addMoreService.createAddMore({
              noteId: selectedNoteId,
              text,
              personIds: people,
              receiptIds: []
            });
          }
          setActiveModal(null);
        }}
        allPeople={allPeople}
      />

      <LockedBoxModal
        isOpen={activeModal === 'lockedBoxModal'}
        onClose={() => setActiveModal(null)}
        onUpgradeClick={() => navigateTo('upgrade')}
      />

      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[var(--nb-charcoal)] text-white text-[11px] font-bold px-4 py-2 rounded-full shadow-[var(--nb-shadow-lifted)] flex items-center gap-3 select-none animate-fade-in border border-white/10 pointer-events-auto">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--nb-rose-gold)] animate-pulse" />
            <span>{toastMessage}</span>
          </div>
          {toastActionLabel && onToastAction && (
            <button
              onClick={() => {
                onToastAction();
                setToastMessage(null);
                setToastActionLabel(null);
                setOnToastAction(null);
              }}
              className="px-2.5 py-1 bg-white/10 hover:bg-white/15 text-[var(--nb-rose-gold-light)] rounded-md transition-all active:scale-95 cursor-pointer text-[10px] font-black uppercase tracking-wider border border-white/5"
            >
              {toastActionLabel}
            </button>
          )}
        </div>
      )}
    </AppShell>
    </div>
  );
}
