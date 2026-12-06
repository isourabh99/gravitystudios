"use client";

import React, { useState, useTransition } from "react";
import {
  Save,
  Check,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ArrowLeft,
  Type,
  Image as ImageIcon,
  Upload,
  Navigation,
  PanelRight,
  X,
} from "lucide-react";
import { NavbarThemeItem, NavbarColumn, MenuBoxSection } from "@/lib/cms/types";
import { saveNavbarThemeAction } from "@/app/admin/actions";
import Button from "@/components/ui/Button";
import CustomInputField from "@/components/ui/CustomInputField";
import ScrambleText from "@/components/ui/ScrambleText";
import GravityLogo from "@/components/logo/GravityLogo";
import ResponsivePreview from "@/components/admin/ResponsivePreview";
import StudioActionButton from "@/components/ui/StudioActionButton";
import { StudioBooleanSwitch } from "@/components/ui/StudioToggle";

const DEFAULT_MENUBOX_PROJECTS = [
  { name: "Sutra CRM", href: "/projects" },
  { name: "Indus Luxe", href: "/projects" },
  { name: "Sarva CMS", href: "/projects" },
  { name: "Kala Studio", href: "/projects" },
];

const DEFAULT_MENUBOX_SOCIALS = [
  { name: "LinkedIn", href: "https://linkedin.com/in/isourabh99" },
  { name: "Instagram", href: "https://instagram.com/isaurabh_99" },
];

interface NavbarEditorClientProps {
  initialTheme: NavbarThemeItem;
  accentColor?: string;
}

/**
 * Light-Mode Navbar & MenuBox Theme Editor
 * - Separates Navbar Settings & MenuBox Settings into clean dedicated tabs
 * - Exact live previews matching the website Navbar & sliding MenuBox
 */
export default function NavbarEditorClient({
  initialTheme,
  accentColor = "#ED3327",
}: NavbarEditorClientProps) {
  const [activeTab, setActiveTab] = useState<"navbar" | "menubox">("navbar");
  const [themeData, setThemeData] = useState<NavbarThemeItem>({
    ...initialTheme,
    menuBoxes: initialTheme.menuBoxes || [],
    showMenuBoxProjects: initialTheme.showMenuBoxProjects ?? true,
    menuBoxProjectsTitle: initialTheme.menuBoxProjectsTitle || "Most Recent Projects",
    menuBoxProjects:
      initialTheme.menuBoxProjects && initialTheme.menuBoxProjects.length > 0
        ? initialTheme.menuBoxProjects
        : DEFAULT_MENUBOX_PROJECTS,
    showMenuBoxSocials: initialTheme.showMenuBoxSocials ?? true,
    menuBoxSocialsTitle: initialTheme.menuBoxSocialsTitle || "Socials",
    menuBoxSocials:
      initialTheme.menuBoxSocials && initialTheme.menuBoxSocials.length > 0
        ? initialTheme.menuBoxSocials
        : DEFAULT_MENUBOX_SOCIALS,
    showMenuBoxCta: initialTheme.showMenuBoxCta ?? false,
  });
  const [toast, setToast] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const previewBranding = {
    logoType: themeData.logoType,
    textLogo: themeData.textLogo,
    imageLogo: themeData.imageLogo,
  };

  // Center Columns Handlers
  const updateColumn = (colIdx: number, updates: Partial<NavbarColumn>) => {
    const next = [...themeData.columns];
    next[colIdx] = { ...next[colIdx], ...updates };
    setThemeData({ ...themeData, columns: next });
  };

  const addColumn = () => {
    setThemeData({
      ...themeData,
      columns: [
        ...themeData.columns,
        {
          id: `col-${Date.now()}`,
          title: `Column ${themeData.columns.length + 1}`,
          visible: true,
          links: [{ name: "New Link", href: "/" }],
        },
      ],
    });
  };

  const removeColumn = (colIdx: number) => {
    setThemeData({
      ...themeData,
      columns: themeData.columns.filter((_, i) => i !== colIdx),
    });
  };

  const updateLink = (colIdx: number, linkIdx: number, field: "name" | "href", val: string) => {
    const nextCols = [...themeData.columns];
    const nextLinks = [...nextCols[colIdx].links];
    nextLinks[linkIdx] = { ...nextLinks[linkIdx], [field]: val };
    nextCols[colIdx] = { ...nextCols[colIdx], links: nextLinks };
    setThemeData({ ...themeData, columns: nextCols });
  };

  const addLink = (colIdx: number) => {
    const nextCols = [...themeData.columns];
    nextCols[colIdx] = {
      ...nextCols[colIdx],
      links: [...nextCols[colIdx].links, { name: "Link", href: "/" }],
    };
    setThemeData({ ...themeData, columns: nextCols });
  };

  const removeLink = (colIdx: number, linkIdx: number) => {
    const nextCols = [...themeData.columns];
    nextCols[colIdx] = {
      ...nextCols[colIdx],
      links: nextCols[colIdx].links.filter((_, i) => i !== linkIdx),
    };
    setThemeData({ ...themeData, columns: nextCols });
  };

  // MenuBox Sections Handlers
  const menuBoxes = themeData.menuBoxes || [];

  const addMenuBox = () => {
    setThemeData({
      ...themeData,
      menuBoxes: [
        ...menuBoxes,
        {
          id: `menubox-${Date.now()}`,
          title: `MenuBox ${menuBoxes.length + 1}`,
          visible: true,
          links: [{ name: "New Item", href: "/" }],
        },
      ],
    });
  };

  const updateMenuBox = (boxIdx: number, updates: Partial<MenuBoxSection>) => {
    const next = [...menuBoxes];
    next[boxIdx] = { ...next[boxIdx], ...updates };
    setThemeData({ ...themeData, menuBoxes: next });
  };

  const removeMenuBox = (boxIdx: number) => {
    setThemeData({
      ...themeData,
      menuBoxes: menuBoxes.filter((_, i) => i !== boxIdx),
    });
  };

  const addMenuBoxLink = (boxIdx: number) => {
    const next = [...menuBoxes];
    next[boxIdx] = {
      ...next[boxIdx],
      links: [...next[boxIdx].links, { name: "Page", href: "/" }],
    };
    setThemeData({ ...themeData, menuBoxes: next });
  };

  const updateMenuBoxLink = (boxIdx: number, linkIdx: number, field: "name" | "href", val: string) => {
    const next = [...menuBoxes];
    const nextLinks = [...next[boxIdx].links];
    nextLinks[linkIdx] = { ...nextLinks[linkIdx], [field]: val };
    next[boxIdx] = { ...next[boxIdx], links: nextLinks };
    setThemeData({ ...themeData, menuBoxes: next });
  };

  const removeMenuBoxLink = (boxIdx: number, linkIdx: number) => {
    const next = [...menuBoxes];
    next[boxIdx] = {
      ...next[boxIdx],
      links: next[boxIdx].links.filter((_, i) => i !== linkIdx),
    };
    setThemeData({ ...themeData, menuBoxes: next });
  };

  // Image File Upload (Data URL)
  const handleLogoFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "url" | "lightUrl" | "darkUrl"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setThemeData((prev) => ({
          ...prev,
          imageLogo: {
            ...prev.imageLogo,
            [field]: reader.result as string,
          },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    setToast(null);
    startTransition(async () => {
      const res = await saveNavbarThemeAction(themeData);
      if (res.success) {
        setToast("Navbar & MenuBox theme saved to MongoDB & synced with live website!");
        setTimeout(() => setToast(null), 4000);
      } else {
        setToast(`Error: ${res.error}`);
      }
    });
  };

  // Exact MenuBox Live Preview Component (Matches live Navbar.tsx 100%)
  const renderMenuBoxPreview = (isMobile: boolean) => {
    const previewLinks =
      menuBoxes.length > 0
        ? menuBoxes.filter((b) => b.visible !== false).flatMap((b) => b.links)
        : [
            { name: "Home", href: "/" },
            { name: "Projects", href: "/projects" },
            { name: "Services", href: "/services" },
            { name: "Industries", href: "/industries" },
            { name: "Studio", href: "/studio" },
            { name: "Blogs", href: "/blogs" },
            { name: "News", href: "/news" },
            { name: "Contact", href: "/contact" },
          ];

    return (
      <div
        className={`bg-[#EFEFEF] text-neutral-900 border border-neutral-300 shadow-2xl ${
          isMobile ? "p-5" : "p-7"
        } space-y-4 select-none`}
      >
        <div className="flex items-center justify-between pb-2">
          <span className="text-[11px] font-mg12-regular font-light tracking-[0.2em] text-neutral-500 uppercase">
            {themeData.menuBoxLabel || "NAVIGATION"}
          </span>
          <span className="w-8 h-8 bg-white flex items-center justify-center text-neutral-900">
            <X className="w-4 h-4" />
          </span>
        </div>

        <div className="space-y-1">
          {previewLinks.map((link, idx) => (
            <div
              key={idx}
              className={`${
                isMobile ? "text-2xl" : "text-3xl"
              } font-mg12-regular font-light tracking-tight leading-[1.18] ${
                idx === 0 ? "text-neutral-500" : "text-neutral-900"
              }`}
            >
              {link.name}
            </div>
          ))}
        </div>

        {(themeData.showMenuBoxProjects !== false ||
          themeData.showMenuBoxSocials !== false ||
          themeData.showMenuBoxCta) && (
          <div className="pt-3 border-t border-neutral-300/80 space-y-3 text-[12px] font-mg12-regular">
            <div className="grid grid-cols-2 gap-4">
              {themeData.showMenuBoxProjects !== false && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-light text-neutral-500 uppercase tracking-wider block">
                    {themeData.menuBoxProjectsTitle || "Most Recent Projects"}
                  </span>
                  <div className="text-neutral-900 space-y-1">
                    {(themeData.menuBoxProjects || []).map((proj, i) => (
                      <div key={i}>{proj.name}</div>
                    ))}
                  </div>
                </div>
              )}

              {themeData.showMenuBoxSocials !== false && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-light text-neutral-500 uppercase tracking-wider block">
                    {themeData.menuBoxSocialsTitle || "Socials"}
                  </span>
                  <div className="text-neutral-900 space-y-1">
                    {(themeData.menuBoxSocials || []).map((soc, i) => (
                      <div key={i}>{soc.name}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {themeData.showMenuBoxCta && themeData.menuBoxCtaText && (
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black text-white font-mono text-[10px] uppercase">
                  {themeData.menuBoxCtaText} ↗
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5 select-none bg-[#F9F9F7] text-neutral-900 p-5 border border-neutral-200">
      {/* Header with Side-by-Side Back (Black) & Save (White -> Green) Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
        <div>
          <span className="text-[11px] font-mono text-blue-600 block mb-1">
            API: /api/global/navbar/{themeData.id}
          </span>
          <h1 className="text-xl sm:text-2xl font-bold font-mg12-bold tracking-tight text-neutral-950">
            <ScrambleText text={`Edit Navbar: ${themeData.name}`} hoverColor={accentColor} />
          </h1>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Button
            href="/admin/global/navbar"
            variant="brand"
            shape="square"
            className="!py-2.5 !px-5 text-xs font-mono font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK</span>
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            variant="white-green"
            shape="square"
            className="!py-2.5 !px-6 text-xs font-mono font-bold"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isPending ? "SAVING..." : "SAVE NAVBAR"}</span>
          </Button>
        </div>
      </div>

      {/* SEPARATE TABS: NAVBAR SETTINGS vs MENUBOX SETTINGS */}
      <div className="flex items-center gap-2 border-b border-neutral-200 pb-4">
        <Button
          type="button"
          size="sm"
          variant={activeTab === "navbar" ? "brand" : "outline"}
          onClick={() => setActiveTab("navbar")}
          className="!px-5 !py-2.5"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>NAVBAR SETTINGS</span>
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeTab === "menubox" ? "brand" : "outline"}
          onClick={() => setActiveTab("menubox")}
          className="!px-5 !py-2.5"
        >
          <PanelRight className="w-3.5 h-3.5" />
          <span>MENUBOX SETTINGS</span>
        </Button>
      </div>

      {toast && (
        <div className="p-3.5 border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-mono flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{toast}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="text-emerald-700 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {activeTab === "navbar" ? (
        /* ==================== TAB 1: NAVBAR SETTINGS ==================== */
        <div className="space-y-5">
          {/* Exact Website Header Live Preview */}
          <ResponsivePreview
            title={`EXACT WEBSITE HEADER PREVIEW — ${themeData.isActive ? "ACTIVE" : "DRAFT"}`}
            renderDesktop={() => (
              <div className="bg-black text-white px-8 py-6 flex items-start justify-between gap-6 overflow-x-auto">
                <div className="flex items-center shrink-0">
                  {themeData.logoType === "image" && themeData.imageLogo?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={themeData.imageLogo.darkUrl || themeData.imageLogo.url}
                      alt={themeData.imageLogo.alt}
                      style={{ height: `${themeData.imageLogo.height || 28}px` }}
                      className="object-contain"
                    />
                  ) : (
                    <GravityLogo
                      showLink={false}
                      isDark={false}
                      textSize="text-xl"
                      branding={previewBranding}
                    />
                  )}
                </div>

                <div className="flex items-start gap-14 text-sm font-mg12-regular font-light text-neutral-300">
                  {themeData.columns
                    .filter((c) => c.visible !== false)
                    .map((col) => (
                      <div key={col.id} className="flex flex-col space-y-2">
                        {col.links.map((l, i) => (
                          <span key={i} className="hover:text-white transition-colors">
                            {l.name}
                          </span>
                        ))}
                      </div>
                    ))}
                </div>

                <div className="flex flex-col items-end justify-center gap-1.5 p-2 shrink-0">
                  <span className="w-6 h-[1.5px] bg-white block" />
                  <span className="w-6 h-[1.5px] bg-white block" />
                </div>
              </div>
            )}
            renderMobile={() => (
              <div className="bg-black text-white px-5 py-5 flex items-center justify-between">
                <div>
                  {themeData.logoType === "image" && themeData.imageLogo?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={themeData.imageLogo.darkUrl || themeData.imageLogo.url}
                      alt={themeData.imageLogo.alt}
                      className="h-5 object-contain"
                    />
                  ) : (
                    <GravityLogo
                      showLink={false}
                      isDark={false}
                      textSize="text-base"
                      branding={previewBranding}
                    />
                  )}
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className="w-6 h-[1.5px] bg-white block" />
                  <span className="w-6 h-[1.5px] bg-white block" />
                </div>
              </div>
            )}
          />

          {/* Theme Name, Active Toggle & Default Theme Toggle */}
          <div className="p-5 bg-white border border-neutral-200 space-y-4">
            <CustomInputField
              label="Navbar Theme Name"
              name="themeName"
              value={themeData.name}
              onChange={(e) => setThemeData({ ...themeData, name: e.target.value })}
              isDark={false}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StudioBooleanSwitch
                checked={Boolean(themeData.isActive)}
                onChange={(checked) => setThemeData({ ...themeData, isActive: checked })}
                label="Active on Live Website"
                description="Turn OFF to hide this navbar from the live website"
                isDark={false}
              />
              <StudioBooleanSwitch
                checked={Boolean(themeData.isDefault)}
                onChange={(checked) => {
                  if (!checked && initialTheme.isDefault) {
                    setToast(
                      "At least one theme must stay Default. Set another theme as default from the Navbar list first."
                    );
                    setTimeout(() => setToast(null), 4000);
                    return;
                  }
                  setThemeData({ ...themeData, isDefault: checked });
                }}
                label="Set as Default Theme"
                description="Default theme is protected from accidental deletion"
                isDark={false}
              />
            </div>
          </div>

          {/* Logo Engine */}
          <div className="p-5 bg-white border border-neutral-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <div>
                <h3 className="text-sm font-bold font-mg12-bold text-neutral-950">
                  Logo Engine
                </h3>
                <p className="text-xs font-mono text-neutral-500">
                  Switch between Text Logo or Uploaded Image Logo
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setThemeData({ ...themeData, logoType: "text" })}
                  title="Text Logo"
                  className={`p-2 transition-colors cursor-pointer ${
                    themeData.logoType === "text"
                      ? "text-[#ED3327]"
                      : "text-neutral-400 hover:text-black"
                  }`}
                >
                  <Type className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setThemeData({ ...themeData, logoType: "image" })}
                  title="Image Logo"
                  className={`p-2 transition-colors cursor-pointer ${
                    themeData.logoType === "image"
                      ? "text-[#ED3327]"
                      : "text-neutral-400 hover:text-black"
                  }`}
                >
                  <ImageIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            {themeData.logoType === "text" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CustomInputField
                  label="Brand Name Text"
                  name="brandName"
                  value={themeData.textLogo.brandName}
                  onChange={(e) =>
                    setThemeData({
                      ...themeData,
                      textLogo: { ...themeData.textLogo, brandName: e.target.value },
                    })
                  }
                  isDark={false}
                />
                <CustomInputField
                  label="Sub-text / Tagline"
                  name="subText"
                  value={themeData.textLogo.subText || ""}
                  onChange={(e) =>
                    setThemeData({
                      ...themeData,
                      textLogo: { ...themeData.textLogo, subText: e.target.value },
                    })
                  }
                  isDark={false}
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <CustomInputField
                    label="Default Logo URL"
                    name="logoUrl"
                    value={themeData.imageLogo.url}
                    onChange={(e) =>
                      setThemeData({
                        ...themeData,
                        imageLogo: { ...themeData.imageLogo, url: e.target.value },
                      })
                    }
                    isDark={false}
                  />
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-blue-600 hover:text-blue-800 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Logo File</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleLogoFileUpload(e, "url")}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <CustomInputField
                    label="Light Bg Logo URL"
                    name="logoLightUrl"
                    value={themeData.imageLogo.lightUrl || ""}
                    onChange={(e) =>
                      setThemeData({
                        ...themeData,
                        imageLogo: { ...themeData.imageLogo, lightUrl: e.target.value },
                      })
                    }
                    isDark={false}
                  />
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-blue-600 hover:text-blue-800 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Light Logo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleLogoFileUpload(e, "lightUrl")}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <CustomInputField
                    label="Dark Bg Logo URL"
                    name="logoDarkUrl"
                    value={themeData.imageLogo.darkUrl || ""}
                    onChange={(e) =>
                      setThemeData({
                        ...themeData,
                        imageLogo: { ...themeData.imageLogo, darkUrl: e.target.value },
                      })
                    }
                    isDark={false}
                  />
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-blue-600 hover:text-blue-800 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Dark Logo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleLogoFileUpload(e, "darkUrl")}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Center Navigation Columns */}
          <div className="p-5 bg-white border border-neutral-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <div>
                <h3 className="text-sm font-bold font-mg12-bold text-neutral-950">
                  Center Navigation Columns
                </h3>
                <p className="text-xs font-mono text-neutral-500">
                  Add columns, hide/show columns, and manage header links
                </p>
              </div>
              <button
                type="button"
                onClick={addColumn}
                title="Add New Column"
                className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-600 hover:text-emerald-800 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>ADD COLUMN</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {themeData.columns.map((col, colIdx) => (
                <div
                  key={col.id}
                  className={`p-4 border space-y-3 ${
                    col.visible !== false
                      ? "border-neutral-300 bg-neutral-50/50"
                      : "border-neutral-200 bg-neutral-100/70 opacity-60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-neutral-200">
                    <input
                      type="text"
                      value={col.title}
                      onChange={(e) => updateColumn(colIdx, { title: e.target.value })}
                      className="bg-transparent font-mono text-xs font-bold uppercase tracking-wider text-neutral-900 focus:outline-none"
                    />

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateColumn(colIdx, { visible: col.visible === false })}
                        title={col.visible !== false ? "Hide Column" : "Show Column"}
                        className={`p-1 transition-colors cursor-pointer ${
                          col.visible !== false
                            ? "text-emerald-600 hover:text-emerald-800"
                            : "text-neutral-400 hover:text-black"
                        }`}
                      >
                        {col.visible !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => addLink(colIdx)}
                        title="Add Link"
                        className="p-1 text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      {themeData.columns.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeColumn(colIdx)}
                          title="Delete Column"
                          className="p-1 text-rose-500 hover:text-rose-700 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {col.links.map((link, linkIdx) => (
                      <div key={linkIdx} className="grid grid-cols-12 gap-2 items-end">
                        <div className="col-span-5">
                          <CustomInputField
                            label="Label"
                            name={`col-${colIdx}-name-${linkIdx}`}
                            value={link.name}
                            onChange={(e) => updateLink(colIdx, linkIdx, "name", e.target.value)}
                            isDark={false}
                          />
                        </div>
                        <div className="col-span-6">
                          <CustomInputField
                            label="Route / URL"
                            name={`col-${colIdx}-href-${linkIdx}`}
                            value={link.href}
                            onChange={(e) => updateLink(colIdx, linkIdx, "href", e.target.value)}
                            isDark={false}
                          />
                        </div>
                        <div className="col-span-1 pb-2 flex justify-center">
                          <button
                            type="button"
                            onClick={() => removeLink(colIdx, linkIdx)}
                            title="Remove Link"
                            className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* ==================== TAB 2: MENUBOX SETTINGS ==================== */
        <div className="space-y-5">
          {/* Exact Sliding MenuBox Live Preview (Desktop + Mobile) */}
          <ResponsivePreview
            title="EXACT MENUBOX LIVE PREVIEW"
            renderDesktop={() => (
              <div className="bg-black/80 p-6 flex justify-end">
                <div className="w-full max-w-[460px] shadow-2xl">
                  {renderMenuBoxPreview(false)}
                </div>
              </div>
            )}
            renderMobile={() => (
              <div className="bg-black/80 p-3">
                {renderMenuBoxPreview(true)}
              </div>
            )}
          />

          {/* MenuBox Global Header & CTA */}
          <div className="p-5 bg-white border border-neutral-200 space-y-4">
            <h3 className="text-sm font-bold font-mg12-bold text-neutral-950 pb-2 border-b border-neutral-200">
              MenuBox Header & Action CTA
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <CustomInputField
                label="MenuBox Header Label"
                name="menuBoxLabel"
                value={themeData.menuBoxLabel}
                onChange={(e) => setThemeData({ ...themeData, menuBoxLabel: e.target.value })}
                isDark={false}
              />
              <CustomInputField
                label="MenuBox CTA Text"
                name="menuBoxCtaText"
                value={themeData.menuBoxCtaText}
                onChange={(e) => setThemeData({ ...themeData, menuBoxCtaText: e.target.value })}
                isDark={false}
              />
              <CustomInputField
                label="MenuBox CTA Link"
                name="menuBoxCtaHref"
                value={themeData.menuBoxCtaHref}
                onChange={(e) => setThemeData({ ...themeData, menuBoxCtaHref: e.target.value })}
                isDark={false}
              />
            </div>
            <StudioBooleanSwitch
              checked={Boolean(themeData.showMenuBoxCta)}
              onChange={(checked) => setThemeData({ ...themeData, showMenuBoxCta: checked })}
              label="Show CTA Button Inside MenuBox"
              description="Display the action CTA button at the bottom of the sliding MenuBox"
              isDark={false}
            />
          </div>

          {/* MenuBox Footer: Most Recent Projects & Socials */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Projects Column Config */}
            <div className="p-5 bg-white border border-neutral-200 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                <h3 className="text-sm font-bold font-mg12-bold text-neutral-950">
                  Footer Left: Recent Projects
                </h3>
                <StudioActionButton
                  action="add"
                  size="sm"
                  isDark={false}
                  onClick={() =>
                    setThemeData({
                      ...themeData,
                      menuBoxProjects: [
                        ...(themeData.menuBoxProjects || []),
                        { name: "New Project", href: "/projects" },
                      ],
                    })
                  }
                  title="Add Project Link"
                />
              </div>

              <StudioBooleanSwitch
                checked={themeData.showMenuBoxProjects !== false}
                onChange={(checked) =>
                  setThemeData({ ...themeData, showMenuBoxProjects: checked })
                }
                label="Show Projects Column"
                description="Toggle visibility in MenuBox footer"
                isDark={false}
              />

              <CustomInputField
                label="Section Heading"
                name="menuBoxProjectsTitle"
                value={themeData.menuBoxProjectsTitle || "Most Recent Projects"}
                onChange={(e) =>
                  setThemeData({ ...themeData, menuBoxProjectsTitle: e.target.value })
                }
                isDark={false}
              />

              <div className="space-y-2.5">
                {(themeData.menuBoxProjects || []).map((proj, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-5">
                      <CustomInputField
                        label="Project Name"
                        name={`mb-proj-name-${idx}`}
                        size="sm"
                        value={proj.name}
                        onChange={(e) => {
                          const next = [...(themeData.menuBoxProjects || [])];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setThemeData({ ...themeData, menuBoxProjects: next });
                        }}
                        isDark={false}
                      />
                    </div>
                    <div className="col-span-5">
                      <CustomInputField
                        label="Route / URL"
                        name={`mb-proj-href-${idx}`}
                        size="sm"
                        value={proj.href}
                        onChange={(e) => {
                          const next = [...(themeData.menuBoxProjects || [])];
                          next[idx] = { ...next[idx], href: e.target.value };
                          setThemeData({ ...themeData, menuBoxProjects: next });
                        }}
                        isDark={false}
                      />
                    </div>
                    <div className="col-span-2 flex justify-end">
                      <StudioActionButton
                        action="delete"
                        size="sm"
                        isDark={false}
                        onClick={() => {
                          const next = [...(themeData.menuBoxProjects || [])];
                          next.splice(idx, 1);
                          setThemeData({ ...themeData, menuBoxProjects: next });
                        }}
                        title="Remove Project"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Socials Column Config */}
            <div className="p-5 bg-white border border-neutral-200 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                <h3 className="text-sm font-bold font-mg12-bold text-neutral-950">
                  Footer Right: Socials
                </h3>
                <StudioActionButton
                  action="add"
                  size="sm"
                  isDark={false}
                  onClick={() =>
                    setThemeData({
                      ...themeData,
                      menuBoxSocials: [
                        ...(themeData.menuBoxSocials || []),
                        { name: "GitHub", href: "https://github.com" },
                      ],
                    })
                  }
                  title="Add Social Link"
                />
              </div>

              <StudioBooleanSwitch
                checked={themeData.showMenuBoxSocials !== false}
                onChange={(checked) =>
                  setThemeData({ ...themeData, showMenuBoxSocials: checked })
                }
                label="Show Socials Column"
                description="Toggle visibility in MenuBox footer"
                isDark={false}
              />

              <CustomInputField
                label="Section Heading"
                name="menuBoxSocialsTitle"
                value={themeData.menuBoxSocialsTitle || "Socials"}
                onChange={(e) =>
                  setThemeData({ ...themeData, menuBoxSocialsTitle: e.target.value })
                }
                isDark={false}
              />

              <div className="space-y-2.5">
                {(themeData.menuBoxSocials || []).map((soc, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-5">
                      <CustomInputField
                        label="Platform Name"
                        name={`mb-soc-name-${idx}`}
                        size="sm"
                        value={soc.name}
                        onChange={(e) => {
                          const next = [...(themeData.menuBoxSocials || [])];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setThemeData({ ...themeData, menuBoxSocials: next });
                        }}
                        isDark={false}
                      />
                    </div>
                    <div className="col-span-5">
                      <CustomInputField
                        label="URL"
                        name={`mb-soc-href-${idx}`}
                        size="sm"
                        value={soc.href}
                        onChange={(e) => {
                          const next = [...(themeData.menuBoxSocials || [])];
                          next[idx] = { ...next[idx], href: e.target.value };
                          setThemeData({ ...themeData, menuBoxSocials: next });
                        }}
                        isDark={false}
                      />
                    </div>
                    <div className="col-span-2 flex justify-end">
                      <StudioActionButton
                        action="delete"
                        size="sm"
                        isDark={false}
                        onClick={() => {
                          const next = [...(themeData.menuBoxSocials || [])];
                          next.splice(idx, 1);
                          setThemeData({ ...themeData, menuBoxSocials: next });
                        }}
                        title="Remove Social"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Multiple MenuBox Sections */}
          <div className="p-5 bg-white border border-neutral-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <div>
                <h3 className="text-sm font-bold font-mg12-bold text-neutral-950">
                  MenuBox Sections (MenuBox 1, MenuBox 2, ...)
                </h3>
                <p className="text-xs font-mono text-neutral-500">
                  Add multiple MenuBox link sections for the sliding navigation drawer
                </p>
              </div>
              <button
                type="button"
                onClick={addMenuBox}
                className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-600 hover:text-emerald-800 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>ADD MENUBOX</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {menuBoxes.map((box, boxIdx) => (
                <div
                  key={box.id}
                  className={`p-4 border space-y-3 ${
                    box.visible !== false
                      ? "border-neutral-300 bg-neutral-50/50"
                      : "border-neutral-200 bg-neutral-100/70 opacity-60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-neutral-200">
                    <input
                      type="text"
                      value={box.title}
                      onChange={(e) => updateMenuBox(boxIdx, { title: e.target.value })}
                      className="bg-transparent font-mono text-xs font-bold uppercase tracking-wider text-neutral-900 focus:outline-none"
                    />

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateMenuBox(boxIdx, { visible: box.visible === false })}
                        title={box.visible !== false ? "Hide MenuBox" : "Show MenuBox"}
                        className={`p-1 transition-colors cursor-pointer ${
                          box.visible !== false
                            ? "text-emerald-600 hover:text-emerald-800"
                            : "text-neutral-400 hover:text-black"
                        }`}
                      >
                        {box.visible !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => addMenuBoxLink(boxIdx)}
                        title="Add Link to MenuBox"
                        className="p-1 text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      {menuBoxes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMenuBox(boxIdx)}
                          title="Delete MenuBox"
                          className="p-1 text-rose-500 hover:text-rose-700 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {box.links.map((link, linkIdx) => (
                      <div key={linkIdx} className="grid grid-cols-12 gap-2 items-end">
                        <div className="col-span-5">
                          <CustomInputField
                            label="Label"
                            name={`mb-${boxIdx}-name-${linkIdx}`}
                            value={link.name}
                            onChange={(e) => updateMenuBoxLink(boxIdx, linkIdx, "name", e.target.value)}
                            isDark={false}
                          />
                        </div>
                        <div className="col-span-6">
                          <CustomInputField
                            label="Route / URL"
                            name={`mb-${boxIdx}-href-${linkIdx}`}
                            value={link.href}
                            onChange={(e) => updateMenuBoxLink(boxIdx, linkIdx, "href", e.target.value)}
                            isDark={false}
                          />
                        </div>
                        <div className="col-span-1 pb-2 flex justify-center">
                          <button
                            type="button"
                            onClick={() => removeMenuBoxLink(boxIdx, linkIdx)}
                            title="Remove Link"
                            className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
