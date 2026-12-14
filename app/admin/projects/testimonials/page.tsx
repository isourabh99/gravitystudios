import React from "react";
import { getPagesConfig, getProjects } from "@/lib/cms/store";
import TestimonialsManagerClient from "@/components/admin/TestimonialsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const [pages, projects] = await Promise.all([getPagesConfig(), getProjects()]);
  const clientsSection = pages?.home?.sections?.find((s) => s.id === "clients");
  const initialTestimonials = Array.isArray(clientsSection?.clients) ? clientsSection.clients : [];

  return (
    <TestimonialsManagerClient
      initialTestimonials={initialTestimonials}
      projects={projects}
    />
  );
}
