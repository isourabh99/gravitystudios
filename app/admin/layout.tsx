import React from "react";
import { cookies } from "next/headers";
import { getSessionPayload, verifyAdminSession } from "@/lib/auth/adminAuth";
import { getAdminProfile } from "@/lib/cms/store";
import { getAdminUserWithRole, ALL_PERMISSIONS } from "@/lib/auth/rbac";
import { AdminPermissionKey } from "@/lib/cms/types";
import AdminShellClient from "@/components/admin/AdminShellClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Studio Control & CMS | Gravity Studios",
  description: "Next.js App Router Custom CMS, Analytics & Brand Management Portal",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [hasValidCookie, session, profile, cookieStore] = await Promise.all([
    verifyAdminSession(),
    getSessionPayload(),
    getAdminProfile(),
    cookies(),
  ]);

  let isAuthenticated = hasValidCookie;
  let permissions: AdminPermissionKey[] = ALL_PERMISSIONS.map((p) => p.key);
  let userTheme: "dark" | "light" | undefined;
  let currentUser: {
    username: string;
    fullName: string;
    roleName: string;
    avatarUrl?: string;
  } = {
    username: profile.username || "admin",
    fullName: profile.fullName || "Studio Lead",
    roleName: profile.role || "Super Admin",
    avatarUrl: profile.avatarUrl || "",
  };

  if (hasValidCookie && session) {
    const lookupKey = session.userId || session.username || "admin";
    const resolved = await getAdminUserWithRole(lookupKey);
    if (resolved) {
      if (resolved.user.isBlocked) {
        isAuthenticated = false;
      } else {
        permissions = resolved.role.permissions;
        userTheme = resolved.user.adminTheme;
        currentUser = {
          username: resolved.user.username,
          fullName: resolved.user.fullName,
          roleName: resolved.role.name,
          avatarUrl: resolved.user.avatarUrl || "",
        };
      }
    }
  }

  const cookieTheme = cookieStore.get("gravity_admin_theme")?.value;
  const resolvedTheme: "dark" | "light" = userTheme
    ? userTheme
    : cookieTheme === "light" || cookieTheme === "dark"
    ? cookieTheme
    : profile.adminTheme || "dark";

  return (
    <AdminShellClient
      isAuthenticated={isAuthenticated}
      accentColor="#ED3327"
      initialAdminTheme={resolvedTheme}
      brandName="gravity studios"
      profile={profile}
      permissions={permissions}
      currentUser={currentUser}
    >
      {children}
    </AdminShellClient>
  );
}
