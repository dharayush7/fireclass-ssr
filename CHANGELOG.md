# Changelog

All notable changes to `@dharayush7/fireclass-ssr`. Adheres to
[Keep a Changelog](https://keepachangelog.com) and [Semantic Versioning](https://semver.org).

## [2.0.8] - 2026-07-09

First public release of the Fireclass suite's Next.js runtime, building on
`@dharayush7/fireclass-js` `^2.0.8`.

### Added

- `getFireclass(options?)` — memoized `{ BaseModel, adapter }` bound to a
  `globalThis`-cached firebase-admin singleton (HMR- and warm-start-safe).
- `initFireclassAdmin(options?)` / `resetFireclassAdmin()` — the underlying admin
  singleton, resolving credentials from an explicit service account (object or
  JSON string), env vars (`FIREBASE_*` / `PROJECT_ID`·`CLIENT_EMAIL`·`PRIVATE_KEY`,
  with `\n` unescaping), or Application Default Credentials.
- `serialize` / `serializeList` / `reviveDates` — an RSC serialization bridge
  (Dates ↔ ISO strings), exported from both `.` and a dependency-free
  `./client` entry for Client Components.
- `runAction(fn)` — Server Action wrapper mapping Fireclass errors to a typed
  `ActionResult` (ideal for `useActionState`).
- `server-only` guard on the main entry; re-exports the full `fireclass-js`
  (and core) API.
- `examples/next-app` — a runnable App Router demo (`next build` verified;
  no `firebase-admin` in the client bundle).
- 18 tests: serialization bridge, admin memoization + every credential path,
  and the action wrapper.
