<p align="center">
  <a href="https://fireclass.ayushdhar.com">
    <img src="https://fireclass.ayushdhar.com/logo.png" alt="Fireclass logo" width="120" height="120" />
  </a>
</p>

<h1 align="center">@dharayush7/fireclass-ssr</h1>

<p align="center">
  Type-safe Firestore models for Next.js App Router with Firebase Admin, server-only boundaries, Server Actions, and RSC serialization.
</p>

<p align="center">
  <a href="https://fireclass.ayushdhar.com/docs/installation/nextjs">Setup</a> |
  <a href="https://fireclass.ayushdhar.com/docs/api/ssr">API reference</a> |
  <a href="https://fireclass.ayushdhar.com/docs/guides/nextjs">App Router guide</a> |
  <a href="https://github.com/dharayush7/fireclass-ssr">GitHub</a> |
  <a href="https://www.npmjs.com/package/@dharayush7/fireclass-ssr">npm</a>
</p>

<code>@dharayush7/fireclass-ssr</code> is the Fireclass runtime for Next.js App
Router. It combines the Firebase Admin model API with memoized initialization,
Server Action error handling, and a React Server Component serialization bridge.

## Runtime boundaries

| Import | Environment | Purpose |
| --- | --- | --- |
| <code>@dharayush7/fireclass-ssr</code> | Server Components, Route Handlers, Server Actions | Models, Firebase Admin, actions, and serialization |
| <code>@dharayush7/fireclass-ssr/client</code> | Client Components | Pure serialization types and date revival only |

> **Never import the root entry in a Client Component.** It imports
> <code>server-only</code> and Firebase Admin. Use the <code>/client</code>
> entry for <code>Serialized</code>, <code>serialize</code>,
> <code>serializeList</code>, and <code>reviveDates</code>.

## Installation

~~~bash
npm install @dharayush7/fireclass-ssr firebase-admin class-validator class-transformer reflect-metadata server-only
~~~

Enable decorators in the TypeScript configuration that compiles models:

~~~jsonc
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
~~~

## Firebase credentials

For local development, add service-account values to a gitignored
<code>.env.local</code>:

~~~bash
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
~~~

Credential resolution order is:

1. Explicit <code>serviceAccount</code> passed to <code>getFireclass</code> or
   <code>initFireclassAdmin</code>.
2. <code>FIREBASE_PROJECT_ID</code>, <code>FIREBASE_CLIENT_EMAIL</code>, and
   <code>FIREBASE_PRIVATE_KEY</code>.
3. Fallback aliases <code>PROJECT_ID</code>, <code>CLIENT_EMAIL</code>, and
   <code>PRIVATE_KEY</code>.
4. Application Default Credentials.

Escaped <code>\n</code> sequences in private keys are restored automatically.

> **No separate Firebase file is recommended.** Fireclass owns the memoized
> Firebase Admin initialization through <code>getFireclass()</code>.

## Create the server binding

~~~ts
// src/lib/fireclass.server.ts
import "reflect-metadata";
import "server-only";
import { getFireclass } from "@dharayush7/fireclass-ssr";

export const { BaseModel, adapter } = getFireclass();
~~~

Only initialized values belong in this local file. Import
<code>Collection</code>, <code>serializeList</code>,
<code>runAction</code>, and other standalone helpers directly from the SDK.

## Define a server-only model

~~~ts
// src/models/post.ts
import "server-only";
import { Collection } from "@dharayush7/fireclass-ssr";
import { IsDate, IsString, Length } from "class-validator";
import { Type } from "class-transformer";
import { BaseModel } from "../lib/fireclass.server";

@Collection("posts")
export class Post extends BaseModel<Post> {
  @IsString()
  @Length(1, 120)
  title!: string;

  @IsDate()
  @Type(() => Date)
  createdAt!: Date;

  constructor(data?: Partial<Post>) {
    super(data);
    Object.assign(this, data);
  }
}
~~~

## Read in a Server Component

~~~tsx
// src/app/posts/page.tsx
import { serializeList } from "@dharayush7/fireclass-ssr";
import { Post } from "@/models/post";
import { PostList } from "./post-list";

export const dynamic = "force-dynamic";

export default async function PostsPage() {
  const posts = await Post.findMany({
    orderBy: { createdAt: "desc" },
    limit: 50,
  });

  return <PostList initial={serializeList(posts)} />;
}
~~~

## Receive data in a Client Component

~~~tsx
// src/app/posts/post-list.tsx
"use client";

import {
  reviveDates,
  type Serialized,
} from "@dharayush7/fireclass-ssr/client";

interface PostShape {
  id?: string;
  title: string;
  createdAt: Date;
}

export function PostList({
  initial,
}: {
  initial: Serialized<PostShape>[];
}) {
  return (
    <ul>
      {initial.map((value) => {
        const post = reviveDates(value, ["createdAt"]);
        return (
          <li key={post.id}>
            {post.title} - {post.createdAt.toLocaleDateString()}
          </li>
        );
      })}
    </ul>
  );
}
~~~

## Mutate with a Server Action

~~~ts
// src/app/posts/actions.ts
"use server";

import {
  runAction,
  serialize,
} from "@dharayush7/fireclass-ssr";
import { revalidatePath } from "next/cache";
import { Post } from "@/models/post";

export async function createPost(formData: FormData) {
  const result = await runAction(async () => {
    const post = new Post({
      title: String(formData.get("title") ?? ""),
      createdAt: new Date(),
    });

    await post.save();
    return serialize(post);
  });

  if (result.ok) {
    revalidatePath("/posts");
  }

  return result;
}
~~~

<code>runAction</code> returns:

~~~ts
type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; details?: ActionFieldError[] };
~~~

Validation and other Fireclass errors become serializable results. Non-Fireclass
errors are re-thrown for Next.js error handling.

## Export index

| Export | Purpose |
| --- | --- |
| <code>getFireclass(options?)</code> | Return the process-global <code>BaseModel</code> and <code>AdminAdapter</code> binding |
| <code>initFireclassAdmin(options?)</code> | Initialize and cache Admin Firestore |
| <code>resetFireclassAdmin()</code> | Clear Fireclass Admin references for isolated tests |
| <code>FireclassAdminOptions</code> | Explicit credentials and project id |
| <code>runAction(fn)</code> | Convert Fireclass errors into <code>ActionResult</code> |
| <code>serialize(model)</code> | Convert one model to an RSC-safe plain object |
| <code>serializeList(models)</code> | Convert a model list |
| <code>reviveDates(value, keys)</code> | Convert selected top-level ISO strings back to Date |
| <code>Serialized</code> | Recursive serialized model type |
| Node and core exports | Models, decorators, queries, adapters, validation, and errors |

### Initialization behavior

The first <code>getFireclass()</code> call initializes Firebase Admin and
creates the adapter. Later calls return the same object; later options do not
replace the cached binding.

<code>initFireclassAdmin()</code> reuses an existing Firebase Admin app when one
exists. <code>resetFireclassAdmin()</code> clears Fireclass's Admin references
but does not delete Firebase Admin apps or clear an already-created
<code>getFireclass()</code> binding.

### Serialization behavior

<code>serialize</code> copies own enumerable fields and recursively converts
Date values to ISO strings. Prototype methods are excluded.

<code>reviveDates</code> creates a shallow copy and converts only selected
top-level string fields. It does not traverse nested paths.

## CLI setup

Run the CLI after credentials exist:

~~~bash
npx fireclass init
npx fireclass doctor
npm run build
~~~

Choose Next.js App Router. The CLI writes <code>fireclass.json</code>, a
server-only Fireclass entry, environment templates, decorator flags, and a
starter model. It uses <code>firebase: null</code> because this SDK owns Admin
initialization.

## Documentation and examples

- [Next.js installation](https://fireclass.ayushdhar.com/docs/installation/nextjs)
- [Complete SSR API](https://fireclass.ayushdhar.com/docs/api/ssr)
- [Next.js App Router guide](https://fireclass.ayushdhar.com/docs/guides/nextjs)
- [Core model API](https://fireclass.ayushdhar.com/docs/api/core)
- [Runnable Next.js application](https://github.com/dharayush7/fireclass-cli/tree/main/example/fireclass-next-app)

See [CHANGELOG.md](./CHANGELOG.md) for version history and
[RELEASE_NOTES.md](./RELEASE_NOTES.md) for the current release summary.

## License

MIT. Copyright Ayush Dhar.
