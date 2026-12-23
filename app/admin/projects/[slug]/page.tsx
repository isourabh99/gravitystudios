import React from "react";
import { redirect } from "next/navigation";
import { getProjectBySlug, getPagesConfig, getClients, getProjects } from "@/lib/cms/store";
import ProjectEditorClient from "@/components/admin/ProjectEditorClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditProjectPage({ params }: PageProps) {
  const { slug } = await params;
  let project: Awaited<ReturnType<typeof getProjectBySlug>> = undefined;
  let pages: Awaited<ReturnType<typeof getPagesConfig>> = {};
  let clientsList: Awaited<ReturnType<typeof getClients>> = [];
  let allProjects: Awaited<ReturnType<typeof getProjects>> = [];

  try {
    [project, pages, clientsList, allProjects] = await Promise.all([
      getProjectBySlug(slug).catch(() => undefined),
      getPagesConfig().catch(() => ({})),
      getClients().catch(() => []),
      getProjects().catch(() => []),
    ]);
  } catch {
    // Safe fallback
  }

  if (!project) {
    redirect("/admin/projects");
  }

  const clientsSection = pages?.home?.sections?.find((s) => s.id === "clients");
  const clients: any[] = Array.isArray(clientsSection?.clients) ? clientsSection.clients : [];
  const rawTestimonial = clients.find((c) => c.projectSlug === project.slug) || null;
  const matchedClient =
    clientsList.find((c) => c.id === (project.clientId || rawTestimonial?.clientId)) ||
    clientsList.find((c) => c.name.trim().toLowerCase() === (project.client || "").trim().toLowerCase());
  const linkedTestimonial = rawTestimonial
    ? {
        ...rawTestimonial,
        name: matchedClient?.name || rawTestimonial.name,
        role: matchedClient?.role || rawTestimonial.role,
        linkedIn: matchedClient?.linkedIn ?? rawTestimonial.linkedIn,
        image: matchedClient?.avatarUrl || rawTestimonial.image,
      }
    : null;
  const existingCategories = Array.from(
    new Set(allProjects.map((p) => p.category).filter(Boolean))
  );
  const existingIndustries = Array.from(
    new Set(allProjects.map((p) => p.industry).filter(Boolean) as string[])
  );

  return (
    <ProjectEditorClient
      mode="edit"
      initialProject={project}
      initialTestimonial={linkedTestimonial}
      clientsList={clientsList}
      existingCategories={existingCategories}
      existingIndustries={existingIndustries}
      accentColor="#ED3327"
    />
  );
}
