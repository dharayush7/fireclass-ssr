import { describe, expect, it } from "vitest";
import {
  MissingIdError,
  ValidationFailedError,
} from "@dharayush7/fireclass-js";
import { runAction } from "../src/actions";

describe("runAction", () => {
  it("returns { ok: true, data } on success", async () => {
    const result = await runAction(async () => ({ id: "1" }));
    expect(result).toEqual({ ok: true, data: { id: "1" } });
  });

  it("maps ValidationFailedError to { ok: false, error, details }", async () => {
    const result = await runAction(async () => {
      throw new ValidationFailedError("Post", [
        { property: "title", constraints: { isString: "must be a string" } } as never,
      ]);
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.details).toEqual([
        { property: "title", constraints: { isString: "must be a string" } },
      ]);
    }
  });

  it("maps other Fireclass errors to { ok: false, error }", async () => {
    const result = await runAction(async () => {
      throw new MissingIdError("delete");
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("delete");
      expect(result.details).toBeUndefined();
    }
  });

  it("re-throws non-Fireclass errors", async () => {
    await expect(
      runAction(async () => {
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
  });
});
