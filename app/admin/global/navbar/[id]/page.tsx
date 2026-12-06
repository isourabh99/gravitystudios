import React from "react";
import { notFound } from "next/navigation";
import { getNavbarThemeById } from "@/lib/cms/store";
import NavbarEditorClient from "@/components/admin/NavbarEditorClient";

export const dynamic = "force-dynamic";

export default async function AdminEditNavbarThemePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const navbarTheme = await getNavbarThemeById(id);

  if (!navbarTheme) {
    notFound();
  }

  return (
    <NavbarEditorClient
      initialTheme={navbarTheme}
      accentColor="#ED3327"
    />
  );
}
