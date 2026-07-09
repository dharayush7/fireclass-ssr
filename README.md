# @dharayush7/fireclass-ssr

[![npm version](https://img.shields.io/npm/v/@dharayush7/fireclass-ssr.svg)](https://www.npmjs.com/package/@dharayush7/fireclass-ssr)
[![license](https://img.shields.io/npm/l/@dharayush7/fireclass-ssr.svg)](./LICENSE)
[![types](https://img.shields.io/npm/types/@dharayush7/fireclass-ssr.svg)](https://www.npmjs.com/package/@dharayush7/fireclass-ssr)

Type-safe Firestore models for **Next.js (App Router)**, powered by
`firebase-admin`. The Next.js runtime of the
[Fireclass](https://fireclass.ayushdhar.com) suite — it builds on
[`@dharayush7/fireclass-js`](https://github.com/dharayush7/fireclass-js) and adds
the pieces a Next.js app needs:

- a **`server-only`** boundary so admin models can't leak into client bundles
- a **memoized admin singleton** that survives HMR and warm lambda invocations
- an **RSC serialization bridge** (`serialize` / `reviveDates`) with a separate,
  dependency-free **`/client`** entry
- a **Server Action** helper that turns validation errors into typed results

## Install

```bash
npm install @dharayush7/fireclass-ssr firebase-admin class-validator class-transformer
```

`firebase-admin`, `class-validator`, and `class-transformer` are peers. Enable
decorators in `tsconfig.json`:

```jsonc
{ "compilerOptions": { "experimentalDecorators": true, "emitDecoratorMetadata": true } }
```

## Quick start

### 1. Define a server-only model

```ts
// lib/fireclass.server.ts
import "server-only";
import "reflect-metadata";
import { getFireclass, Collection } from "@dharayush7/fireclass-ssr";
import { IsString, Length } from "class-validator";

const { BaseModel } = getFireclass(); // memoized admin singleton

@Collection("posts")
export class Post extends BaseModel<Post> {
  @IsString() @Length(1, 120) title!: string;
  createdAt?: Date;
  constructor(data?: Partial<Post>) { super(data); Object.assign(this, data); }
}
```

Credentials come from env (`FIREBASE_PROJECT_ID` / `FIREBASE_CLIENT_EMAIL` /
`FIREBASE_PRIVATE_KEY`, or the `PROJECT_ID` / `CLIENT_EMAIL` / `PRIVATE_KEY`
aliases), an explicit service account passed to `getFireclass({ serviceAccount })`,
or Application Default Credentials.

### 2. Read in a Server Component, serialize to the client

```tsx
// app/page.tsx
import { serializeList } from "@dharayush7/fireclass-ssr";
import { Post } from "@/lib/fireclass.server";
import { PostList } from "./post-list";

export const dynamic = "force-dynamic";

export default async function Page() {
  const posts = await Post.findMany({ orderBy: { createdAt: "desc" } });
  return <PostList initial={serializeList(posts)} />; // RSC-safe DTOs
}
```

```tsx
// app/post-list.tsx
"use client";
import { reviveDates, type Serialized } from "@dharayush7/fireclass-ssr/client";
import type { Post } from "@/lib/fireclass.server";

export function PostList({ initial }: { initial: Serialized<Post>[] }) {
  return <>{initial.map((raw) => {
    const post = reviveDates(raw, ["createdAt"]); // ISO string -> Date
    return <div key={post.id}>{post.title}</div>;
  })}</>;
}
```

### 3. Mutate with a Server Action

```ts
// app/actions.ts
"use server";
import { runAction, serialize } from "@dharayush7/fireclass-ssr";
import { revalidatePath } from "next/cache";
import { Post } from "@/lib/fireclass.server";

export async function createPost(_prev, form: FormData) {
  const result = await runAction(async () => {
    const post = new Post({ title: String(form.get("title")), createdAt: new Date() });
    await post.save();
    return serialize(post);
  });
  if (result.ok) revalidatePath("/");
  return result; // { ok, data } | { ok:false, error, details } — for useActionState
}
```

A complete app is in [`examples/next-app`](examples/next-app).

## API

| Export | From | Purpose |
|--------|------|---------|
| `getFireclass(options?)` | `.` | Memoized `{ BaseModel, adapter }` bound to the admin singleton |
| `initFireclassAdmin(options?)` | `.` | Memoized admin Firestore instance (call directly if you only need `db`) |
| `runAction(fn)` | `.` | Wrap a Server Action; Fireclass errors → typed `ActionResult` |
| `serialize` / `serializeList` | `.` and `./client` | Model instance(s) → RSC-safe DTOs (Dates → ISO) |
| `reviveDates(dto, keys)` | `.` and `./client` | Restore selected ISO fields to `Date` on the client |
| everything from `fireclass-js` / core | `.` | Decorators, `QueryOptions`, errors, `createFireclass`, … |

**Import rule:** Server Components / Actions import from `@dharayush7/fireclass-ssr`
(guarded by `server-only`). Client Components import from
`@dharayush7/fireclass-ssr/client` (no admin/firebase code).

## License

MIT © Ayush Dhar
