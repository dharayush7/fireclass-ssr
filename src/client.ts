// Client-safe entry point. Intentionally exports ONLY the pure serialization
// bridge — no server-only, firebase-admin, or model factory — so importing
// "@dharayush7/fireclass-ssr/client" from a Client Component stays cheap.
export {
  serialize,
  serializeList,
  reviveDates,
  type Serialized,
} from "./serialize";
