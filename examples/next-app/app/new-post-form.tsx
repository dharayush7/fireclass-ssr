"use client";

import { useActionState } from "react";
import { createPost } from "./actions";

export function NewPostForm() {
  const [state, action, pending] = useActionState(createPost, null);

  return (
    <form action={action} style={{ display: "grid", gap: 8, marginBottom: 24 }}>
      <input name="title" placeholder="Title" style={{ padding: 8 }} />
      <textarea name="body" placeholder="Body" rows={3} style={{ padding: 8 }} />
      <button type="submit" disabled={pending} style={{ padding: 8 }}>
        {pending ? "Saving…" : "Add post"}
      </button>

      {state && !state.ok && (
        <div style={{ color: "crimson" }}>
          <p>{state.error}</p>
          {state.details && (
            <ul>
              {state.details.map((d) => (
                <li key={d.property}>
                  {d.property}: {Object.values(d.constraints).join(", ")}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}
