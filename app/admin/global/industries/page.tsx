import React from "react";
import { getIndustriesList } from "@/lib/cms/store";
import GlobalCatalogManagerClient from "@/components/admin/GlobalCatalogManagerClient";

export const dynamic = "force-dynamic";

export default async function GlobalIndustriesPage() {
  const industries = await getIndustriesList().catch(() => []);
  return (
    <GlobalCatalogManagerClient
      kind="industry"
      initialItems={industries}
      accentColor="#ED3327"
    />
  );
}
