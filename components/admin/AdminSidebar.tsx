"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Palette,
  FolderGit2,
  Newspaper,
  FileText,
  Sparkles,
  Radio,
  Database,
  LogOut,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Globe,
  User,
  Sun,
  Moon,
  Inbox,
  ShieldCheck,
  Mail,
  Users,
  Layers,
  Briefcase,
  Building2,
} from "lucide-react";
import GravityLogo from "@/components/logo/GravityLogo";
import ScrambleText from "@/components/ui/ScrambleText";
import StudioActionButton from "@/components/ui/StudioActionButton";
import { logoutAction } from "@/app/admin/actions";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { AdminPermissionKey, AdminProfile } from "@/lib/cms/types";

interface AdminSidebarProps {
  accentColor?: string;
  adminTheme?: "dark" | "light";
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onCloseMobile?: () => void;
  profile?: AdminProfile;
  permissions?: AdminPermissionKey[];
  currentUser?: { username: string; fullName: string; roleName: string; avatarUrl?: string };
}

export default function AdminSidebar({
  accentColor = "#ED3327",
  adminTheme = "dark",
  isCollapsed = false,
  onToggleCollapse,
  onCloseMobile,
  profile,
  permissions,
  currentUser,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { toggleTheme } = useAdminTheme();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const [globalDropdownOpen, setGlobalDropdownOpen] = useState(
    pathname.startsWith("/admin/global/communications") ||
    pathname.startsWith("/admin/seo") ||
    pathname.startsWith("/admin/integrations") ||
    pathname.startsWith("/admin/database")
  );
  const [globalContentOpen, setGlobalContentOpen] = useState(
    pathname.startsWith("/admin/global/clients") ||
    pathname.startsWith("/admin/global/services") ||
    pathname.startsWith("/admin/global/industries") ||
    pathname.startsWith("/admin/projects") ||
    pathname.startsWith("/admin/blogs")
  );
  const [pagesDropdownOpen, setPagesDropdownOpen] = useState(
    pathname.startsWith("/admin/pages")
  );

  const isLight = adminTheme === "light";

  const canAccess = (perm: AdminPermissionKey) =>
    !permissions || permissions.includes(perm);

  const globalItems = [
    { name: "SEO & GEO", href: "/admin/seo", badge: "AI", icon: Sparkles, perm: "seo" as AdminPermissionKey },
    { name: "Tracking & Pixels", href: "/admin/integrations", badge: null, icon: Radio, perm: "integrations" as AdminPermissionKey },
    { name: "Mail & WhatsApp", href: "/admin/global/communications", badge: "SMTP/WA", icon: Mail, perm: "communications" as AdminPermissionKey },
    { name: "MongoDB Atlas", href: "/admin/database", badge: "DB", icon: Database, perm: "database" as AdminPermissionKey },
  ].filter((item) => canAccess(item.perm));

  const corePages = [
    { name: "Home Page", slug: "home", href: "/admin/pages/home", badge: "4 SEC", perm: "pages" as AdminPermissionKey },
    { name: "Projects Page", slug: "projects", href: "/admin/pages/projects", badge: "SEC", perm: "pages" as AdminPermissionKey },
    { name: "Services Page", slug: "services", href: "/admin/pages/services", badge: "SEC", perm: "pages" as AdminPermissionKey },
    { name: "Studio Page", slug: "studio", href: "/admin/pages/studio", badge: "SEC", perm: "pages" as AdminPermissionKey },
    { name: "Industries Page", slug: "industries", href: "/admin/pages/industries", badge: "SEC", perm: "pages" as AdminPermissionKey },
    { name: "Contact Page", slug: "contact", href: "/admin/pages/contact", badge: "SEC", perm: "pages" as AdminPermissionKey },
  ].filter((item) => canAccess(item.perm));

  const mainNavItems = [
    {
      name: "Analytics & Traffic",
      href: "/admin",
      icon: LayoutDashboard,
      badge: "LIVE",
      perm: "analytics" as AdminPermissionKey,
    },
    {
      name: "Contact Inquiries",
      href: "/admin/inquiries",
      icon: Inbox,
      badge: "LEADS",
      perm: "inquiries" as AdminPermissionKey,
    },
  ].filter((item) => canAccess(item.perm));

  const secondaryNavItems = [
    {
      name: "Roles & Users",
      href: "/admin/roles",
      icon: ShieldCheck,
      badge: "RBAC",
      perm: "roles" as AdminPermissionKey,
    },
  ].filter((item) => canAccess(item.perm));

  return (
    <aside
      className={`border-r flex flex-col justify-between h-screen sticky top-0 select-none z-40 transition-all duration-300 ease-in-out ${isCollapsed ? "w-20" : "w-64 sm:w-72"
        } ${isLight
          ? "bg-[#FFFFFF] border-neutral-200 text-neutral-900 shadow-sm"
          : "bg-[#060608] border-[#1C1C20] text-neutral-100"
        }`}
    >
      {/* Top Section */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* Header: Exact h-14 height matching AdminHeader + Custom Animated Close/Open Button */}
        <div
          className={`h-14 px-4 sm:px-5 border-b shrink-0 flex items-center transition-colors duration-200 ${isLight
            ? "border-neutral-200 bg-[#FFFFFF]/90"
            : "border-neutral-900 bg-[#000000]/80"
            }`}
        >
          <div className="w-full flex items-center justify-between">
            <div
              aria-hidden={isCollapsed}
              className={`overflow-hidden whitespace-nowrap transition-all duration-200 ease-out ${
                isCollapsed
                  ? "max-w-0 opacity-0 -translate-x-2 pointer-events-none"
                  : "max-w-[180px] opacity-100 translate-x-0"
              }`}
            >
              <GravityLogo showLink={false} isDark={isLight} textSize="text-lg sm:text-xl" />
            </div>

            {/* Mobile Sidebar Close Button (Matches Website CloseButton Size & Animation) */}
            {onCloseMobile && (
              <StudioActionButton
                action="close"
                onClick={onCloseMobile}
                isDark={!isLight}
                size="lg"
                bordered={false}
                ariaLabel="Close sidebar"
                title="Close sidebar"
                className="md:hidden"
              />
            )}

            {/* Desktop Sidebar Collapse Toggle */}
            {onToggleCollapse && (
              <StudioActionButton
                action={isCollapsed ? "menu" : "close"}
                onClick={onToggleCollapse}
                isDark={!isLight}
                size="lg"
                bordered={false}
                ariaLabel={isCollapsed ? "Open sidebar" : "Close sidebar"}
                title={isCollapsed ? "Open sidebar" : "Close sidebar"}
                className={`hidden md:inline-flex ${isCollapsed ? "mx-auto" : ""}`}
              />
            )}
          </div>
        </div>

        {/* Navigation Items (Scrollable without visible scrollbar track) */}
        <nav
          data-lenis-prevent
          className="flex-1 min-h-0 p-3 sm:p-4 space-y-1 overflow-y-auto overscroll-contain no-scrollbar"
        >
          {!isCollapsed && (
            <div
              className={`px-3 pb-1.5 pt-0 text-[10px] font-mono uppercase tracking-[0.2em] ${isLight ? "text-neutral-400" : "text-neutral-500"
                }`}
            >
              STUDIO CONTROL
            </div>
          )}

          {/* 1. Main Direct Links */}
          {mainNavItems.map((item) => {
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.name : undefined}
                className={`flex items-center ${isCollapsed ? "justify-center px-2 py-3" : "justify-between px-3 py-2.5"
                  } rounded-none text-xs font-medium transition-all group ${isActive
                    ? isLight
                      ? "bg-neutral-100 text-black  font-bold shadow-xs"
                      : "bg-[#141418] text-white  font-bold shadow-xs"
                    : isLight
                      ? "text-neutral-600 hover:text-black hover:bg-neutral-100/70"
                      : "text-neutral-400 hover:text-white hover:bg-neutral-900/60"
                  }`}
              >
                <div className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"}`}>
                  <Icon
                    className="w-4 h-4 shrink-0 transition-colors"
                    style={isActive ? { color: accentColor } : {}}
                  />
                  {!isCollapsed && (
                    <span className="truncate">
                      <ScrambleText text={item.name} hoverColor={accentColor} interactive={true} />
                    </span>
                  )}
                </div>

                {!isCollapsed && item.badge && (
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded-none tracking-wider ${isActive
                      ? isLight
                        ? "bg-black text-white"
                        : "bg-white/10 text-white"
                      : isLight
                        ? "bg-neutral-200 text-neutral-600"
                        : "bg-neutral-900 text-neutral-500 border border-neutral-800"
                      }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          {/* 2. GLOBAL COMPONENTS DROPDOWN */}
          {globalItems.length > 0 && (
          <div className="pt-1">
            {!isCollapsed ? (
              <>
                <button
                  type="button"
                  onClick={() => setGlobalDropdownOpen(!globalDropdownOpen)}
                  className={`flex items-center justify-between w-full px-3 py-2.5 rounded-none text-xs font-medium transition-all cursor-pointer ${pathname.startsWith("/admin/global") ||
                    pathname.startsWith("/admin/seo")
                    ? isLight
                      ? "bg-neutral-100 text-black  font-bold shadow-xs"
                      : "bg-[#141418] text-white  font-bold shadow-xs"
                    : isLight
                      ? "text-neutral-600 hover:text-black hover:bg-neutral-100/70"
                      : "text-neutral-400 hover:text-white hover:bg-neutral-900/60"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <Globe
                      className="w-4 h-4 shrink-0"
                      style={pathname.startsWith("/admin/global") ? { color: accentColor } : {}}
                    />
                    <span>
                      <ScrambleText text="Global Sections" hoverColor={accentColor} interactive={true} />
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-none bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      GLOBAL
                    </span>
                    {globalDropdownOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                    )}
                  </div>
                </button>

                {globalDropdownOpen && (
                  <div className="pl-5 pr-1 pt-1 pb-2 space-y-1">
                    {globalItems.map((gItem) => {
                      const isGActive = pathname.startsWith(gItem.href);
                      const GIcon = gItem.icon;
                      return (
                        <Link
                          key={gItem.href}
                          href={gItem.href}
                          className={`flex items-center justify-between px-3 py-1.5 rounded-none text-[11px] font-mono transition-all ${isGActive
                            ? isLight
                              ? "bg-neutral-200 text-black font-bold"
                              : "bg-neutral-800 text-white font-bold"
                            : isLight
                              ? "text-neutral-500 hover:text-black hover:bg-neutral-100"
                              : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50"
                            }`}
                        >
                          <span className="flex items-center gap-2">
                            <GIcon
                              className="w-3.5 h-3.5 shrink-0"
                              style={isGActive ? { color: accentColor } : {}}
                            />
                            {gItem.name}
                          </span>
                          {gItem.badge && (
                            <span className="text-[9px] text-neutral-500 font-mono">
                              {gItem.badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <Link
                href="/admin/global/navbar"
                title="Global Sections"
                className="flex items-center justify-center px-2 py-3 rounded-none text-xs font-medium text-neutral-400 hover:text-white hover:bg-neutral-900/60"
              >
                <Globe className="w-4 h-4" />
              </Link>
            )}
          </div>
          )}

          {/* 2B. GLOBAL CONTENT DROPDOWN (Clients, Projects, Services, Industries, Blogs) */}
          {(canAccess("projects") || canAccess("pages") || canAccess("blogs")) && (
            <div className="pt-1">
              {!isCollapsed ? (
                <>
                  <button
                    type="button"
                    onClick={() => setGlobalContentOpen(!globalContentOpen)}
                    className={`flex items-center justify-between w-full px-3 py-2.5 rounded-none text-xs font-medium transition-all cursor-pointer ${
                      pathname.startsWith("/admin/global/clients") ||
                      pathname.startsWith("/admin/global/services") ||
                      pathname.startsWith("/admin/global/industries") ||
                      pathname.startsWith("/admin/projects") ||
                      pathname.startsWith("/admin/blogs")
                        ? isLight
                          ? "bg-neutral-100 text-black font-bold shadow-xs"
                          : "bg-[#141418] text-white font-bold shadow-xs"
                        : isLight
                        ? "text-neutral-600 hover:text-black hover:bg-neutral-100/70"
                        : "text-neutral-400 hover:text-white hover:bg-neutral-900/60"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Layers
                        className="w-4 h-4 shrink-0"
                        style={
                          pathname.startsWith("/admin/global/clients") ||
                          pathname.startsWith("/admin/global/services") ||
                          pathname.startsWith("/admin/global/industries") ||
                          pathname.startsWith("/admin/projects") ||
                          pathname.startsWith("/admin/blogs")
                            ? { color: accentColor }
                            : {}
                        }
                      />
                      <span>
                        <ScrambleText text="Global Content" hoverColor={accentColor} interactive={true} />
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-none bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        DATA
                      </span>
                      {globalContentOpen ? (
                        <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                      )}
                    </div>
                  </button>

                  {globalContentOpen && (
                    <div className="pl-5 pr-1 pt-1 pb-2 space-y-1">
                      <Link
                        href="/admin/global/clients"
                        className={`flex items-center justify-between px-3 py-1.5 rounded-none text-[11px] font-mono transition-all ${
                          pathname.startsWith("/admin/global/clients")
                            ? isLight
                              ? "bg-neutral-200 text-black font-bold"
                              : "bg-neutral-800 text-white font-bold"
                            : isLight
                            ? "text-neutral-500 hover:text-black hover:bg-neutral-100"
                            : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Users
                            className="w-3.5 h-3.5 shrink-0"
                            style={pathname.startsWith("/admin/global/clients") ? { color: accentColor } : {}}
                          />
                          Clients
                        </span>
                        <span className="text-[9px] text-neutral-500 font-mono">CRM</span>
                      </Link>
                      {canAccess("projects") && (
                        <Link
                          href="/admin/projects"
                          className={`flex items-center justify-between px-3 py-1.5 rounded-none text-[11px] font-mono transition-all ${
                            pathname.startsWith("/admin/projects")
                              ? isLight
                                ? "bg-neutral-200 text-black font-bold"
                                : "bg-neutral-800 text-white font-bold"
                              : isLight
                              ? "text-neutral-500 hover:text-black hover:bg-neutral-100"
                              : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <FolderGit2
                              className="w-3.5 h-3.5 shrink-0"
                              style={pathname.startsWith("/admin/projects") ? { color: accentColor } : {}}
                            />
                            Projects
                          </span>
                          <span className="text-[9px] text-neutral-500 font-mono">CRUD</span>
                        </Link>
                      )}
                      {canAccess("pages") && (
                        <>
                          <Link
                            href="/admin/global/services"
                            className={`flex items-center justify-between px-3 py-1.5 rounded-none text-[11px] font-mono transition-all ${
                              pathname.startsWith("/admin/global/services")
                                ? isLight
                                  ? "bg-neutral-200 text-black font-bold"
                                  : "bg-neutral-800 text-white font-bold"
                                : isLight
                                ? "text-neutral-500 hover:text-black hover:bg-neutral-100"
                                : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <Briefcase
                                className="w-3.5 h-3.5 shrink-0"
                                style={pathname.startsWith("/admin/global/services") ? { color: accentColor } : {}}
                              />
                              Services
                            </span>
                            <span className="text-[9px] text-neutral-500 font-mono">CMS</span>
                          </Link>
                          <Link
                            href="/admin/global/industries"
                            className={`flex items-center justify-between px-3 py-1.5 rounded-none text-[11px] font-mono transition-all ${
                              pathname.startsWith("/admin/global/industries")
                                ? isLight
                                  ? "bg-neutral-200 text-black font-bold"
                                  : "bg-neutral-800 text-white font-bold"
                                : isLight
                                ? "text-neutral-500 hover:text-black hover:bg-neutral-100"
                                : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <Building2
                                className="w-3.5 h-3.5 shrink-0"
                                style={pathname.startsWith("/admin/global/industries") ? { color: accentColor } : {}}
                              />
                              Industries
                            </span>
                            <span className="text-[9px] text-neutral-500 font-mono">CMS</span>
                          </Link>
                        </>
                      )}
                      {canAccess("blogs") && (
                        <Link
                          href="/admin/blogs"
                          className={`flex items-center justify-between px-3 py-1.5 rounded-none text-[11px] font-mono transition-all ${
                            pathname.startsWith("/admin/blogs")
                              ? isLight
                                ? "bg-neutral-200 text-black font-bold"
                                : "bg-neutral-800 text-white font-bold"
                              : isLight
                              ? "text-neutral-500 hover:text-black hover:bg-neutral-100"
                              : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <Newspaper
                              className="w-3.5 h-3.5 shrink-0"
                              style={pathname.startsWith("/admin/blogs") ? { color: accentColor } : {}}
                            />
                            Blogs
                          </span>
                          <span className="text-[9px] text-neutral-500 font-mono">CMS</span>
                        </Link>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href="/admin/global/clients"
                  title="Global Content — Clients"
                  className="flex items-center justify-center px-2 py-3 rounded-none text-xs font-medium text-neutral-400 hover:text-white hover:bg-neutral-900/60"
                >
                  <Users className="w-4 h-4" />
                </Link>
              )}
            </div>
          )}

          {/* 3. PAGES DROPDOWN (Matches Exact Website Navigation Structure) */}
          {corePages.length > 0 && (
          <div className="pt-1">
            {!isCollapsed ? (
              <>
                <button
                  type="button"
                  onClick={() => setPagesDropdownOpen(!pagesDropdownOpen)}
                  className={`flex items-center justify-between w-full px-3 py-2.5 rounded-none text-xs font-medium transition-all cursor-pointer ${pathname.startsWith("/admin/pages")
                    ? isLight
                      ? "bg-neutral-100 text-black  font-bold shadow-xs"
                      : "bg-[#141418] text-white  font-bold shadow-xs"
                    : isLight
                      ? "text-neutral-600 hover:text-black hover:bg-neutral-100/70"
                      : "text-neutral-400 hover:text-white hover:bg-neutral-900/60"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <FileText
                      className="w-4 h-4 shrink-0"
                      style={pathname.startsWith("/admin/pages") ? { color: accentColor } : {}}
                    />
                    <span>
                      <ScrambleText text="Website Pages" hoverColor={accentColor} interactive={true} />
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-none bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      7 PAGES
                    </span>
                    {pagesDropdownOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                    )}
                  </div>
                </button>

                {/* Dropdown Items */}
                {pagesDropdownOpen && (
                  <div className="pl-6 pr-1 pt-1 pb-2 space-y-1">
                    {corePages.map((page) => {
                      const isPageActive = pathname === page.href || pathname.startsWith(page.href + "/");
                      return (
                        <Link
                          key={page.slug}
                          href={page.href}
                          className={`flex items-center justify-between px-3 py-1.5 rounded-none text-[11px] font-mono transition-all ${isPageActive
                            ? isLight
                              ? "bg-neutral-200 text-black font-bold"
                              : "bg-neutral-800 text-white font-bold"
                            : isLight
                              ? "text-neutral-500 hover:text-black hover:bg-neutral-100"
                              : "text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/50"
                            }`}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className="w-1.5 h-1.5 rounded-none"
                              style={{ backgroundColor: isPageActive ? accentColor : "#666666" }}
                            />
                            {page.name}
                          </span>
                          <span className="text-[9px] text-neutral-500 font-mono">
                            {page.badge}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <Link
                href="/admin/pages/home"
                title="Pages CMS"
                className={`flex items-center justify-center px-2 py-3 rounded-none text-xs font-medium transition-all ${pathname.startsWith("/admin/pages")
                  ? isLight
                    ? "bg-neutral-100 text-black  font-bold"
                    : "bg-[#141418] text-white  font-bold"
                  : isLight
                    ? "text-neutral-600 hover:text-black hover:bg-neutral-100/70"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-900/60"
                  }`}
              >
                <FileText
                  className="w-4 h-4"
                  style={pathname.startsWith("/admin/pages") ? { color: accentColor } : {}}
                />
              </Link>
            )}
          </div>
          )}

          {/* 3. Secondary Navigation */}
          {secondaryNavItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.name : undefined}
                className={`flex items-center ${isCollapsed ? "justify-center px-2 py-3" : "justify-between px-3 py-2.5"
                  } rounded-none text-xs font-medium transition-all group ${isActive
                    ? isLight
                      ? "bg-neutral-100 text-black  font-bold shadow-xs"
                      : "bg-[#141418] text-white  font-bold shadow-xs"
                    : isLight
                      ? "text-neutral-600 hover:text-black hover:bg-neutral-100/70"
                      : "text-neutral-400 hover:text-white hover:bg-neutral-900/60"
                  }`}
              >
                <div className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"}`}>
                  <Icon
                    className="w-4 h-4 shrink-0 transition-colors"
                    style={isActive ? { color: accentColor } : {}}
                  />
                  {!isCollapsed && (
                    <span className="truncate">
                      <ScrambleText text={item.name} hoverColor={accentColor} interactive={true} />
                    </span>
                  )}
                </div>

                {!isCollapsed && item.badge && (
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded-none tracking-wider ${isActive
                      ? isLight
                        ? "bg-black text-white"
                        : "bg-white/10 text-white"
                      : isLight
                        ? "bg-neutral-200 text-neutral-600"
                        : "bg-neutral-900 text-neutral-500 border border-neutral-800"
                      }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile Menu (Sharp-edged square profile button + popup options) */}
      <div
        ref={profileMenuRef}
        onMouseEnter={() => setProfileMenuOpen(true)}
        onMouseLeave={() => setProfileMenuOpen(false)}
        className={`relative p-3 border-t transition-colors ${isLight ? "bg-neutral-50/80 border-neutral-200" : "bg-[#040405] border-[#1C1C20]"
          }`}
      >
        {/* Upward Sharp-Edged Popover Menu */}
        {profileMenuOpen && (
          <div className="absolute bottom-full left-3 right-3 pb-2 z-50">
            <div
              className={`border rounded-none shadow-2xl divide-y ${
                isLight
                  ? "bg-white border-neutral-300 divide-neutral-200 text-neutral-900"
                  : "bg-[#0B0B0E] border-neutral-800 divide-neutral-800 text-neutral-100"
              }`}
            >
              {/* 1. Profile Option */}
              <Link
                href="/admin/profile"
                onClick={() => setProfileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-mono transition-colors ${
                  isLight ? "hover:bg-neutral-100" : "hover:bg-neutral-900"
                }`}
              >
                <User className="w-3.5 h-3.5 text-[#ED3327] shrink-0" />
                {!isCollapsed && <span>Profile</span>}
              </Link>

              {/* 2. Switch to Dark / Light Mode (Depends on current theme) */}
              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  setProfileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-mono text-left transition-colors cursor-pointer ${
                  isLight ? "hover:bg-neutral-100" : "hover:bg-neutral-900"
                }`}
              >
                {isLight ? (
                  <>
                    <Moon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    {!isCollapsed && <span>Switch to Dark Mode</span>}
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    {!isCollapsed && <span>Switch to Light Mode</span>}
                  </>
                )}
              </button>

              {/* 3. Sign Out */}
              <form action={logoutAction}>
                <button
                  type="submit"
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-mono text-left text-rose-500 transition-colors cursor-pointer ${
                    isLight ? "hover:bg-rose-50" : "hover:bg-rose-950/30"
                  }`}
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  {!isCollapsed && <span>Sign Out</span>}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Sharp-Edged Trigger Button (Dark in Light Mode, White in Dark Mode, No Border, DP on Right) */}
        <button
          type="button"
          onClick={() => setProfileMenuOpen((prev) => !prev)}
          title="Studio Profile & Account"
          className={`w-full flex items-center ${
            isCollapsed ? "justify-center p-2" : "justify-between px-3 py-2"
          } rounded-none border-0 text-xs font-mono transition-colors cursor-pointer ${
            isLight
              ? "bg-neutral-950 text-white hover:bg-neutral-800"
              : "bg-white text-black hover:bg-neutral-200"
            }`}
        >
          {!isCollapsed && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="text-left leading-tight min-w-0">
                <div className="font-bold text-[11px] tracking-wide truncate">
                  {currentUser?.fullName || profile?.fullName || "Studio Lead"}
                </div>
                <div
                  className={`text-[10px] truncate ${
                    isLight ? "text-neutral-400" : "text-neutral-600"
                  }`}
                >
                  @{currentUser?.username || profile?.username || "admin"} ·{" "}
                  {currentUser?.roleName || profile?.role || "Admin"}
                </div>
              </div>
              <ChevronUp
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                  isLight ? "text-neutral-400" : "text-neutral-600"
                } ${profileMenuOpen ? "rotate-180" : ""}`}
              />
            </div>
          )}

          <span
            className={`w-7 h-7 rounded-none flex items-center justify-center shrink-0 overflow-hidden ${
              isLight ? "bg-white text-black" : "bg-black text-white"
            }`}
          >
            {(currentUser ? currentUser.avatarUrl : profile?.avatarUrl) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentUser ? currentUser.avatarUrl : profile?.avatarUrl}
                alt={currentUser?.username || profile?.username || "Profile"}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-3.5 h-3.5" />
            )}
          </span>
        </button>
      </div>
    </aside>
  );
}
