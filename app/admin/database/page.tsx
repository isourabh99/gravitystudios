import React from "react";
import { getDatabaseConfig, getCMSStore } from "@/lib/cms/store";
import DatabaseConfigClient from "@/components/admin/DatabaseConfigClient";

export default async function AdminDatabasePage() {
  const [dbConfig, fullStore] = await Promise.all([
    getDatabaseConfig(),
    getCMSStore(),
  ]);

  return (
    <DatabaseConfigClient
      initialConfig={dbConfig}
      fullStoreData={fullStore}
      accentColor="#ED3327"
    />
  );
}

