import "server-only";
import { createFireclass } from "@dharayush7/fireclass-js";
import { initFireclassAdmin, type FireclassAdminOptions } from "./admin";

const CACHE_KEY = Symbol.for("@dharayush7/fireclass-ssr::fireclass");

type FireclassInstance = ReturnType<typeof createFireclass>;

/**
 * Get the memoized Fireclass instance (`{ BaseModel, adapter }`) bound to the
 * admin Firestore singleton. Define your models against `getFireclass().BaseModel`
 * in a `server-only` module and reuse them across the app.
 *
 * ```ts
 * // lib/fireclass.server.ts
 * import { getFireclass, Collection } from "@dharayush7/fireclass-ssr";
 * const { BaseModel } = getFireclass();
 *
 * @Collection("posts")
 * export class Post extends BaseModel<Post> {
 *   @IsString() title!: string;
 *   constructor(data?: Partial<Post>) { super(data); Object.assign(this, data); }
 * }
 * ```
 */
export function getFireclass(options?: FireclassAdminOptions): FireclassInstance {
  const g = globalThis as typeof globalThis & {
    [CACHE_KEY]?: FireclassInstance;
  };
  return (g[CACHE_KEY] ??= createFireclass(initFireclassAdmin(options)));
}
