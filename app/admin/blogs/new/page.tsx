import React from "react";
import { getBlogPosts } from "@/lib/cms/store";
import BlogEditorClient from "@/components/admin/BlogEditorClient";

export const dynamic = "force-dynamic";

export default async function NewBlogPage() {
  const blogs = await getBlogPosts().catch(() => []);
  return (
    <BlogEditorClient
      mode="create"
      nextNumber={String(blogs.length + 1).padStart(2, "0")}
      nextOrderIndex={blogs.length}
      accentColor="#ED3327"
    />
  );
}
