// Server entry point. `server-only` makes importing this from a Client
// Component a build error — models here use firebase-admin and must stay on the
// server. Client Components import the bridge from "@dharayush7/fireclass-ssr/client".
import "server-only";

// Re-export the full firebase-admin runtime (which re-exports the core):
// decorators, QueryOptions, errors, createFireclass, AdminAdapter, etc.
export * from "@dharayush7/fireclass-js";

// Next.js additions:
export {
  initFireclassAdmin,
  resetFireclassAdmin,
  type FireclassAdminOptions,
} from "./admin";
export { getFireclass } from "./fireclass";
export {
  runAction,
  type ActionResult,
  type ActionFieldError,
} from "./actions";

// The serialization bridge is also available here for Server Components.
export {
  serialize,
  serializeList,
  reviveDates,
  type Serialized,
} from "./serialize";
