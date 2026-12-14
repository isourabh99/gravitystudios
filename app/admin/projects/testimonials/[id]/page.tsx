import React from "react";
import { redirect } from "next/navigation";
import { getPagesConfig, getProjects } from "@/lib/cms/store";
import TestimonialEditorClient from "@/components/admin/TestimonialEditorClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditTestimonialPage({ params }: PageProps) {
  const { id } = await params;
  const [pages, projects] = await Promise.all([getPagesConfig(), getProjects()]);
  const clientsSection = pages?.home?.sections?.find((s) => s.id === "clients");
  const existingClients: any[] = Array.isArray(clientsSection?.clients) ? clientsSection.clients : [];
  const target = existingClients.find((c) => c.id === id);

  if (!target) {
    redirect("/admin/projects/testimonials");
  }

  return (
    <TestimonialEditorClient
      mode="edit"
      initialTestimonial={target}
      projects={projects}
      existingClients={existingClients}
      accentColor="#ED3327"
    />
  );
}
