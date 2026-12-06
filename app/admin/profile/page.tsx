import React from "react";
import { getAdminProfile } from "@/lib/cms/store";
import ProfileClient from "@/components/admin/ProfileClient";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const profile = await getAdminProfile();

  return (
    <ProfileClient
      initialProfile={profile}
      accentColor="#ED3327"
    />
  );
}
