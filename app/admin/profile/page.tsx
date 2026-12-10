import React from "react";
import { getAdminProfile, getCurrentAdminPasscode } from "@/lib/cms/store";
import { getSessionPayload } from "@/lib/auth/adminAuth";
import { getAdminRoles, getAdminUserProfileData } from "@/lib/auth/rbac";
import ProfileClient from "@/components/admin/ProfileClient";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const [session, fallbackProfile, fallbackPasscode, roles] = await Promise.all([
    getSessionPayload(),
    getAdminProfile(),
    getCurrentAdminPasscode(),
    getAdminRoles(),
  ]);

  const lookupKey = session?.userId || session?.username || "admin";
  const userData = await getAdminUserProfileData(lookupKey);

  const resolvedProfile = userData
    ? {
        username: userData.user.username,
        fullName: userData.user.fullName,
        email: userData.user.email,
        role: userData.role.name,
        bio: userData.user.bio || "",
        avatarUrl: userData.user.avatarUrl || "",
        adminTheme: userData.user.adminTheme || fallbackProfile.adminTheme || "dark",
        updatedAt: userData.user.updatedAt || userData.user.createdAt,
      }
    : fallbackProfile;

  const isPrimaryAdmin = !userData || userData.user.id === "user-super-admin";
  const resolvedPasscode = userData ? userData.passcodePlain : fallbackPasscode;

  return (
    <ProfileClient
      initialProfile={resolvedProfile}
      currentPasscode={resolvedPasscode}
      roles={roles.map((r) => r.name)}
      isPrimaryAdmin={isPrimaryAdmin}
      accentColor="#ED3327"
    />
  );
}
