import React from "react";
import { getProjects, getClients } from "@/lib/cms/store";
import ProjectEditorClient from "@/components/admin/ProjectEditorClient";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams?: Promise<{ clientId?: string }>;
}

export default async function NewProjectPage({ searchParams }: PageProps) {
  const [projects, clientsList, resolvedSearch] = await Promise.all([
    getProjects(),
    getClients(),
    searchParams ? searchParams : Promise.resolve({} as { clientId?: string }),
  ]);
  const nextNumber = String(projects.length + 1).padStart(2, "0");

  return (
    <ProjectEditorClient
      mode="create"
      clientsList={clientsList}
      defaultClientId={resolvedSearch?.clientId || ""}
      nextNumber={nextNumber}
      nextOrderIndex={projects.length}
      accentColor="#ED3327"
    />
  );
}
