import React from "react";
import { redirect } from "next/navigation";
import { getServicesList } from "@/lib/cms/store";
import GlobalCatalogManagerClient from "@/components/admin/GlobalCatalogManagerClient";

export const dynamic = "force-dynamic";

export default async function EditGlobalServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const services = await getServicesList().catch(() => []);
  const matched = services.find((s) => s.id === id);
  if (!matched) {
    redirect("/admin/global/services");
  }
  return (
    <GlobalCatalogManagerClient
      kind="service"
      mode="edit"
      initialItems={services}
      initialEditItem={matched}
      accentColor="#ED3327"
    />
  );
}
