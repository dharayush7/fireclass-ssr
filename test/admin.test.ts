import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Mock the firebase-admin surface used by admin.ts.
vi.mock("firebase-admin/app", () => ({
  getApps: vi.fn(() => []),
  initializeApp: vi.fn(() => ({ name: "[DEFAULT]" })),
  cert: vi.fn((sa) => ({ __cred: sa })),
}));
vi.mock("firebase-admin/firestore", () => ({
  getFirestore: vi.fn(() => ({ __db: true })),
}));

import * as adminApp from "firebase-admin/app";
import * as adminFs from "firebase-admin/firestore";
import { initFireclassAdmin, resetFireclassAdmin } from "../src/admin";

const savedEnv = { ...process.env };

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(adminApp.getApps).mockReturnValue([]);
  resetFireclassAdmin();
});

afterEach(() => {
  process.env = { ...savedEnv };
});

describe("initFireclassAdmin", () => {
  it("initializes once and caches the Firestore instance", () => {
    const db1 = initFireclassAdmin({ projectId: "p" });
    const db2 = initFireclassAdmin({ projectId: "p" });
    expect(db1).toBe(db2);
    expect(adminApp.initializeApp).toHaveBeenCalledTimes(1);
    expect(adminFs.getFirestore).toHaveBeenCalledTimes(1);
  });

  it("re-initializes after reset", () => {
    initFireclassAdmin({ projectId: "p" });
    resetFireclassAdmin();
    initFireclassAdmin({ projectId: "p" });
    expect(adminApp.initializeApp).toHaveBeenCalledTimes(2);
  });

  it("reuses an already-initialized default app", () => {
    vi.mocked(adminApp.getApps).mockReturnValue([{ name: "[DEFAULT]" } as never]);
    initFireclassAdmin();
    expect(adminApp.initializeApp).not.toHaveBeenCalled();
    expect(adminFs.getFirestore).toHaveBeenCalledWith({ name: "[DEFAULT]" });
  });

  it("builds a credential from an explicit service account", () => {
    initFireclassAdmin({
      serviceAccount: { projectId: "p", clientEmail: "e", privateKey: "k" },
    });
    expect(adminApp.cert).toHaveBeenCalledWith({
      projectId: "p",
      clientEmail: "e",
      privateKey: "k",
    });
  });

  it("parses a service account passed as a JSON string", () => {
    initFireclassAdmin({
      serviceAccount: JSON.stringify({ projectId: "p", clientEmail: "e", privateKey: "k" }),
    });
    expect(adminApp.cert).toHaveBeenCalledWith({
      projectId: "p",
      clientEmail: "e",
      privateKey: "k",
    });
  });

  it("builds a credential from env vars and unescapes the private key", () => {
    process.env.PROJECT_ID = "envproj";
    process.env.CLIENT_EMAIL = "env@svc.com";
    process.env.PRIVATE_KEY = "line1\\nline2";
    initFireclassAdmin();
    expect(adminApp.cert).toHaveBeenCalledWith({
      projectId: "envproj",
      clientEmail: "env@svc.com",
      privateKey: "line1\nline2",
    });
  });

  it("falls back to ADC (no cert) when nothing is configured", () => {
    delete process.env.PROJECT_ID;
    delete process.env.FIREBASE_PROJECT_ID;
    delete process.env.CLIENT_EMAIL;
    delete process.env.FIREBASE_CLIENT_EMAIL;
    delete process.env.PRIVATE_KEY;
    delete process.env.FIREBASE_PRIVATE_KEY;
    initFireclassAdmin();
    expect(adminApp.cert).not.toHaveBeenCalled();
    expect(adminApp.initializeApp).toHaveBeenCalledWith({ projectId: undefined });
  });
});
