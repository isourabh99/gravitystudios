import React from "react";
import { getProjectsSummary, getPagesConfig } from "@/lib/cms/store";
import ProjectManagerClient from "@/components/admin/ProjectManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const [projects, pages] = await Promise.all([getProjectsSummary(), getPagesConfig()]);
  const clientsSection = pages?.home?.sections?.find((s) => s.id === "clients");
  const initialTestimonials = Array.isArray(clientsSection?.clients) ? clientsSection.clients : [];

  return (
    <ProjectManagerClient
      initialProjects={projects as any[]}
      initialTestimonials={initialTestimonials}
      accentColor="#ED3327"
    />
  );
}

