import React from "react";
import { getFooterSettings } from "@/lib/cms/store";
import FooterEditorClient from "@/components/admin/FooterEditorClient";

export const dynamic = "force-dynamic";

export default async function AdminGlobalFooterPage() {
  const footer = await getFooterSettings();

  return (
    <FooterEditorClient
      initialFooter={footer}
      accentColor="#ED3327"
    />
  );
}
