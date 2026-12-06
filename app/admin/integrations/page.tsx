import React from "react";
import { getTrackingSettings } from "@/lib/cms/store";
import IntegrationsClient from "@/components/admin/IntegrationsClient";

export default async function AdminIntegrationsPage() {
  const tracking = await getTrackingSettings();

  return (
    <IntegrationsClient
      initialTracking={tracking}
      accentColor="#ED3327"
    />
  );
}

