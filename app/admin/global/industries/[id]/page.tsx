import React from "react";
import { redirect } from "next/navigation";
import { getIndustriesList } from "@/lib/cms/store";
import GlobalCatalogManagerClient from "@/components/admin/GlobalCatalogManagerClient";

export const dynamic = "force-dynamic";

export default async function EditGlobalIndustryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const industries = await getIndustriesList().catch(() => []);
  const matched = industries.find((i) => i.id === id);
  if (!matched) {
    redirect("/admin/global/industries");
  }
  return (
    <GlobalCatalogManagerClient
      kind="industry"
      mode="edit"
      initialItems={industries}
      initialEditItem={matched}
      accentColor="#ED3327"
    />
  );
}
