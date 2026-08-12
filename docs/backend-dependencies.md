# Backend Dependencies

This document captures the backend features and changes needed in Antigravity to fully support the NoteBox frontend.

## Required Backend Enhancements

1. **Add canonical `/v1/categories` route**
   * Currently, the backend exposes `/v1/areas`. We require a `/v1/categories` endpoint to replace it to preserve approved NoteBox vocabulary.

2. **Add `/v1/entitlements/me`**
   * Endpoint to fetch the active user's entitlement and subscription limits (isPremium, limits for boxes/notes).

3. **Add `/v1/billing/storekit/verify`**
   * Endpoint to verify StoreKit transactions.

4. **Add `/v1/billing/storekit/restore`**
   * Endpoint to restore StoreKit purchases.

5. **Add `/v1/receipts/:id/extract-text`**
   * Endpoint for explicit on-demand OCR text extraction from receipts.

6. **Stop auto-OCR on `/v1/receipts/confirm`**
   * OCR extraction must only occur through an explicit extract action, not automatically on receipt confirmation.

7. **Add Add more Receipt linking**
   * Supporting the attachment or linking of receipts to `AddMore` blocks.

8. **Add Note plus Receipt transaction endpoint**
   * An atomic/transactional endpoint to create a note, associate receipts, and add mores simultaneously, or documented guidance on the exact create-note-then-confirm-receipt sequence.

9. **Add account deletion status endpoint**
   * An endpoint (e.g. `/v1/account/delete/status`) to poll the progress of an asynchronous account deletion job, if frontend polling is desired.

10. **Add search result highlight ranges and open target**
    * Include highlighting offsets and targets in search result schemas to enable correct deep-linking and rendering of search matches in the UI.

11. **Add explicit `personIds` support on note create**
    * Support explicit `personIds` on note creation if the backend does not parse text spans for people yet.

12. **Strict Entitlement & Concurrency Enforcement on `POST /v1/boxes`**
    * **Enforcement Requirement**: The backend must strictly resolve the user's active entitlement tier. It **MUST** ignore any client-side tier parameters, environment settings, or local dev overrides (such as `VITE_DEV_OVERRIDE_DEVELOPER`).
    * **Active Box Counting**: The backend must count the user's active real boxes (excluding boxes where `archivedAt` is not null, `deletedAt` is not null, or `isSample` is true).
    * **Limit Rules**: For users on the launch free plan, the limit is strictly 5 active real boxes. For developer, trial, and paid plans, creation is unlimited.
    * **Concurrency Handling**: Use transactions or database row-level locking to prevent race conditions during concurrent box creation requests.
    * **Error Code**: If a free-plan user attempts to create a sixth active box, the backend must abort the transaction and return a strict `BOX_LIMIT_REACHED` error (e.g., HTTP 403 Forbidden with `{ "error": { "code": "BOX_LIMIT_REACHED", "message": "..." } }`).
    * **Production Verification Status**: **NOT RUN, BACKEND REPOSITORY UNAVAILABLE**.
