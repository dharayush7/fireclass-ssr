// No-op stand-in for the `server-only` package during tests. In a real Next.js
// build, `server-only` throws if imported from a Client Component; that guard
// is irrelevant in the vitest (node) environment.
export {};
