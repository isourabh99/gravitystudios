import React from "react";
import { getSEOSettings, getGEOSettings } from "@/lib/cms/store";
import SeoGeoClient from "@/components/admin/SeoGeoClient";

export default async function AdminSeoPage() {
  const [seo, geo] = await Promise.all([
    getSEOSettings(),
    getGEOSettings(),
  ]);

  return (
    <SeoGeoClient
      initialSEO={seo}
      initialGEO={geo}
      accentColor="#ED3327"
    />
  );
}

