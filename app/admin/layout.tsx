import React from "react";
import { cookies } from "next/headers";
import { verifyAdminSession } from "@/lib/auth/adminAuth";
import { getAdminProfile } from "@/lib/cms/store";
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
  const [isAuthenticated, profile, cookieStore] = await Promise.all([
    verifyAdminSession(),
    getAdminProfile(),
    cookies(),
  ]);

  const cookieTheme = cookieStore.get("gravity_admin_theme")?.value;
  const resolvedTheme: "dark" | "light" =
    cookieTheme === "light" || cookieTheme === "dark"
      ? cookieTheme
      : profile.adminTheme || "dark";

  return (
    <AdminShellClient
      isAuthenticated={isAuthenticated}
      accentColor="#ED3327"
      initialAdminTheme={resolvedTheme}
      brandName="gravity studios"
      profile={profile}
    >
      {children}
    </AdminShellClient>
  );
}
