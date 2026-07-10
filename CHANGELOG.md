# Changelog

All notable changes to `@dharayush7/fireclass-ssr`. Adheres to
[Keep a Changelog](https://keepachangelog.com) and [Semantic Versioning](https://semver.org).

## [2.0.9] - 2026-07-10

### Documentation

- Rebuilt the README from the website Next.js setup, SSR API, and App Router
  guide.
- Added credential precedence, memoized initialization, server-only model
  setup, Server Component reads, client-safe serialization, date revival, and
  Server Action examples.
- Clarified root versus client entry points and removed npm, license, and type
  shield badges.

### Changed

- Expanded npm discovery metadata for Next.js App Router, Firebase Admin, React
  Server Components, Server Actions, serialization, and Firestore ODM searches.
- Linked the npm homepage directly to the SSR API and included release
  documentation in the package contents.

### Compatibility

- No runtime API or behavior changed in this release.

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
