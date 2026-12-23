import React from "react";
import { getProjects, getClients } from "@/lib/cms/store";
import ProjectEditorClient from "@/components/admin/ProjectEditorClient";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams?: Promise<{ clientId?: string }>;
}

export default async function NewProjectPage({ searchParams }: PageProps) {
  let projects: Awaited<ReturnType<typeof getProjects>> = [];
  let clientsList: Awaited<ReturnType<typeof getClients>> = [];
  let resolvedSearch: { clientId?: string } = {};

  try {
    [projects, clientsList, resolvedSearch] = await Promise.all([
      getProjects().catch(() => []),
      getClients().catch(() => []),
      searchParams ? searchParams.catch(() => ({})) : Promise.resolve({}),
    ]);
  } catch {
    // Safe fallback
  }

  const nextNumber = String(projects.length + 1).padStart(2, "0");
  const existingCategories = Array.from(
    new Set(projects.map((p) => p.category).filter(Boolean))
  );
  const existingIndustries = Array.from(
    new Set(projects.map((p) => p.industry).filter(Boolean) as string[])
  );

  return (
    <ProjectEditorClient
      mode="create"
      clientsList={clientsList}
      existingCategories={existingCategories}
      existingIndustries={existingIndustries}
      defaultClientId={resolvedSearch?.clientId || ""}
      nextNumber={nextNumber}
      nextOrderIndex={projects.length}
      accentColor="#ED3327"
    />
  );
}
