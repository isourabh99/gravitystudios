import React from "react";
import { getPagesConfig, getProjects } from "@/lib/cms/store";
import SinglePageEditorClient from "@/components/admin/SinglePageEditorClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function AdminSinglePageEditor({ params }: PageProps) {
  const { slug } = await params;
  const [pages, projects] = await Promise.all([getPagesConfig(), getProjects()]);

  return (
    <SinglePageEditorClient
      slug={slug}
      initialPages={pages}
      projects={projects}
      accentColor="#ED3327"
    />
  );
}

