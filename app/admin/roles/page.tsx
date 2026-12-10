import React from "react";
import { getAdminRoles, getAdminUsers } from "@/lib/auth/rbac";
import { getSessionPayload } from "@/lib/auth/adminAuth";
import RolesUsersClient from "@/components/admin/RolesUsersClient";

export const dynamic = "force-dynamic";

export default async function AdminRolesPage() {
  const [roles, users, session] = await Promise.all([
    getAdminRoles(),
    getAdminUsers(),
    getSessionPayload(),
  ]);

  return (
    <RolesUsersClient
      initialRoles={roles}
      initialUsers={users}
      currentUsername={session?.username || "admin"}
    />
  );
}
