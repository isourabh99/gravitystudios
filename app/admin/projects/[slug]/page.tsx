import React from "react";
import { redirect } from "next/navigation";
import { getProjectBySlug, getPagesConfig, getClients } from "@/lib/cms/store";
import ProjectEditorClient from "@/components/admin/ProjectEditorClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const [project, pages, clientsList] = await Promise.all([
    getProjectBySlug(slug),
    getPagesConfig(),
    getClients(),
  ]);

  if (!project) {
    redirect("/admin/projects");
  }

  const clientsSection = pages?.home?.sections?.find((s) => s.id === "clients");
  const clients: any[] = Array.isArray(clientsSection?.clients) ? clientsSection.clients : [];
  const linkedTestimonial = clients.find((c) => c.projectSlug === project.slug) || null;

  return (
    <ProjectEditorClient
      mode="edit"
      initialProject={project}
      initialTestimonial={linkedTestimonial}
      clientsList={clientsList}
      accentColor="#ED3327"
    />
  );
}
