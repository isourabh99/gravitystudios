"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Globe, User, LogOut } from "lucide-react";
import ScrambleText from "@/components/ui/ScrambleText";
import ThemeToggleSwitch from "@/components/ui/StudioToggle";
import Button from "@/components/ui/Button";
import StudioActionButton from "@/components/ui/StudioActionButton";
import { logoutAction } from "@/app/admin/actions";

interface AdminHeaderProps {
  accentColor?: string;
  adminTheme?: "dark" | "light";
  onToggleTheme?: () => void;
  onToggleMobileMenu?: () => void;
  isMobileMenuOpen?: boolean;
  currentUser?: {
    username: string;
    fullName: string;
    roleName: string;
    avatarUrl?: string;
  };
}

export default function AdminHeader({
  accentColor = "#ED3327",
  adminTheme = "dark",
  onToggleTheme,
  onToggleMobileMenu,
  isMobileMenuOpen = false,
  currentUser,
}: AdminHeaderProps) {
  const pathname = usePathname();
  const [timeStr, setTimeStr] = useState<string>("");
  const [utcStr, setUtcStr] = useState<string>("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const isLight = adminTheme === "light";

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
      setUtcStr(
        now.toLocaleTimeString("en-US", {
          timeZone: "UTC",
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getPageTitle = () => {
    if (pathname === "/admin") return "Overview & Analytics";
    if (pathname.startsWith("/admin/inquiries")) return "Contact Inquiries & Leads";
    if (pathname.startsWith("/admin/roles")) return "Roles & User Access";
    if (pathname.startsWith("/admin/profile")) return "Studio Profile & Security";
    if (pathname.startsWith("/admin/global/communications")) return "Global: Mail & WhatsApp Setup";
    if (pathname.startsWith("/admin/projects")) return "Project Case Studies CMS";
    if (pathname.startsWith("/admin/blogs")) return "Blogs CMS";
    if (pathname.startsWith("/admin/pages/home")) return "Page Editor: Home";
    if (pathname.startsWith("/admin/pages/projects")) return "Page Editor: Projects";
    if (pathname.startsWith("/admin/pages/services")) return "Page Editor: Services";
    if (pathname.startsWith("/admin/pages/industries")) return "Page Editor: Industries";
    if (pathname.startsWith("/admin/pages/contact")) return "Page Editor: Contact";
    if (pathname.startsWith("/admin/pages/studio")) return "Page Editor: Studio";
    if (pathname.startsWith("/admin/pages/blogs")) return "Page Editor: Blogs";
    if (pathname.startsWith("/admin/pages")) return "Pages Content Manager";
    if (pathname.startsWith("/admin/seo")) return "SEO & GEO AI Center";
    if (pathname.startsWith("/admin/integrations")) return "Tracking & Pixels";
    if (pathname.startsWith("/admin/database")) return "MongoDB Atlas Database";
    return "Studio Control";
  };

  return (
    <header
      className={`h-14 border-b sticky top-0 z-30 px-3 sm:px-6 flex items-center justify-between select-none transition-colors duration-200 ${
        isLight
          ? "bg-[#FFFFFF]/90 border-neutral-200 text-neutral-900 backdrop-blur-md"
          : "bg-[#000000]/80 border-neutral-900 text-neutral-100 backdrop-blur-md"
      }`}
    >
      {/* Left: Mobile Menu Trigger + Breadcrumb */}
      <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
        {onToggleMobileMenu && (
          <StudioActionButton
            action={isMobileMenuOpen ? "close" : "menu"}
            isDark={!isLight}
            size="lg"
            bordered={false}
            onClick={onToggleMobileMenu}
            className="md:hidden shrink-0"
            title="Toggle Navigation Menu"
            ariaLabel="Toggle Navigation Menu"
          />
        )}

        <div className="flex items-center gap-2 text-xs font-mono min-w-0">
          <span className={`font-semibold tracking-wide uppercase truncate max-w-[140px] sm:max-w-none ${isLight ? "text-black" : "text-white"}`}>
            <ScrambleText text={getPageTitle()} hoverColor={accentColor} interactive={true} />
          </span>
        </div>
      </div>

      {/* Right: Studio Clock, Theme Toggle & Live Site Link */}
      <div className="flex items-center gap-2 sm:gap-4 font-mono text-xs shrink-0">
        {/* Studio Real-time Clock */}
        <div
          className={`hidden lg:flex items-center gap-3 px-3 py-1.5 rounded-none border ${
            isLight
              ? "bg-neutral-100 border-neutral-200 text-neutral-600"
              : "bg-neutral-950 border-neutral-900 text-neutral-400"
          }`}
        >
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-neutral-500" />
            <span className={isLight ? "text-neutral-900 font-bold" : "text-neutral-200 font-semibold"}>
              {timeStr || "--:--:--"}
            </span>
            <span className="text-[10px] text-neutral-500">LOCAL</span>
          </div>
          <div className={`h-3 w-px ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />
          <div>
            <span className={isLight ? "text-neutral-700" : "text-neutral-300"}>{utcStr || "--:--"}</span>
            <span className="text-[10px] text-neutral-500 ml-1">UTC</span>
          </div>
        </div>

        {/* Reusable Dark / Light Studio Toggle (Shown on Main Overview Page) */}
        {onToggleTheme && pathname === "/admin" && (
          <ThemeToggleSwitch
            isDark={!isLight}
            onToggle={onToggleTheme}
            size="sm"
          />
        )}

        {/* View Live Site using Global Studio Button (Globe icon on mobile, Text + Globe on desktop) */}
        <Button
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          size="sm"
          variant={isLight ? "outline" : "dark"}
          title="Live Site"
          className={`!px-2 sm:!px-4 !py-2 text-[11px] whitespace-nowrap shrink-0 ${
            isLight
              ? "!border-transparent sm:!border-black"
              : "!border-transparent sm:!border-neutral-700 hover:!border-[#ED3327]"
          }`}
        >
          <span className="hidden sm:inline">Live Site</span>
          <Globe className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
        </Button>

        {/* Top Header Right: Pure Profile Avatar (opens options on hover/tap) */}
        {currentUser && (
          <div
            ref={userMenuRef}
            className="relative flex items-center"
            onMouseEnter={() => setUserMenuOpen(true)}
            onMouseLeave={() => setUserMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              className="w-8 h-8 flex items-center justify-center overflow-hidden rounded-none cursor-pointer shrink-0 transition-opacity hover:opacity-90"
              title={`${currentUser.fullName} (@${currentUser.username})`}
              aria-label="User Profile Menu"
            >
              {currentUser.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span
                  className={`w-full h-full flex items-center justify-center ${
                    isLight ? "bg-neutral-200 text-black" : "bg-neutral-800 text-white"
                  }`}
                >
                  <User className="w-4 h-4" />
                </span>
              )}
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 top-full pt-2 z-50">
                <div
                  className={`w-60 border rounded-none shadow-2xl divide-y ${
                    isLight
                      ? "bg-white border-neutral-300 divide-neutral-200 text-neutral-900"
                      : "bg-[#09090C] border-neutral-800 divide-neutral-800 text-white"
                  }`}
                >
                  <div className="p-3.5 space-y-1">
                    <div className="text-xs font-bold truncate">{currentUser.fullName}</div>
                    <div className="text-[11px] font-mono text-neutral-500 truncate">
                      @{currentUser.username}
                    </div>
                    <span className="inline-block mt-1 text-[10px] font-mono uppercase px-1.5 py-0.5 border border-[#ED3327]/40 text-[#ED3327]">
                      {currentUser.roleName}
                    </span>
                  </div>

                  <Link
                    href="/admin/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-mono transition-colors ${
                      isLight ? "hover:bg-neutral-100" : "hover:bg-neutral-900"
                    }`}
                  >
                    <User className="w-3.5 h-3.5 text-[#ED3327]" />
                    <span>Profile & Security</span>
                  </Link>

                  <form action={logoutAction}>
                    <button
                      type="submit"
                      className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-mono text-left text-rose-500 transition-colors cursor-pointer ${
                        isLight ? "hover:bg-rose-50" : "hover:bg-rose-950/30"
                      }`}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
