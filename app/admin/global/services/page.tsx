import React from "react";
import { getServicesList } from "@/lib/cms/store";
import GlobalCatalogManagerClient from "@/components/admin/GlobalCatalogManagerClient";

export const dynamic = "force-dynamic";

export default async function GlobalServicesPage() {
  const services = await getServicesList().catch(() => []);
  return (
    <GlobalCatalogManagerClient
      kind="service"
      initialItems={services}
      accentColor="#ED3327"
    />
  );
}
