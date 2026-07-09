import {
  FireclassError,
  ValidationFailedError,
} from "@dharayush7/fireclass-js";

/** Field-level validation detail surfaced to the client. */
export interface ActionFieldError {
  property: string;
  constraints: Record<string, string>;
}

/** Discriminated result for use with a form's `useActionState`. */
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; details?: ActionFieldError[] };

/**
 * Wrap a Server Action body so Fireclass errors become a typed, serializable
 * result instead of a thrown exception — ideal for `useActionState`.
 *
 * ```ts
 * "use server";
 * export async function createPost(_prev, form: FormData) {
 *   return runAction(async () => {
 *     const post = new Post({ title: String(form.get("title")) });
 *     await post.save();
 *     return serialize(post);
 *   });
 * }
 * ```
 *
 * `ValidationFailedError` -> `{ ok: false, error, details }`, other Fireclass
 * errors -> `{ ok: false, error }`. Non-Fireclass errors re-throw so Next.js can
 * handle them via `error.tsx`.
 */
export async function runAction<T>(
  fn: () => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    if (err instanceof ValidationFailedError) {
      return {
        ok: false,
        error: err.message,
        details: err.errors.map((e) => ({
          property: e.property,
          constraints: e.constraints ?? {},
        })),
      };
    }
    if (err instanceof FireclassError) {
      return { ok: false, error: err.message };
    }
    throw err;
  }
}
