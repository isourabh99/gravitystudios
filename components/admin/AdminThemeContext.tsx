"use client";

import React, { createContext, useContext, useState } from "react";
import { updateAdminThemeAction } from "@/app/admin/actions";

interface AdminThemeContextType {
  adminTheme: "dark" | "light";
  isLight: boolean;
  toggleTheme: () => void;
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  accentColor: string;
}

const AdminThemeContext = createContext<AdminThemeContextType>({
  adminTheme: "dark",
  isLight: false,
  toggleTheme: () => {},
  isSidebarCollapsed: false,
  toggleSidebar: () => {},
  accentColor: "#ED3327",
});

export function useAdminTheme() {
  return useContext(AdminThemeContext);
}

export function AdminThemeProvider({
  children,
  initialTheme = "dark",
  accentColor = "#ED3327",
}: {
  children: React.ReactNode;
  initialTheme?: "dark" | "light";
  accentColor?: string;
}) {
  const [adminTheme, setAdminTheme] = useState<"dark" | "light">(initialTheme);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  const toggleTheme = () => {
    const next = adminTheme === "dark" ? "light" : "dark";
    setAdminTheme(next);
    if (typeof document !== "undefined") {
      document.cookie = `gravity_admin_theme=${next}; path=/admin; max-age=31536000; samesite=lax`;
    }
    // Persist directly to cookie + MongoDB `profiles` collection
    updateAdminThemeAction(next).catch(() => {});
  };

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  return (
    <AdminThemeContext.Provider
      value={{
        adminTheme,
        isLight: adminTheme === "light",
        toggleTheme,
        isSidebarCollapsed,
        toggleSidebar,
        accentColor,
      }}
    >
      {children}
    </AdminThemeContext.Provider>
  );
}
