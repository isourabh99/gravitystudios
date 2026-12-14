import React from "react";
import { getClients, getProjects, getPagesConfig } from "@/lib/cms/store";
import ClientsManagerClient from "@/components/admin/ClientsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminGlobalClientsPage() {
  const [clients, projects, pages] = await Promise.all([
    getClients(),
    getProjects(),
    getPagesConfig(),
  ]);
  const clientsSection = pages?.home?.sections?.find((s) => s.id === "clients");
  const reviews = Array.isArray(clientsSection?.clients) ? clientsSection.clients : [];

  return (
    <ClientsManagerClient
      initialClients={clients}
      projects={projects}
      reviews={reviews}
    />
  );
}
