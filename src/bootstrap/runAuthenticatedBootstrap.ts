import {
  AddMore,
  Box,
  Category,
  Entitlement,
  HydratedReceiptRecord,
  Note,
  Person,
  Receipt
} from '../shared/contracts';
import {
  BackendRouteNotImplemented
} from '../services/backendClient';
import {
  selectActiveRealBoxes
} from '../utils/boxSelectors';

export type BootstrapStatus =
  | 'loaded'
  | 'unauthenticated';

export type BootstrapEntitlementStatus =
  | 'available'
  | 'backend_dependency'
  | 'failed';

interface APIError {
  code: string;
  message: string;
}

interface APIResponse<T> {
  data?: T;
  error?: APIError;
}

export interface BootstrapDependencies {
  getComplianceState: () => Promise<
    APIResponse<{
      userId: string;
      ageAttested?: boolean;
      ageConfirmed?: boolean;
      privacyLockRequired?: boolean;
    }>
  >;

  getEntitlement: () => Promise<
    APIResponse<{
      entitlement: Entitlement;
    }>
  >;

  listCategories: () => Promise<
    APIResponse<{
      categories: Category[];
    }>
  >;

  listBoxes: () => Promise<
    APIResponse<{
      boxes: Box[];
    }>
  >;

  listNotes: () => Promise<
    APIResponse<{
      notes: Note[];
    }>
  >;

  listPeople: () => Promise<
    APIResponse<{
      people: Person[];
    }>
  >;

  listReceipts: () => Promise<
    APIResponse<{
      receipts:
        HydratedReceiptRecord[];
    }>
  >;

  listAddMores: () => Promise<
    APIResponse<{
      addMores: AddMore[];
    }>
  >;
}

export interface BootstrapStores {
  setCategories:
    (categories: Category[]) => void;

  setBoxes:
    (boxes: Box[]) => void;

  setNotes:
    (notes: Note[]) => void;

  setPeople:
    (people: Person[]) => void;

  setReceipts:
    (receipts: Receipt[]) => void;

  setAddMores:
    (addMores: AddMore[]) => void;

  setAddMoreAvailable:
    (available: boolean) => void;
}

export interface AuthenticatedBootstrapResult {
  status: BootstrapStatus;
  authenticated: boolean;
  ageAttested: boolean;
  privacyLockRequired: boolean;
  entitlementStatus:
    BootstrapEntitlementStatus;
  entitlement?: Entitlement;
  hasRealBox: boolean;
}

function requireData<T>(
  response: APIResponse<T>,
  label: string
): T {
  if (response.error) {
    throw new Error(
      `${label} failed: ` +
      response.error.message
    );
  }

  if (!response.data) {
    throw new Error(
      `${label} returned malformed data.`
    );
  }

  return response.data;
}

function mapReceipt(
  record: HydratedReceiptRecord
): Receipt {
  return {
    id: record.id,
    noteId: record.noteId,
    storageKey: record.storageKey,
    contentType: record.contentType,
    type: record.receiptType,
    title:
      record.storageKey
        .split('/')
        .pop() ??
      'Receipt',
    hasExtractedText:
      record.hasExtractedText,
    useInResponse:
      record.useInResponse === true,
    createdAt: record.createdAt
  };
}

async function loadEntitlement(
  dependencies: BootstrapDependencies
): Promise<{
  entitlementStatus:
    BootstrapEntitlementStatus;
  entitlement?: Entitlement;
}> {
  try {
    const entitlementData =
      requireData(
        await dependencies
          .getEntitlement(),
        'Entitlement loading'
      );

    return {
      entitlementStatus:
        'available',
      entitlement:
        entitlementData.entitlement
    };
  } catch (error) {
    if (
      error instanceof
      BackendRouteNotImplemented
    ) {
      return {
        entitlementStatus:
          'backend_dependency'
      };
    }

    return {
      entitlementStatus:
        'failed'
    };
  }
}

async function loadPrivateRecords(
  dependencies:
    BootstrapDependencies,
  stores:
    BootstrapStores
): Promise<Box[]> {
  const categoryData =
    requireData(
      await dependencies
        .listCategories(),
      'Category loading'
    );

  const boxData =
    requireData(
      await dependencies.listBoxes(),
      'Box loading'
    );

  const noteData =
    requireData(
      await dependencies.listNotes(),
      'Note loading'
    );

  const peopleData =
    requireData(
      await dependencies.listPeople(),
      'People loading'
    );

  const receiptData =
    requireData(
      await dependencies
        .listReceipts(),
      'Receipt loading'
    );

  stores.setCategories(
    categoryData.categories
  );

  stores.setBoxes(
    boxData.boxes
  );

  stores.setNotes(
    noteData.notes
  );

  stores.setPeople(
    peopleData.people
  );

  stores.setReceipts(
    receiptData.receipts.map(
      mapReceipt
    )
  );

  try {
    const addMoreData =
      requireData(
        await dependencies
          .listAddMores(),
        'Add More loading'
      );

    stores.setAddMores(
      addMoreData.addMores
    );

    stores.setAddMoreAvailable(
      true
    );
  } catch (error) {
    if (
      error instanceof
      BackendRouteNotImplemented
    ) {
      stores.setAddMoreAvailable(
        false
      );
    } else {
      throw error;
    }
  }

  return boxData.boxes;
}

export async function
runAuthenticatedBootstrap(
  dependencies:
    BootstrapDependencies,
  stores:
    BootstrapStores,
  isPrototypeMode: boolean
): Promise<
  AuthenticatedBootstrapResult
> {
  if (isPrototypeMode) {
    const entitlementResult =
      await loadEntitlement(
        dependencies
      );

    const boxes =
      await loadPrivateRecords(
        dependencies,
        stores
      );

    return {
      status: 'loaded',
      authenticated: true,
      ageAttested: true,
      privacyLockRequired: false,
      ...entitlementResult,
      hasRealBox:
        selectActiveRealBoxes(
          boxes
        ).length > 0
    };
  }

  const complianceResponse =
    await dependencies
      .getComplianceState();

  if (
    complianceResponse.error ||
    !complianceResponse.data?.userId
  ) {
    return {
      status: 'unauthenticated',
      authenticated: false,
      ageAttested: false,
      privacyLockRequired: false,
      entitlementStatus: 'failed',
      hasRealBox: false
    };
  }

  const ageAttested =
    complianceResponse.data
      .ageAttested ??
    complianceResponse.data
      .ageConfirmed ??
    false;

  const privacyLockRequired =
    complianceResponse.data
      .privacyLockRequired === true;

  if (!ageAttested) {
    return {
      status: 'loaded',
      authenticated: true,
      ageAttested: false,
      privacyLockRequired,
      entitlementStatus: 'failed',
      hasRealBox: false
    };
  }

  const entitlementResult =
    await loadEntitlement(
      dependencies
    );

  const boxes =
    await loadPrivateRecords(
      dependencies,
      stores
    );

  return {
    status: 'loaded',
    authenticated: true,
    ageAttested: true,
    privacyLockRequired,
    ...entitlementResult,
    hasRealBox:
      selectActiveRealBoxes(
        boxes
      ).length > 0
  };
}
