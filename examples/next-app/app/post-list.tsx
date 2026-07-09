"use client";

// Client Component: imports ONLY the client-safe bridge — no firebase-admin,
// no server-only, no model factory reaches this bundle.
import { reviveDates, type Serialized } from "@dharayush7/fireclass-ssr/client";
import type { Post } from "@/lib/fireclass.server";
import { deletePost } from "./actions";

export function PostList({ initial }: { initial: Serialized<Post>[] }) {
  if (initial.length === 0) {
    return <p style={{ color: "#999" }}>No posts yet.</p>;
  }

  return (
    <ul style={{ listStyle: "none", padding: 0 }}>
      {initial.map((raw) => {
        const post = reviveDates(raw, ["createdAt"]); // ISO string -> Date
        return (
          <li key={post.id} style={{ padding: "10px 0", borderBottom: "1px solid #eee" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <strong>{post.title}</strong>
              <form action={deletePost.bind(null, String(post.id))}>
                <button type="submit">✕</button>
              </form>
            </div>
            <p style={{ margin: "4px 0" }}>{post.body}</p>
            {post.createdAt instanceof Date && (
              <small style={{ color: "#999" }}>{post.createdAt.toLocaleString()}</small>
            )}
          </li>
        );
      })}
    </ul>
  );
}
