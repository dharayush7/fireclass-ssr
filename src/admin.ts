import "server-only";
import {
  cert,
  getApps,
  initializeApp,
  type App,
  type ServiceAccount,
} from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

/**
 * Options for {@link initFireclassAdmin}. If none of the credential sources
 * resolve, firebase-admin falls back to Application Default Credentials.
 */
export interface FireclassAdminOptions {
  /** A service-account object or JSON string. Overrides env-based credentials. */
  serviceAccount?: ServiceAccount | string;
  /** Explicit project id (otherwise derived from the credential or env). */
  projectId?: string;
}

// A process-global cache keyed by a well-known symbol. Next.js re-evaluates
// modules across HMR and route segments; caching on globalThis (not module
// scope) guarantees a single Firestore instance and avoids the recurring
// "The default Firebase app already exists" crash on lambda warm starts.
const CACHE_KEY = Symbol.for("@dharayush7/fireclass-ssr::admin");

interface AdminCache {
  app?: App;
  db?: Firestore;
}

function cache(): AdminCache {
  const g = globalThis as typeof globalThis & { [CACHE_KEY]?: AdminCache };
  return (g[CACHE_KEY] ??= {});
}

function resolveCredential(
  options: FireclassAdminOptions,
): { credential?: ReturnType<typeof cert>; projectId?: string } {
  // 1. Explicit service account (object or JSON string).
  if (options.serviceAccount) {
    const sa =
      typeof options.serviceAccount === "string"
        ? (JSON.parse(options.serviceAccount) as ServiceAccount)
        : options.serviceAccount;
    return {
      credential: cert(sa),
      projectId: options.projectId ?? sa.projectId,
    };
  }

  // 2. Discrete env vars — the common Next.js convention. PRIVATE_KEY often
  //    arrives with escaped newlines from a single-line env value.
  const projectId =
    options.projectId ??
    process.env.FIREBASE_PROJECT_ID ??
    process.env.PROJECT_ID;
  const clientEmail =
    process.env.FIREBASE_CLIENT_EMAIL ?? process.env.CLIENT_EMAIL;
  const privateKey = (
    process.env.FIREBASE_PRIVATE_KEY ?? process.env.PRIVATE_KEY
  )?.replace(/\\n/g, "\n");

  if (projectId && clientEmail && privateKey) {
    return {
      credential: cert({ projectId, clientEmail, privateKey }),
      projectId,
    };
  }

  // 3. Application Default Credentials (GOOGLE_APPLICATION_CREDENTIALS, or a
  //    Google runtime). Let firebase-admin discover them.
  return { projectId };
}

/**
 * Initialize firebase-admin exactly once and return the shared Firestore
 * instance. Safe to call from every Server Component / Route Handler / Server
 * Action — subsequent calls return the cached instance.
 */
export function initFireclassAdmin(
  options: FireclassAdminOptions = {},
): Firestore {
  const c = cache();
  if (c.db) return c.db;

  if (getApps().length > 0) {
    c.app = getApps()[0];
  } else {
    const { credential, projectId } = resolveCredential(options);
    c.app = initializeApp(credential ? { credential, projectId } : { projectId });
  }

  c.db = getFirestore(c.app);
  return c.db;
}

/** Test/advanced hook: clear the cached admin app + Firestore instance. */
export function resetFireclassAdmin(): void {
  const g = globalThis as typeof globalThis & { [CACHE_KEY]?: AdminCache };
  delete g[CACHE_KEY];
}
