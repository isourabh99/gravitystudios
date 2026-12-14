import React from "react";
import { getProjects, getPagesConfig } from "@/lib/cms/store";
import ProjectManagerClient from "@/components/admin/ProjectManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const [projects, pages] = await Promise.all([getProjects(), getPagesConfig()]);
  const clientsSection = pages?.home?.sections?.find((s) => s.id === "clients");
  const initialTestimonials = Array.isArray(clientsSection?.clients) ? clientsSection.clients : [];

  return (
    <ProjectManagerClient
      initialProjects={projects}
      initialTestimonials={initialTestimonials}
      accentColor="#ED3327"
    />
  );
}

