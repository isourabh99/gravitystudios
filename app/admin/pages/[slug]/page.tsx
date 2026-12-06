import React from "react";
import { getPagesConfig } from "@/lib/cms/store";
import SinglePageEditorClient from "@/components/admin/SinglePageEditorClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function AdminSinglePageEditor({ params }: PageProps) {
  const { slug } = await params;
  const pages = await getPagesConfig();

  return (
    <SinglePageEditorClient
      slug={slug}
      initialPages={pages}
      accentColor="#ED3327"
    />
  );
}

