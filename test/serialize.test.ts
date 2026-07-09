import { describe, expect, it } from "vitest";
import { reviveDates, serialize, serializeList } from "../src/serialize";

class Post {
  id?: string;
  title!: string;
  createdAt?: Date;
  tags?: string[];
  meta?: { updatedAt: Date };
  constructor(data?: Partial<Post>) {
    Object.assign(this, data);
  }
  // A prototype method — must NOT appear in the serialized output.
  slug(): string {
    return this.title.toLowerCase();
  }
}

describe("serialize", () => {
  it("converts Dates to ISO strings and keeps id + fields", () => {
    const d = new Date("2026-07-09T00:00:00.000Z");
    const out = serialize(new Post({ id: "1", title: "Hi", createdAt: d }));
    expect(out).toEqual({
      id: "1",
      title: "Hi",
      createdAt: "2026-07-09T00:00:00.000Z",
    });
  });

  it("does not include prototype methods", () => {
    const out = serialize(new Post({ id: "1", title: "Hi" }));
    expect("slug" in out).toBe(false);
  });

  it("recurses through arrays and nested objects", () => {
    const d = new Date("2026-01-02T03:04:05.000Z");
    const out = serialize(
      new Post({ id: "1", title: "Hi", tags: ["a", "b"], meta: { updatedAt: d } }),
    );
    expect(out.tags).toEqual(["a", "b"]);
    expect(out.meta).toEqual({ updatedAt: "2026-01-02T03:04:05.000Z" });
  });

  it("is JSON-safe (round-trips through JSON without loss)", () => {
    const out = serialize(new Post({ id: "1", title: "Hi", createdAt: new Date() }));
    expect(JSON.parse(JSON.stringify(out))).toEqual(out);
  });

  it("serializeList maps a collection", () => {
    const list = serializeList([
      new Post({ id: "1", title: "A" }),
      new Post({ id: "2", title: "B" }),
    ]);
    expect(list.map((p) => p.id)).toEqual(["1", "2"]);
  });
});

describe("reviveDates", () => {
  it("turns selected ISO strings back into Dates", () => {
    const serialized = serialize(
      new Post({ id: "1", title: "Hi", createdAt: new Date("2026-07-09T00:00:00Z") }),
    );
    const revived = reviveDates(serialized, ["createdAt"]);
    expect(revived.createdAt).toBeInstanceOf(Date);
    expect((revived.createdAt as unknown as Date).toISOString()).toBe(
      "2026-07-09T00:00:00.000Z",
    );
  });

  it("leaves non-string / missing fields untouched", () => {
    const revived = reviveDates({ id: "1", title: "Hi" }, ["createdAt" as never]);
    expect(revived).toEqual({ id: "1", title: "Hi" });
  });
});
