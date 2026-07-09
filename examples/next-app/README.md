# fireclass-ssr — Next.js App Router example

A posts CRUD demo built with
[`@dharayush7/fireclass-ssr`](../../), showing the Next.js integration end to end:

- [`lib/fireclass.server.ts`](lib/fireclass.server.ts) — `server-only` `Post`
  model bound to the memoized admin singleton via `getFireclass()`
- [`app/page.tsx`](app/page.tsx) — a **Server Component** that reads Firestore
  with `firebase-admin` and `serializeList`s the models across the RSC boundary
- [`app/post-list.tsx`](app/post-list.tsx) — a **Client Component** importing
  only `@dharayush7/fireclass-ssr/client` (no admin code in the client bundle),
  using `reviveDates` to restore `Date`s
- [`app/new-post-form.tsx`](app/new-post-form.tsx) — a form driven by
  `useActionState`
- [`app/actions.ts`](app/actions.ts) — Server Actions using `runAction` +
  `serialize` + `revalidatePath`

## Why this is optimized for Next.js

- **`server-only`** on the model/admin modules turns any accidental client
  import into a build error.
- The admin app is a **`globalThis` singleton**, so HMR and warm lambda
  invocations never re-`initializeApp` (no "app already exists" crash).
- Client Components import from the dependency-free **`/client`** entry, keeping
  `firebase-admin` out of the browser bundle.
- The page is `force-dynamic` so Firestore is read per request, not at build.

## Run it

```bash
pnpm install
cp .env.example .env.local   # fill in your service-account values
pnpm dev                     # http://localhost:3000
```

Make sure Firestore is enabled on the project (Console → Build → Firestore
Database → Create database).
