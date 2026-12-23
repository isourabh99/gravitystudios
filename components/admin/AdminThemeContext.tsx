"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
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

const THEME_STORAGE_KEY = "gravity_admin_theme";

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

  // Always keep client theme synchronized with the logged-in user's DB theme
  useEffect(() => {
    setAdminTheme(initialTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, initialTheme);
      document.cookie = `${THEME_STORAGE_KEY}=${initialTheme}; path=/; max-age=31536000; samesite=lax`;
    } catch {
      // Ignore storage access errors
    }
  }, [initialTheme]);

  const toggleTheme = async () => {
    const next: "dark" | "light" = adminTheme === "dark" ? "light" : "dark";
    setAdminTheme(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      document.cookie = `${THEME_STORAGE_KEY}=${next}; path=/; max-age=31536000; samesite=lax`;
    } catch {
      // Ignore storage errors
    }
    try {
      await updateAdminThemeAction(next);
    } catch {
      // Ignore network errors
    }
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
