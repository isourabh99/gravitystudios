import React from "react";
import { getCommunicationSettings } from "@/lib/cms/store";
import CommunicationsSetupClient from "@/components/admin/CommunicationsSetupClient";

export const dynamic = "force-dynamic";

export default async function AdminGlobalCommunicationsPage() {
  const settings = await getCommunicationSettings();

  return (
    <CommunicationsSetupClient
      initialSettings={settings}
      accentColor="#ED3327"
    />
  );
}
