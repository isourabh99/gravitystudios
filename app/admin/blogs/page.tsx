import React from "react";
import { getBlogPosts } from "@/lib/cms/store";
import BlogManagerClient from "@/components/admin/BlogManagerClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Blogs & News CMS | Studio Admin",
  description: "Manage editorial articles, insights, and news dispatches with MongoDB.",
};

export default async function AdminBlogsPage() {
  const blogs = await getBlogPosts();

  return (
    <BlogManagerClient
      initialBlogs={blogs}
      accentColor="#ED3327"
    />
  );
}

