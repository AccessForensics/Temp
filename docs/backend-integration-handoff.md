# NoteBox Frontend - Backend Integration Handoff

This frontend codebase has been prepared for migration into Antigravity and connection to the Antigravity backend.

> **CRITICAL NOTE:** The backend source code is NOT inside AI Studio. This repository contains only the prepared NoteBox frontend client.

## Architectural Guidelines

The frontend is prepared to run either in prototype mockup mode (using an in-memory client-side database for localized UI previews) or in production merge-target mode (talking to real `/v1` endpoints under the configured API base URL).

No raw client-side logic performs backend state mutation under production mode. If a required backend route is missing, the service layer throws a strict `BackendRouteNotImplemented` error.

## Service Registry & Route Mapping

The table below lists every service method and its corresponding backend route mapping or dependency classification:

| Frontend Service Method | Backend Route Expected | Type / Classification |
| --- | --- | --- |
| **sessionService.signInWithApple** | `POST /v1/auth/apple` | `implemented_backend_route` |
| **sessionService.refreshToken** | `POST /v1/auth/refresh` | `implemented_backend_route` |
| **sessionService.signOut** | `POST /v1/auth/logout` | `implemented_backend_route` |
| **complianceService.getEligibility** | `GET /v1/auth/eligibility` | `implemented_backend_route` |
| **complianceService.confirmEligibility** | `POST /v1/auth/eligibility` | `implemented_backend_route` |
| **complianceService.declineEligibility** | `POST /v1/auth/eligibility/decline` | `implemented_backend_route` |
| **boxService.listBoxes** | `GET /v1/boxes` | `implemented_backend_route` |
| **boxService.createBox** | `POST /v1/boxes` | `implemented_backend_route` |
| **boxService.updateBox** | `PATCH /v1/boxes/:id` | `implemented_backend_route` |
| **boxService.deleteBox** | `DELETE /v1/boxes/:id` | `implemented_backend_route` |
| **categoryService.listCategories** | `GET /v1/areas` | `implemented_backend_route` *(maps to Areas)* |
| **categoryService.createCategory** | `POST /v1/areas` | `implemented_backend_route` *(maps to Areas)* |
| **categoryService.updateCategory** | `PATCH /v1/areas/:id` | `implemented_backend_route` *(maps to Areas)* |
| **categoryService.deleteCategory** | `DELETE /v1/areas/:id` | `implemented_backend_route` *(maps to Areas)* |
| **noteService.listNotes** | `GET /v1/notes` | `implemented_backend_route` |
| **noteService.createNote** | `POST /v1/notes` | `implemented_backend_route` |
| **noteService.getNote** | `GET /v1/notes/:id` | `implemented_backend_route` |
| **noteService.updateNote** | `PATCH /v1/notes/:id` | `implemented_backend_route` |
| **noteService.deleteNote** | `DELETE /v1/notes/:id` | `implemented_backend_route` |
| **addMoreService.createAddMore** | `POST /v1/notes/:id/add-more` | `implemented_backend_route` |
| **personService.listPeople** | `GET /v1/people` | `implemented_backend_route` |
| **personService.createPerson** | `POST /v1/people` | `implemented_backend_route` |
| **personService.getPerson** | `GET /v1/people/:id` | `implemented_backend_route` |
| **personService.updatePerson** | `PATCH /v1/people/:id` | `implemented_backend_route` |
| **personService.deletePerson** | `DELETE /v1/people/:id` | `implemented_backend_route` |
| **personService.pickerSearch** | `POST /v1/people/picker-search` | `implemented_backend_route` |
| **receiptService.listReceipts** | `GET /v1/receipts` | `implemented_backend_route` |
| **receiptService.requestUploadUrl** | `POST /v1/receipts/upload-url` | `implemented_backend_route` |
| **receiptService.confirmReceipt** | `POST /v1/receipts/confirm` | `implemented_backend_route` |
| **receiptService.deleteReceipt** | `DELETE /v1/receipts/:id` | `implemented_backend_route` |
| **noteService.generatePerspectives** | `POST /v1/notes/:id/perspectives` | `implemented_backend_route` |
| **noteService.getPerspectives** | `GET /v1/notes/:id/perspectives` | `implemented_backend_route` |
| **patternService.getPatterns** | `GET /v1/patterns` | `implemented_backend_route` |
| **searchService.search** | `GET /v1/search` | `implemented_backend_route` |
| **searchService.searchPeople** | `GET /v1/search/people` | `implemented_backend_route` |
| **privacyService.updatePreferences** | `PATCH /v1/privacy/preferences` | `implemented_backend_route` |
| **privacyService.updateConsent** | `PATCH /v1/privacy/consent` | `implemented_backend_route` |
| **privacyService.optOut** | `POST /v1/privacy/opt-out` | `implemented_backend_route` |
| **privacyService.exportData** | `POST /v1/privacy/export` | `implemented_backend_route` |
| **privacyService.requestDataInfo** | `POST /v1/privacy/request` | `implemented_backend_route` |
| **accountDeletionService.deleteAccount**| `POST /v1/account/delete` | `implemented_backend_route` |
| **categoryService.migrateToCategories** | `/v1/categories` | `backend_dependency` |
| **entitlementService.getEntitlement** | `GET /v1/entitlements/me` | `backend_dependency` |
| **storeKitService.verifyStoreKit** | `POST /v1/billing/storekit/verify` | `backend_dependency` |
| **storeKitService.restoreStoreKit** | `POST /v1/billing/storekit/restore` | `backend_dependency` |
| **receiptService.extractText** | `POST /v1/receipts/:id/extract-text` | `backend_dependency` |

## Missing Backend Features Documented

All gaps between the existing audit-backend routes and expected high-fidelity behaviors are cataloged in [docs/backend-dependencies.md](./backend-dependencies.md). 

When these endpoints are requested in target mode, the frontend throws `BackendRouteNotImplemented` rather than presenting simulated successes.

## Box Creation & Access Tier Enforcement Contract (`POST /v1/boxes`)

When migrating the frontend to production target mode, the backend implementation of `POST /v1/boxes` must strictly enforce the canonical box limits:

1. **Ignoring Client-Side State / Overrides**: The backend must completely ignore any client-side overrides, environment flags (such as `VITE_DEV_OVERRIDE_DEVELOPER`), or requested tiers sent by the client. It must resolve the tier and limits exclusively from the authenticated user's session and the central subscription database.
2. **Active Box Counting**: To determine if a user is within limits, the backend must count only active, real boxes. It **MUST** exclude boxes that are archived (`archivedAt` is not null), deleted (`deletedAt` is not null), or are sample boxes (`isSample` is true).
3. **Limit Rules**:
   - **Launch Free Plan**: Exactly 5 active real boxes.
   - **Developer, Trial, and Paid Plans**: Unlimited box creation.
4. **Concurrency Guarding**: Implement row-level database locks or transaction isolation during box creation to prevent race conditions (e.g., creating multiple boxes concurrently to bypass the limit check).
5. **Standardized Error Responses**: If a user on the free plan attempts to create a sixth active box, the server must fail the request with HTTP `403 Forbidden` and return the following canonical error payload:
   ```json
   {
     "error": {
       "code": "BOX_LIMIT_REACHED",
       "message": "You have reached the maximum limit of 5 active Boxes for the free plan."
     }
   }
   ```
6. **Production Verification Status**: **NOT RUN, BACKEND REPOSITORY UNAVAILABLE** (as the backend source code and repository are not hosted in this workspace).

