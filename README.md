# NoteBox Web Prototype

This is the current NoteBox visual and user-flow prototype.

It is a Vite React prototype, not the production iOS app.

Production v1 target:
- React Native
- Expo EAS Development Builds
- TestFlight
- App Store
- Sign in with Apple
- StoreKit
- backend entitlement enforcement
- secure local drafts
- panic hide and app switcher blur
- account deletion
- OCR consent
- no public UGC

## Documentation & Integration Handoff
- [Backend Integration Handoff](./docs/backend-integration-handoff.md)
- [Backend Dependencies](./docs/backend-dependencies.md)

## State & Read Model
The frontend state uses a **backend-hydrated read model** managed inside `src/state/noteboxStore.ts`.
- **Backend-Hydrated Read Model**: This read model stores UI state locally to support instantaneous screen updates and navigation.
- **Unidirectional Mutation**: Services are the absolute only mutation path. All updates flow through backend-integrated service layer calls which then hydrate/update the local read model with validated backend payloads. Production screen components do not call store mutators directly.
- **No Mock Success for Backend Dependencies**: If a feature is classified as a `backend_dependency` (and thus blocked on the backend), the read model will not mock or fake a successful mutation locally in production mode.

## Run

npm ci
npm run dev

## Check

npm run lint
npm run build

## Important

This web build is fully merge-ready and supports connecting directly to production backend APIs. When VITE_NOTEBOX_PROTOTYPE_MODE is disabled, a valid VITE_NOTEBOX_API_BASE_URL must be provided.

Additionally, this web build includes a StoreKit seam. The native iOS app provides real StoreKit receipt data, and a backend entitlement refresh is required before Plus unlocks.

Backend contracts are fully defined in shared types.

