import React from "react";
import { redirect } from "next/navigation";
import { getClientById, getProjects, getPagesConfig } from "@/lib/cms/store";
import ClientDetailClient from "@/components/admin/ClientDetailClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function GlobalClientDetailPage({ params }: PageProps) {
  const { id } = await params;
  const [client, allProjects, pages] = await Promise.all([
    getClientById(id),
    getProjects(),
    getPagesConfig(),
  ]);

  if (!client) {
    redirect("/admin/global/clients");
  }

  const clientProjects = allProjects.filter(
    (p) =>
      p.clientId === client.id ||
      (client.company && p.client.toLowerCase() === client.company.toLowerCase()) ||
      p.client.toLowerCase() === client.name.toLowerCase()
  );

  const clientsSection = pages?.home?.sections?.find((s) => s.id === "clients");
  const allReviews: any[] = Array.isArray(clientsSection?.clients) ? clientsSection.clients : [];
  const clientReviews = allReviews.filter(
    (r) => r.clientId === client.id || r.name.toLowerCase() === client.name.toLowerCase()
  );

  return (
    <ClientDetailClient
      initialClient={client}
      initialProjects={clientProjects}
      initialReviews={clientReviews}
    />
  );
}
