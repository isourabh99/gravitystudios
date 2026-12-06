import React from "react";
import { getNavbarThemes } from "@/lib/cms/store";
import NavbarThemesListClient from "@/components/admin/NavbarThemesListClient";

export const dynamic = "force-dynamic";

export default async function AdminGlobalNavbarListPage() {
  const themes = await getNavbarThemes();

  return (
    <NavbarThemesListClient
      initialThemes={themes}
      accentColor="#ED3327"
    />
  );
}
