# fireclass-ssr v2.0.8

**`@dharayush7/fireclass-ssr`** — the first public release of the Fireclass suite's **Next.js (App Router)** runtime.

It builds on [`@dharayush7/fireclass-js`](https://www.npmjs.com/package/@dharayush7/fireclass-js) and adds the pieces a Next.js app needs to use `firebase-admin` models safely and ergonomically.

## Highlights

- **`getFireclass(options?)`** — a memoized `{ BaseModel, adapter }` bound to a `globalThis`-cached firebase-admin singleton that survives HMR and warm lambda invocations (no "app already exists" crash).
- **`initFireclassAdmin(options?)`** — the underlying admin singleton, resolving credentials from an explicit service account (object or JSON string), env vars (`FIREBASE_*` / `PROJECT_ID`·`CLIENT_EMAIL`·`PRIVATE_KEY`, with `\n` unescaping), or Application Default Credentials.
- **RSC serialization bridge** — `serialize` / `serializeList` / `reviveDates` (Dates ↔ ISO strings), exported from both `.` and a dependency-free **`./client`** entry so Client Components pull no admin/firebase code.
- **`runAction(fn)`** — a Server Action wrapper that turns Fireclass errors into a typed `ActionResult` (ideal for `useActionState`).
- **`server-only` boundary** on the main entry, so an accidental client import is a build error. Re-exports the full `fireclass-js` (and core) API.

## Why it's optimized for Next.js

- `server-only` keeps admin models out of client bundles.
- The admin app is a `globalThis` singleton — one Firestore instance across HMR / route segments / warm starts.
- Client Components import the dependency-free `/client` entry, so **`firebase-admin` never enters the browser bundle**.

## Install

```bash
npm install @dharayush7/fireclass-ssr firebase-admin class-validator class-transformer
```

`firebase-admin`, `class-validator`, `class-transformer`, and `next` are peers. `@dharayush7/fireclass-js` (`^2.0.8`, which pulls in core) is a regular dependency. Enable decorators in `tsconfig.json`:

```jsonc
{ "compilerOptions": { "experimentalDecorators": true, "emitDecoratorMetadata": true } }
```

## Quick look

```ts
// lib/fireclass.server.ts
import "server-only";
import "reflect-metadata";
import { getFireclass, Collection } from "@dharayush7/fireclass-ssr";
import { IsString, Length } from "class-validator";

const { BaseModel } = getFireclass();

@Collection("posts")
export class Post extends BaseModel<Post> {
  @IsString() @Length(1, 120) title!: string;
  createdAt?: Date;
  constructor(data?: Partial<Post>) { super(data); Object.assign(this, data); }
}
```

```tsx
// app/page.tsx — Server Component
import { serializeList } from "@dharayush7/fireclass-ssr";
import { Post } from "@/lib/fireclass.server";
import { PostList } from "./post-list"; // Client Component using "@dharayush7/fireclass-ssr/client"

export const dynamic = "force-dynamic";

export default async function Page() {
  const posts = await Post.findMany({ orderBy: { createdAt: "desc" } });
  return <PostList initial={serializeList(posts)} />;
}
```

A complete App Router app is in [`examples/next-app`](./examples/next-app).

## Import rule

Server Components / Route Handlers / Server Actions import from `@dharayush7/fireclass-ssr` (guarded by `server-only`). Client Components import from `@dharayush7/fireclass-ssr/client` (no admin/firebase code).

## Quality

- **18 tests**: serialization round-trips, admin memoization + every credential path, and the action wrapper.
- The App Router example **`next build`s cleanly** — route dynamic, ~102 kB First Load JS with **no `firebase-admin` in the client bundle**.
- Dual **ESM + CJS** build with type declarations for both `.` and `./client`. `fireclass-js` is kept external (single shared copy across the suite).

## The Fireclass suite

| Package | Runtime | For |
|---------|---------|-----|
| `@dharayush7/fireclass-core` | none (pure TS) | shared modeling core |
| `@dharayush7/fireclass-js` | firebase-admin | Node / Express |
| **`@dharayush7/fireclass-ssr`** | firebase-admin | **Next.js (App Router) — this package** |
| `@dharayush7/fireclass-react` | firebase client SDK | React (realtime hooks) |

**Docs:** https://fireclass.ayushdhar.com

---

**Full API and examples:** see the [README](./README.md). **Changelog:** see [CHANGELOG.md](./CHANGELOG.md).
