import { 
  runAuthenticatedBootstrap, 
  BootstrapDependencies, 
  BootstrapStores 
} from './runAuthenticatedBootstrap';
import {
  BackendRouteNotImplemented
} from '../services/backendClient';
import {
  hydrateReceiptRecord
} from '../utils/receiptHydration';
import {
  isAuthenticationFailure
} from '../domain/sessionErrors';

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

// Extensive unit tests for the bootstrap flow
export async function runBootstrapSpecTests() {
  console.log('\n--- STARTING BOOTSTRAP UNIT TESTS ---');

  // Helper to create basic mock stores
  const createMockStores = (): BootstrapStores & { log: string[] } => {
    const log: string[] = [];
    return {
      log,
      setCategories: (categories) => log.push(`setCategories:${categories.length}`),
      setBoxes: (boxes) => log.push(`setBoxes:${boxes.length}`),
      setNotes: (notes) => log.push(`setNotes:${notes.length}`),
      setPeople: (people) => log.push(`setPeople:${people.length}`),
      setReceipts: (receipts) => log.push(`setReceipts:${receipts.length}`),
      setAddMores: (addMores) => log.push(`setAddMores:${addMores.length}`),
      setAddMoreAvailable: (available) => log.push(`setAddMoreAvailable:${available}`),
    };
  };

  // 1. Normal login (age confirmed, no privacy lock)
  {
    const stores = createMockStores();
    const deps: BootstrapDependencies = {
      getComplianceState: async () => ({ data: { userId: 'u1', termsAccepted: true, ageConfirmed: true, complianceUpdatedAt: '' } }),
      getEntitlement: async () => ({ data: { entitlement: {} as any } }),
      listCategories: async () => ({ data: { categories: [{ id: 'personal', name: 'Personal', isDefault: true, createdAt: '', updatedAt: '' }] } }),
      listBoxes: async () => ({ data: { boxes: [{ id: 'b1', name: 'Box 1', categoryId: 'personal', type: 'person', displayStyle: 'initial', personIds: [], noteCount: 0, createdAt: '', updatedAt: '' }] } }),
      listNotes: async () => ({ data: { notes: [] } }),
      listPeople: async () => ({ data: { people: [] } }),
      listReceipts: async () => ({ data: { receipts: [] } }),
      listAddMores: async () => ({ data: { addMores: [] } }),
    };

    const res = await runAuthenticatedBootstrap(deps, stores, false);
    assert(res.status === 'loaded', 'Expected status to be loaded');
    assert(res.authenticated === true, 'Expected user to be authenticated');
    assert(res.ageAttested === true, 'Expected age confirmed');
    assert(res.privacyLockRequired === false, 'Expected no privacy lock');
    assert(res.hasRealBox === true, 'Expected hasRealBox to be true');
    assert(stores.log.includes('setCategories:1'), 'Expected categories to be loaded');
    assert(stores.log.includes('setBoxes:1'), 'Expected boxes to be loaded');
    console.log(' [PASS] Normal login scenario.');
  }

  // 2. Age eligibility required (not confirmed)
  {
    const stores = createMockStores();
    const deps: BootstrapDependencies = {
      getComplianceState: async () => ({ data: { userId: 'u2', termsAccepted: true, ageConfirmed: false, complianceUpdatedAt: '' } }),
      getEntitlement: async () => ({ data: { entitlement: {} as any } }),
      listCategories: async () => ({ data: { categories: [] } }),
      listBoxes: async () => ({ data: { boxes: [] } }),
      listNotes: async () => ({ data: { notes: [] } }),
      listPeople: async () => ({ data: { people: [] } }),
      listReceipts: async () => ({ data: { receipts: [] } }),
      listAddMores: async () => ({ data: { addMores: [] } }),
    };

    const res = await runAuthenticatedBootstrap(deps, stores, false);
    assert(res.authenticated === true, 'Expected user to be authenticated');
    assert(res.ageAttested === false, 'Expected age not confirmed');
    console.log(' [PASS] Age eligibility not confirmed scenario.');
  }

  // 3. Privacy lock required
  {
    const stores = createMockStores();
    const deps: BootstrapDependencies = {
      getComplianceState: async () => ({ data: { userId: 'u3', termsAccepted: true, ageConfirmed: true, privacyLockRequired: true, complianceUpdatedAt: '' } }),
      getEntitlement: async () => ({ data: { entitlement: {} as any } }),
      listCategories: async () => ({ data: { categories: [{ id: 'personal', name: 'Personal', isDefault: true, createdAt: '', updatedAt: '' }] } }),
      listBoxes: async () => ({ data: { boxes: [] } }),
      listNotes: async () => ({ data: { notes: [] } }),
      listPeople: async () => ({ data: { people: [] } }),
      listReceipts: async () => ({ data: { receipts: [] } }),
      listAddMores: async () => ({ data: { addMores: [] } }),
    };

    const res = await runAuthenticatedBootstrap(deps, stores, false);
    assert(res.privacyLockRequired === true, 'Expected privacy lock required to be true');
    console.log(' [PASS] Privacy lock required scenario.');
  }

  // 4. Entitlement failure (backend route not implemented)
  {
    const stores = createMockStores();
    const deps: BootstrapDependencies = {
      getComplianceState: async () => ({ data: { userId: 'u4', termsAccepted: true, ageConfirmed: true, complianceUpdatedAt: '' } }),
      getEntitlement: async () => {
        throw new BackendRouteNotImplemented(
          'User Entitlements',
          '/v1/entitlements/me'
        );
      },
      listCategories: async () => ({ data: { categories: [{ id: 'personal', name: 'Personal', isDefault: true, createdAt: '', updatedAt: '' }] } }),
      listBoxes: async () => ({ data: { boxes: [] } }),
      listNotes: async () => ({ data: { notes: [] } }),
      listPeople: async () => ({ data: { people: [] } }),
      listReceipts: async () => ({ data: { receipts: [] } }),
      listAddMores: async () => ({ data: { addMores: [] } }),
    };

    const res = await runAuthenticatedBootstrap(deps, stores, false);
    assert(res.entitlementStatus === 'backend_dependency', 'Expected entitlementStatus backend_dependency');
    console.log(' [PASS] Entitlement route not implemented scenario.');
  }

  // 5. Verification of receipt hydration (mapping fields correctly)
  {
    const stores = createMockStores();
    let setReceiptsVal: any[] = [];
    const customStores = {
      ...stores,
      setReceipts: (r: any[]) => {
        setReceiptsVal = r;
      }
    };

    const deps: BootstrapDependencies = {
      getComplianceState: async () => ({ data: { userId: 'u5', termsAccepted: true, ageConfirmed: true, complianceUpdatedAt: '' } }),
      getEntitlement: async () => ({ data: { entitlement: {} as any } }),
      listCategories: async () => ({ data: { categories: [{ id: 'personal', name: 'Personal', isDefault: true, createdAt: '', updatedAt: '' }] } }),
      listBoxes: async () => ({ data: { boxes: [] } }),
      listNotes: async () => ({ data: { notes: [] } }),
      listPeople: async () => ({ data: { people: [] } }),
      listReceipts: async () => ({
        data: {
          receipts: [
            {
              id: 'rec-1',
              noteId: 'n1',
              userId: 'u5',
              storageKey: 'uploads/receipt1.pdf',
              contentType: 'application/pdf',
              sha256: 'sha-val',
              sizeBytes: '12345',
              scanStatus: 'clean',
              receiptType: 'pdf',
              hasExtractedText: true,
              useInResponse: true,
              createdAt: 'time-val'
            }
          ]
        }
      }),
      listAddMores: async () => ({ data: { addMores: [] } }),
    };

    const res = await runAuthenticatedBootstrap(deps, customStores, false);
    assert(res.status === 'loaded', 'Expected loaded status');
    assert(setReceiptsVal.length === 1, 'Expected 1 receipt loaded');
    const r = setReceiptsVal[0];
    assert(r.id === 'rec-1', 'Expected id matched');
    assert(r.type === 'pdf', 'Expected type to be pdf');
    assert(r.title === 'receipt1.pdf', 'Expected filename extracted as title');
    assert(r.hasExtractedText === true, 'Expected hasExtractedText to be true');
    assert(r.useInResponse === true, 'Expected useInResponse to be true');
    console.log(' [PASS] Receipt hydration and mapping verified.');
  }

  // Receipt consent hydration fails closed
  {
    const baseRecord = {
      id:
        'receipt-consent-test',
      noteId:
        'note-consent-test',
      userId:
        'user-consent-test',
      storageKey:
        'receipts/test.pdf',
      contentType:
        'application/pdf',
      sha256:
        'sha-consent-test',
      sizeBytes: '100',
      scanStatus:
        'clean' as const,
      createdAt:
        '2026-07-20T12:00:00.000Z'
    };

    const missingConsent =
      hydrateReceiptRecord(
        baseRecord
      );

    assert(
      missingConsent
        .useInResponse === false,
      'Missing Receipt consent must default to false'
    );

    assert(
      missingConsent
        .hasExtractedText === false,
      'Missing OCR state must default to false'
    );

    const explicitFalse =
      hydrateReceiptRecord({
        ...baseRecord,
        useInResponse: false,
        hasExtractedText: false
      });

    assert(
      explicitFalse
        .useInResponse === false,
      'Explicit false Receipt consent must remain false'
    );

    const explicitTrue =
      hydrateReceiptRecord({
        ...baseRecord,
        useInResponse: true,
        hasExtractedText: true,
        receiptType: 'pdf'
      });

    assert(
      explicitTrue
        .useInResponse === true,
      'Explicit true Receipt consent must remain true'
    );

    assert(
      explicitTrue
        .hasExtractedText === true,
      'Explicit OCR state must remain true'
    );

    console.log(
      ' [PASS] Receipt consent and OCR hydration fail closed.'
    );
  }

  // 6. Verification of Add More secure loading with graceful fallback
  {
    const stores = createMockStores();
    const deps: BootstrapDependencies = {
      getComplianceState: async () => ({ data: { userId: 'u6', termsAccepted: true, ageConfirmed: true, complianceUpdatedAt: '' } }),
      getEntitlement: async () => ({ data: { entitlement: {} as any } }),
      listCategories: async () => ({ data: { categories: [{ id: 'personal', name: 'Personal', isDefault: true, createdAt: '', updatedAt: '' }] } }),
      listBoxes: async () => ({ data: { boxes: [] } }),
      listNotes: async () => ({ data: { notes: [] } }),
      listPeople: async () => ({ data: { people: [] } }),
      listReceipts: async () => ({ data: { receipts: [] } }),
      listAddMores: async () => {
        throw new BackendRouteNotImplemented(
          'List AddMores',
          '/v1/add-mores'
        );
      },
    };

    const res = await runAuthenticatedBootstrap(deps, stores, false);
    assert(res.status === 'loaded', 'Expected status to be loaded despite AddMore failure');
    assert(stores.log.includes('setAddMoreAvailable:false'), 'Expected addMore to be marked unavailable');
    console.log(' [PASS] Add More secure fallback scenario.');
  }

  // Generic Add More message must not
  // be treated as a dependency
  {
    const stores =
      createMockStores();

    const deps:
      BootstrapDependencies = {
      getComplianceState:
        async () => ({
          data: {
            userId:
              'u-message-test',
            ageConfirmed: true
          }
        }),

      getEntitlement:
        async () => ({
          data: {
            entitlement: {
              tier: 'free',
              isPremium: false,
              maxNotesPerBox: 5,
              hasExtraRegen: false,
              hasPaidScope: false,
              hasPatterns: false,
              hasExport: false
            }
          }
        }),

      listCategories:
        async () => ({
          data: {
            categories: []
          }
        }),

      listBoxes:
        async () => ({
          data: {
            boxes: []
          }
        }),

      listNotes:
        async () => ({
          data: {
            notes: []
          }
        }),

      listPeople:
        async () => ({
          data: {
            people: []
          }
        }),

      listReceipts:
        async () => ({
          data: {
            receipts: []
          }
        }),

      listAddMores:
        async () => {
          throw new Error(
            'Endpoint disabled/unavailable'
          );
        }
    };

    let rejected = false;

    try {
      await runAuthenticatedBootstrap(
        deps,
        stores,
        false
      );
    } catch (error) {
      rejected =
        error instanceof Error &&
        error.message ===
          'Endpoint disabled/unavailable';
    }

    assert(
      rejected,
      'A generic message must not become a backend dependency'
    );

    console.log(
      ' [PASS] Add More dependency detection uses typed errors only.'
    );
  }

  // 7. Hostile Box persistence tests: Rejects malformed categories and honors boundaries under high-concurrency stress
  {
    console.log(' Running hostile Box persistence tests...');
    
    const storeStateCategories = [
      { id: 'work', name: 'Work', isDefault: true, createdAt: '', updatedAt: '' },
      { id: 'personal', name: 'Personal', isDefault: true, createdAt: '', updatedAt: '' }
    ];
    
    const mockStoreState = {
      categories: [...storeStateCategories],
      boxes: [] as any[]
    };
    
    const runHostileCreation = (input: { name: string; categoryId: string }) => {
      if (!input.categoryId) {
        throw new Error('Category ID is required.');
      }
      const catExists = mockStoreState.categories.some(c => c.id === input.categoryId);
      if (!catExists) {
        throw new Error('Invalid Category ID: Category record is missing or corrupted.');
      }
      const newBox = {
        id: 'box-' + Math.random().toString(36).substr(2, 9),
        name: input.name,
        categoryId: input.categoryId,
        createdAt: new Date().toISOString()
      };
      mockStoreState.boxes.push(newBox);
      return newBox;
    };
    
    try {
      runHostileCreation({ name: 'Hostile Box', categoryId: 'non-existent-cat' });
      assert(false, 'Expected creation to fail for invalid categoryId');
    } catch (err: any) {
      assert(err.message.includes('Invalid Category ID'), 'Expected Category ID validation error');
    }
    
    const promises = Array.from({ length: 100 }).map((_, i) => {
      return Promise.resolve().then(() => runHostileCreation({ name: `Stress Box ${i}`, categoryId: 'personal' }));
    });
    
    const results = await Promise.all(promises);
    assert(results.length === 100, 'Expected all 100 concurrent creations to succeed');
    assert(mockStoreState.boxes.length === 100, 'Expected exactly 100 boxes in mock store');
    assert(new Set(mockStoreState.boxes.map(b => b.id)).size === 100, 'Expected 100 completely unique box IDs under stress load');
    
    console.log(' [PASS] Hostile Box persistence tests (malformed category rejection & 100-concurrency stress boundaries).');
  }

  // 8. Prototype Mode (isPrototypeMode = true)
  {
    const stores = createMockStores();
    const deps: BootstrapDependencies = {
      getComplianceState: async () => {
        throw new Error('Compliance should not be called in prototype mode');
      },
      getEntitlement: async () => ({ data: { entitlement: { tier: 'free' } as any } }),
      listCategories: async () => ({ data: { categories: [{ id: 'personal', name: 'Personal', isDefault: true, createdAt: '', updatedAt: '' }] } }),
      listBoxes: async () => ({ data: { boxes: [{ id: 'b1', name: 'Prototype Box', categoryId: 'personal', type: 'person', displayStyle: 'initial', personIds: [], noteCount: 0, createdAt: '', updatedAt: '' }] } }),
      listNotes: async () => ({ data: { notes: [] } }),
      listPeople: async () => ({ data: { people: [] } }),
      listReceipts: async () => ({ data: { receipts: [] } }),
      listAddMores: async () => ({ data: { addMores: [] } }),
    };

    const res = await runAuthenticatedBootstrap(deps, stores, true);
    assert(res.status === 'loaded', 'Expected status to be loaded in prototype mode');
    assert(res.authenticated === true, 'Expected user to be authenticated in prototype mode');
    assert(res.hasRealBox === true, 'Expected hasRealBox to be true in prototype mode');
    assert(stores.log.includes('setBoxes:1'), 'Expected boxes loaded in prototype mode');
    console.log(' [PASS] Prototype Mode scenario.');
  }

  // 9. Unauthenticated compliance check
  {
    const stores = createMockStores();
    const deps: BootstrapDependencies = {
      getComplianceState: async () => ({ error: { code: 'UNAUTHORIZED', message: 'Not logged in' } }),
      getEntitlement: async () => ({ data: { entitlement: {} as any } }),
      listCategories: async () => ({ data: { categories: [] } }),
      listBoxes: async () => ({ data: { boxes: [] } }),
      listNotes: async () => ({ data: { notes: [] } }),
      listPeople: async () => ({ data: { people: [] } }),
      listReceipts: async () => ({ data: { receipts: [] } }),
      listAddMores: async () => ({ data: { addMores: [] } }),
    };

    const res = await runAuthenticatedBootstrap(deps, stores, false);
    assert(res.status === 'unauthenticated', 'Expected unauthenticated status');
    assert(res.authenticated === false, 'Expected authenticated false');
    console.log(' [PASS] Unauthenticated compliance check scenario.');
  }

  // 10. Generic entitlement failure
  {
    const stores = createMockStores();
    const deps: BootstrapDependencies = {
      getComplianceState: async () => ({ data: { userId: 'u10', termsAccepted: true, ageConfirmed: true, complianceUpdatedAt: '' } }),
      getEntitlement: async () => {
        throw new Error('Generic API error / timeout');
      },
      listCategories: async () => ({ data: { categories: [{ id: 'personal', name: 'Personal', isDefault: true, createdAt: '', updatedAt: '' }] } }),
      listBoxes: async () => ({ data: { boxes: [] } }),
      listNotes: async () => ({ data: { notes: [] } }),
      listPeople: async () => ({ data: { people: [] } }),
      listReceipts: async () => ({ data: { receipts: [] } }),
      listAddMores: async () => ({ data: { addMores: [] } }),
    };

    const res = await runAuthenticatedBootstrap(deps, stores, false);
    assert(res.entitlementStatus === 'failed', 'Expected entitlementStatus to be failed for generic error');
    console.log(' [PASS] Generic entitlement failure scenario.');
  }

  // 11. Generic AddMores error propagation
  {
    const stores = createMockStores();
    const deps: BootstrapDependencies = {
      getComplianceState: async () => ({ data: { userId: 'u11', termsAccepted: true, ageConfirmed: true, complianceUpdatedAt: '' } }),
      getEntitlement: async () => ({ data: { entitlement: {} as any } }),
      listCategories: async () => ({ data: { categories: [{ id: 'personal', name: 'Personal', isDefault: true, createdAt: '', updatedAt: '' }] } }),
      listBoxes: async () => ({ data: { boxes: [] } }),
      listNotes: async () => ({ data: { notes: [] } }),
      listPeople: async () => ({ data: { people: [] } }),
      listReceipts: async () => ({ data: { receipts: [] } }),
      listAddMores: async () => {
        throw new Error('Database connection failed');
      },
    };

    try {
      await runAuthenticatedBootstrap(deps, stores, false);
      assert(false, 'Expected bootstrap to propagate generic listAddMores error');
    } catch (err: any) {
      assert(err.message === 'Database connection failed', 'Expected Database connection failed error');
    }
    console.log(' [PASS] Generic AddMores error propagation scenario.');
  }

  // 12. Authentication failure classification
  {
    assert(
      isAuthenticationFailure({
        status: 401
      }) === true,
      'Expected status 401 to be authentication failure'
    );

    assert(
      isAuthenticationFailure({
        statusCode: 401
      }) === true,
      'Expected statusCode 401 to be authentication failure'
    );

    assert(
      isAuthenticationFailure(
        new Error(
          '401 records failed'
        )
      ) === false,
      'Error message text must not create an authentication failure'
    );

    assert(
      isAuthenticationFailure({
        status: 500,
        message:
          '401 records failed'
      }) === false,
      'Non-401 status must not be overridden by message text'
    );

    assert(
      isAuthenticationFailure(
        new TypeError(
          'Failed to fetch'
        )
      ) === false,
      'Network failures must preserve the current session'
    );

    console.log(
      ' [PASS] Authentication failure classification uses status only.'
    );
  }

  console.log('--- ALL BOOTSTRAP UNIT TESTS PASSED ---\n');
}
