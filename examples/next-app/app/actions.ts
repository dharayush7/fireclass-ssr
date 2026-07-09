"use server";

import { runAction, serialize, type ActionResult } from "@dharayush7/fireclass-ssr";
import type { Serialized } from "@dharayush7/fireclass-ssr/client";
import { revalidatePath } from "next/cache";
import { Post } from "@/lib/fireclass.server";

/** Create a post. Validation errors come back as a typed result (no throw). */
export async function createPost(
  _prev: ActionResult<Serialized<Post>> | null,
  formData: FormData,
): Promise<ActionResult<Serialized<Post>>> {
  const result = await runAction(async () => {
    const post = new Post({
      title: String(formData.get("title") ?? ""),
      body: String(formData.get("body") ?? ""),
      createdAt: new Date(),
    });
    await post.save();
    return serialize(post);
  });

  if (result.ok) revalidatePath("/");
  return result;
}

/** Delete a post by id (bound in the list's form). */
export async function deletePost(id: string): Promise<void> {
  await Post.deleteById(id);
  revalidatePath("/");
}
