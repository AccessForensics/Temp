import assert from 'node:assert/strict';
import test from 'node:test';

import {
  resolveEntitlementAccess
} from './entitlementAccess';

import {
  resolveBoxEntitlement
} from './boxEntitlements';

import {
  getInitialEntitlementState,
  getPrototypeEntitlement
} from './prototypeEntitlement';

test(
  'confirmed free entitlement',
  () => {
    assert.equal(
      resolveEntitlementAccess(
        'available',
        false
      ),
      'confirmed_free'
    );
  }
);

test(
  'confirmed premium entitlement',
  () => {
    assert.equal(
      resolveEntitlementAccess(
        'available',
        true
      ),
      'confirmed_premium'
    );
  }
);

test(
  'backend dependency remains unavailable',
  () => {
    assert.equal(
      resolveEntitlementAccess(
        'backend_dependency',
        false
      ),
      'unavailable'
    );

    assert.equal(
      resolveEntitlementAccess(
        'backend_dependency',
        true
      ),
      'unavailable'
    );
  }
);

test(
  'failed entitlement remains unavailable',
  () => {
    assert.equal(
      resolveEntitlementAccess(
        'failed',
        false
      ),
      'unavailable'
    );

    assert.equal(
      resolveEntitlementAccess(
        'failed',
        true
      ),
      'unavailable'
    );
  }
);

test(
  'developer-state consistency acceptance test',
  () => {
    const initialPrototypeState =
      getInitialEntitlementState(true);

    assert.equal(
      initialPrototypeState.status,
      'available'
    );

    let entitlement =
      initialPrototypeState.entitlement;

    let entitlementAccess =
      resolveEntitlementAccess(
        initialPrototypeState.status,
        entitlement.isPremium
      );

    let boxEntitlement =
      resolveBoxEntitlement(
        entitlement
      );

    assert.equal(
      entitlementAccess,
      'confirmed_free'
    );

    assert.equal(
      entitlement.tier,
      'free'
    );

    assert.equal(
      boxEntitlement
        .canCreateUnlimitedBoxes,
      false
    );

    assert.equal(
      boxEntitlement.maxActiveBoxes,
      5
    );

    assert.equal(
      entitlement.maxNotesPerBox,
      5
    );

    assert.equal(
      entitlement.hasPatterns,
      false
    );

    assert.equal(
      entitlement.hasPaidScope,
      false
    );

    assert.equal(
      entitlement.hasExport,
      false
    );

    entitlement =
      getPrototypeEntitlement(true);

    entitlementAccess =
      resolveEntitlementAccess(
        'available',
        entitlement.isPremium
      );

    boxEntitlement =
      resolveBoxEntitlement(
        entitlement
      );

    assert.equal(
      entitlementAccess,
      'confirmed_premium'
    );

    assert.equal(
      entitlement.tier,
      'paid'
    );

    assert.equal(
      boxEntitlement
        .canCreateUnlimitedBoxes,
      true
    );

    assert.equal(
      boxEntitlement.maxActiveBoxes,
      null
    );

    assert.equal(
      entitlement.maxNotesPerBox,
      1000
    );

    assert.equal(
      entitlement.hasPatterns,
      true
    );

    assert.equal(
      entitlement.hasPaidScope,
      true
    );

    assert.equal(
      entitlement.hasExport,
      true
    );

    entitlement =
      getPrototypeEntitlement(false);

    entitlementAccess =
      resolveEntitlementAccess(
        'available',
        entitlement.isPremium
      );

    boxEntitlement =
      resolveBoxEntitlement(
        entitlement
      );

    assert.equal(
      entitlementAccess,
      'confirmed_free'
    );

    assert.equal(
      entitlement.tier,
      'free'
    );

    assert.equal(
      boxEntitlement
        .canCreateUnlimitedBoxes,
      false
    );

    assert.equal(
      boxEntitlement.maxActiveBoxes,
      5
    );

    assert.equal(
      entitlement.maxNotesPerBox,
      5
    );

    assert.equal(
      entitlement.hasPatterns,
      false
    );

    assert.equal(
      entitlement.hasPaidScope,
      false
    );

    assert.equal(
      entitlement.hasExport,
      false
    );

    const signedOutPrototypeState =
      getInitialEntitlementState(true);

    assert.equal(
      signedOutPrototypeState.status,
      'available'
    );

    assert.equal(
      signedOutPrototypeState
        .entitlement.isPremium,
      false
    );

    assert.equal(
      signedOutPrototypeState
        .entitlement.tier,
      'free'
    );

    const signedOutProductionState =
      getInitialEntitlementState(false);

    assert.equal(
      signedOutProductionState.status,
      'backend_dependency'
    );

    assert.equal(
      signedOutProductionState
        .entitlement.isPremium,
      false
    );

    assert.equal(
      signedOutProductionState
        .entitlement.tier,
      'free'
    );
  }
);
