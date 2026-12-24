import React from "react";
import { redirect } from "next/navigation";
import { getBlogPostBySlug } from "@/lib/cms/store";
import BlogEditorClient from "@/components/admin/BlogEditorClient";

export const dynamic = "force-dynamic";

export default async function EditBlogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await getBlogPostBySlug(slug).catch(() => null);
  if (!blog) {
    redirect("/admin/blogs");
  }
  return <BlogEditorClient mode="edit" initialBlog={blog} accentColor="#ED3327" />;
}
