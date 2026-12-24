import React from "react";
import { getIndustriesList } from "@/lib/cms/store";
import GlobalCatalogManagerClient from "@/components/admin/GlobalCatalogManagerClient";

export const dynamic = "force-dynamic";

export default async function NewGlobalIndustryPage() {
  const industries = await getIndustriesList().catch(() => []);
  return (
    <GlobalCatalogManagerClient
      kind="industry"
      mode="create"
      initialItems={industries}
      accentColor="#ED3327"
    />
  );
}
