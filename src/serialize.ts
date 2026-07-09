/**
 * RSC serialization bridge — the only Fireclass module safe to import from a
 * Client Component. It has NO firebase-admin / server-only imports, so pulling
 * it into a client bundle adds nothing but these pure helpers.
 *
 * A Server Component reads a model (which lives on the server) and passes its
 * serialized form across the server -> client boundary; the Client Component
 * receives a plain, JSON-safe object with Dates as ISO strings.
 */

/** A model field type after serialization (Date -> ISO string). */
type SerializedValue<V> = V extends Date
  ? string
  : V extends Array<infer U>
    ? SerializedValue<U>[]
    : V extends object
      ? { [K in keyof V]: SerializedValue<V[K]> }
      : V;

/** The plain, RSC-serializable shape of a model instance. */
export type Serialized<T> = {
  [K in keyof T]: SerializedValue<T[K]>;
};

function serializeValue(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(serializeValue);
  if (Object.prototype.toString.call(value) === "[object Object]") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>)) {
      out[key] = serializeValue((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

/**
 * Serialize a model instance to a plain object safe to pass into a Client
 * Component. Only own enumerable fields are included (methods live on the
 * prototype); Dates become ISO strings, recursively through arrays/objects.
 */
export function serialize<T extends object>(model: T): Serialized<T> {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(model)) {
    out[key] = serializeValue((model as Record<string, unknown>)[key]);
  }
  return out as Serialized<T>;
}

/** Serialize a list of model instances. */
export function serializeList<T extends object>(models: T[]): Serialized<T>[] {
  return models.map(serialize);
}

/**
 * Revive selected ISO-string fields back into `Date`s on the client, e.g. after
 * receiving a serialized model from a Server Component.
 *
 * ```ts
 * const post = reviveDates(serializedPost, ["createdAt", "updatedAt"]);
 * post.createdAt instanceof Date; // true
 * ```
 */
export function reviveDates<T extends Record<string, unknown>, K extends keyof T>(
  obj: T,
  dateKeys: K[],
): Omit<T, K> & Record<K, Date> {
  const out = { ...obj } as Record<string, unknown>;
  for (const key of dateKeys) {
    const value = out[key as string];
    if (typeof value === "string") {
      out[key as string] = new Date(value);
    }
  }
  return out as Omit<T, K> & Record<K, Date>;
}
