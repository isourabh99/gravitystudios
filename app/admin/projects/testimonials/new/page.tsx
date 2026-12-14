import React from "react";
import { getPagesConfig, getProjects } from "@/lib/cms/store";
import TestimonialEditorClient from "@/components/admin/TestimonialEditorClient";

export const dynamic = "force-dynamic";

export default async function NewTestimonialPage() {
  const [pages, projects] = await Promise.all([getPagesConfig(), getProjects()]);
  const clientsSection = pages?.home?.sections?.find((s) => s.id === "clients");
  const existingClients = Array.isArray(clientsSection?.clients) ? clientsSection.clients : [];

  return (
    <TestimonialEditorClient
      mode="create"
      projects={projects}
      existingClients={existingClients}
      accentColor="#ED3327"
    />
  );
}
