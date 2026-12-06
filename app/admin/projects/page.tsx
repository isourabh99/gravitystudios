import React from "react";
import { getProjects } from "@/lib/cms/store";
import ProjectManagerClient from "@/components/admin/ProjectManagerClient";

export default async function AdminProjectsPage() {
  const projects = await getProjects();

  return (
    <ProjectManagerClient
      initialProjects={projects}
      accentColor="#ED3327"
    />
  );
}

