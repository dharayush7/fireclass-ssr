import { serializeList } from "@dharayush7/fireclass-ssr";
import { Post } from "@/lib/fireclass.server";
import { NewPostForm } from "./new-post-form";
import { PostList } from "./post-list";

// This page reads Firestore per request — never statically prerender it.
export const dynamic = "force-dynamic";

export default async function Home() {
  // Runs on the server via firebase-admin; the models never reach the client.
  const posts = await Post.findMany({ orderBy: { createdAt: "desc" }, limit: 50 });

  return (
    <main style={{ fontFamily: "system-ui", maxWidth: 640, margin: "40px auto" }}>
      <h1>Fireclass SSR — Posts</h1>
      <p style={{ color: "#666" }}>
        Server Components read via <code>firebase-admin</code>; models are
        serialized across the RSC boundary to the client list.
      </p>

      <NewPostForm />

      {/* serializeList turns model instances into RSC-safe DTOs (Dates -> ISO). */}
      <PostList initial={serializeList(posts)} />
    </main>
  );
}
