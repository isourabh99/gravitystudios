"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import { AdminThemeProvider, useAdminTheme } from "./AdminThemeContext";
import { StudioToastProvider } from "@/components/ui/StudioToast";
import GravityLogo from "@/components/logo/GravityLogo";
import Button from "@/components/ui/Button";
import CopyrightBar from "@/components/ui/CopyrightBar";
import ThemeToggleSwitch from "@/components/ui/StudioToggle";
import ScrambleText from "@/components/ui/ScrambleText";
import { ShieldAlert, ArrowLeft, Database, ShieldCheck, Sparkles } from "lucide-react";
import { AdminPermissionKey, AdminProfile } from "@/lib/cms/types";
import {
  getFirstAllowedRoute,
  getRequiredPermissionForPath,
} from "@/lib/auth/rbac-constants";

interface AdminShellClientProps {
  children: React.ReactNode;
  isAuthenticated: boolean;
  accentColor?: string;
  initialAdminTheme?: "dark" | "light";
  brandName?: string;
  profile?: AdminProfile;
  permissions?: AdminPermissionKey[];
  currentUser?: { username: string; fullName: string; roleName: string; avatarUrl?: string };
}

function AdminShellInner({
  children,
  isAuthenticated,
  profile,
  permissions,
  currentUser,
}: {
  children: React.ReactNode;
  isAuthenticated: boolean;
  profile?: AdminProfile;
  permissions?: AdminPermissionKey[];
  currentUser?: { username: string; fullName: string; roleName: string; avatarUrl?: string };
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auto-close mobile sidebar drawer whenever route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);
  const { adminTheme, isLight, toggleTheme, isSidebarCollapsed, toggleSidebar, accentColor } =
    useAdminTheme();

  const isLoginPage = pathname === "/admin/login";

  if (isLoginPage) {
    return <main className="min-h-screen w-full">{children}</main>;
  }

  if (!isAuthenticated) {
    return (
      <div
        className={`min-h-screen w-full flex flex-col relative overflow-x-clip select-none font-sans transition-colors duration-300 ease-in-out ${
          isLight ? "bg-[#F4F4F0] text-neutral-900" : "bg-[#000000] text-[#F4F4F0]"
        }`}
      >
        {/* Top Header matching Website & Login exact padding & logo position */}
        <header className="w-full px-6 sm:px-12 py-6 relative z-10">
          <div className="max-w-8xl mx-auto w-full flex items-center justify-between">
            <GravityLogo showLink={true} isDark={isLight} textSize="text-xl sm:text-2xl" />
            <div className="flex items-center gap-4">
              <ThemeToggleSwitch isDark={!isLight} onToggle={toggleTheme} size="sm" />
              <Link
                href="/"
                className={`inline-flex items-center gap-1.5 text-xs font-mono transition-colors ${
                  isLight ? "text-neutral-600 hover:text-black" : "text-neutral-400 hover:text-white"
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>SITE</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Center 12-Col Grid matching Login Page Layout */}
        <main className="flex-1 flex items-center w-full px-6 sm:px-12 py-6 relative z-10">
          <div className="max-w-8xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* LEFT 7 COLS: Editorial Studio Manifesto */}
            <div className="lg:col-span-7 space-y-6 order-last lg:order-first">
              <h1
                className={`font-mg12-regular text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-normal tracking-tight leading-[1.25] max-w-2xl ${
                  isLight ? "text-neutral-950" : "text-white"
                }`}
              >
                <ScrambleText
                  text="The Benchmark of Digital Innovation"
                  autoPlay={true}
                  interactive={false}
                  speed={1.5}
                />
              </h1>

              <p
                className={`text-xs sm:text-sm font-mono leading-relaxed max-w-xl ${
                  isLight ? "text-neutral-600" : "text-neutral-400"
                }`}
              >
                Centralized Command Portal for real-time WebGL telemetry, dynamic case study deployment, Generative Engine Optimization (GEO), and direct MongoDB synchronization.
              </p>

              {/* Engine Status Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 font-mono text-xs max-w-xl">
                <div
                  className={`p-3.5 border space-y-1 ${
                    isLight ? "bg-white border-neutral-300" : "bg-[#070709] border-neutral-900"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-emerald-500 text-[11px]">
                    <Database className="w-3.5 h-3.5" />
                    <span>DATABASE</span>
                  </div>
                  <div className={`font-bold ${isLight ? "text-neutral-900" : "text-white"}`}>
                    MongoDB Atlas
                  </div>
                </div>

                <div
                  className={`p-3.5 border space-y-1 ${
                    isLight ? "bg-white border-neutral-300" : "bg-[#070709] border-neutral-900"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-blue-500 text-[11px]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>SECURITY</span>
                  </div>
                  <div className={`font-bold ${isLight ? "text-neutral-900" : "text-white"}`}>
                    HMAC-SHA256
                  </div>
                </div>

                <div
                  className={`p-3.5 border space-y-1 ${
                    isLight ? "bg-white border-neutral-300" : "bg-[#070709] border-neutral-900"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-amber-500 text-[11px]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI GEO</span>
                  </div>
                  <div className={`font-bold ${isLight ? "text-neutral-900" : "text-white"}`}>
                    llms.txt Active
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT 5 COLS: Authentication Prompt Card */}
            <div className="lg:col-span-5 order-first lg:order-last">
              <div
                className={`p-6 sm:p-8 lg:p-10 border space-y-6 shadow-2xl ${
                  isLight ? "bg-white border-neutral-300" : "bg-[#060608] border-neutral-800"
                }`}
              >
                <div
                  className={`flex items-center gap-3 pb-4 border-b ${
                    isLight ? "border-neutral-200" : "border-neutral-900"
                  }`}
                >
                  <div className="w-10 h-10 flex items-center justify-center bg-[#ED3327]/10 border border-[#ED3327]/30 text-[#ED3327] shrink-0">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] tracking-widest text-[#ED3327] uppercase block">
                      RESTRICTED ACCESS
                    </span>
                    <h2
                      className={`font-mg12-regular text-xl sm:text-2xl font-normal tracking-tight ${
                        isLight ? "text-neutral-950" : "text-white"
                      }`}
                    >
                      Authentication Required
                    </h2>
                  </div>
                </div>

                <p
                  className={`text-xs font-mono leading-relaxed ${
                    isLight ? "text-neutral-600" : "text-neutral-400"
                  }`}
                >
                  Access to Gravity Studios Admin & CMS requires your assigned username and passcode.
                </p>

                <Button
                  href="/admin/login"
                  variant={isLight ? "brand" : "white-green"}
                  shape="square"
                  className="w-full !py-4 text-xs font-mono font-bold"
                >
                  LOGIN WITH CREDENTIALS →
                </Button>
              </div>
            </div>
          </div>
        </main>

        {/* Bottom Copyright Bar matching Website Hero */}
        <footer className="w-full px-6 sm:px-12 pb-6 pt-2 relative z-10">
          <div className="max-w-8xl mx-auto w-full">
            <CopyrightBar variant={isLight ? "menu" : "hero"} />
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div
      className={`flex min-h-screen transition-colors duration-200 relative ${
        isLight ? "bg-[#F7F7F5] text-neutral-900" : "bg-[#000000] text-[#F4F4F0]"
      }`}
    >
      {/* Subtle Studio Ambient Gradient in Dark Mode */}
      {!isLight && (
        <div
          className="fixed inset-0 pointer-events-none opacity-25 z-0"
          style={{
            backgroundImage: `radial-gradient(circle 800px at 15% 15%, ${accentColor}18, transparent 70%), radial-gradient(circle 600px at 85% 85%, #3B82F610, transparent 70%)`,
          }}
        />
      )}

      {/* Desktop Sidebar (Collapsible) */}
      <div className="hidden md:block shrink-0 relative z-40">
        <AdminSidebar
          accentColor={accentColor}
          adminTheme={adminTheme}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={toggleSidebar}
          profile={profile}
          permissions={permissions}
          currentUser={currentUser}
        />
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 h-full">
            <AdminSidebar
              accentColor={accentColor}
              adminTheme={adminTheme}
              isCollapsed={false}
              onCloseMobile={() => setMobileMenuOpen(false)}
              profile={profile}
              permissions={permissions}
              currentUser={currentUser}
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <AdminHeader
          accentColor={accentColor}
          adminTheme={adminTheme}
          onToggleTheme={toggleTheme}
          onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
          isMobileMenuOpen={mobileMenuOpen}
          currentUser={currentUser}
        />
        <main className="flex-1 p-3 sm:p-4 overflow-y-auto">
          {(() => {
            const reqPerm = getRequiredPermissionForPath(pathname);
            const hasAccess = !reqPerm || !permissions || permissions.includes(reqPerm);
            if (!hasAccess && permissions) {
              const fallbackHref = getFirstAllowedRoute(permissions);
              return (
                <div className="max-w-xl mx-auto my-12 border p-8 space-y-5 border-[#ED3327]/50 bg-[#0B0C0E] text-white">
                  <div className="flex items-center gap-3 text-[#ED3327]">
                    <ShieldAlert className="w-6 h-6" />
                    <span className="font-mono text-xs uppercase tracking-widest font-bold">
                      ACCESS RESTRICTED BY ROLE
                    </span>
                  </div>
                  <h2 className="text-xl font-bold">
                    You do not have permission to view this section.
                  </h2>
                  <p className="text-xs font-mono text-neutral-400 leading-relaxed">
                    Signed in as <span className="text-white">@{currentUser?.username}</span> (Role:{" "}
                    <span className="text-[#ED3327]">{currentUser?.roleName}</span>). Contact your
                    Super Admin if you need access to this route.
                  </p>
                  <Link href={fallbackHref} className="inline-block">
                    <Button variant="brand" shape="square" className="text-xs font-mono uppercase">
                      GO TO AUTHORIZED WORKSPACE →
                    </Button>
                  </Link>
                </div>
              );
            }
            return <div className="w-full">{children}</div>;
          })()}
        </main>
      </div>
    </div>
  );
}

export default function AdminShellClient({
  children,
  isAuthenticated,
  accentColor = "#ED3327",
  initialAdminTheme = "dark",
  profile,
  permissions,
  currentUser,
}: AdminShellClientProps) {
  return (
    <AdminThemeProvider initialTheme={initialAdminTheme} accentColor={accentColor}>
      <AdminToastWrapper>
        <AdminShellInner
          isAuthenticated={isAuthenticated}
          profile={profile}
          permissions={permissions}
          currentUser={currentUser}
        >
          {children}
        </AdminShellInner>
      </AdminToastWrapper>
    </AdminThemeProvider>
  );
}

function AdminToastWrapper({ children }: { children: React.ReactNode }) {
  const { isLight } = useAdminTheme();
  return <StudioToastProvider isDark={!isLight}>{children}</StudioToastProvider>;
}
