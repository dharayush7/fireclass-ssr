# fireclass-ssr v2.0.9

<code>@dharayush7/fireclass-ssr</code> v2.0.9 brings the complete Next.js App
Router documentation to the npm package page.

## What changed

- Added the Fireclass logo and removed npm, license, and type shield badges.
- Documented root and client entry points, server-only boundaries, credential
  precedence, private-key newline handling, and memoized Admin initialization.
- Added complete server model, Server Component, Client Component, RSC
  serialization, date revival, and Server Action examples.
- Documented action results, initialization cache behavior, and serialization
  limitations.
- Expanded npm keywords for App Router, Firebase Admin, React Server
  Components, Server Actions, serverless runtimes, and Firestore ODM.
- Added changelog and release notes to the published package contents.

## Runtime compatibility

No runtime API or behavior changed. The package remains compatible with
<code>@dharayush7/fireclass-js</code> <code>^2.0.8</code>.

## Verify

~~~bash
npm run typecheck
npm test
npm run build
npm pack --dry-run
~~~

Documentation: https://fireclass.ayushdhar.com/docs/api/ssr
