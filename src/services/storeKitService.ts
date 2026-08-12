/**
 * StoreKit Service
 * Abstraction for purchase and restore actions on iOS / StoreKit.
 * Throws a safe, clear error in the web build.
 * status: prototype_only
 */

export async function purchasePlusAndGetReceipt(): Promise<string> {
  throw new Error('StoreKit is unavailable in this web build.');
}

export async function restorePurchasesAndGetReceipt(): Promise<string> {
  throw new Error('StoreKit is unavailable in this web build.');
}
