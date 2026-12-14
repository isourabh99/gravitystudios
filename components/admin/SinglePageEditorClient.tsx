"use client";

import React, { useState, useTransition, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Save,
  Check,
  Eye,
  EyeOff,
  Layers,
  Sparkles,
  ExternalLink,
  ArrowLeft,
  ChevronRight,
  Copy,
  Info,
  Monitor,
  Smartphone,
} from "lucide-react";
import { PageContentConfig, PageContentSection, ProjectItem } from "@/lib/cms/types";
import { updatePagesAction } from "@/app/admin/actions";
import CtaButton from "@/components/ui/CtaButton";
import Button from "@/components/ui/Button";
import CustomInputField from "@/components/ui/CustomInputField";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import ResponsivePreview from "@/components/admin/ResponsivePreview";
import SectionItemsCrud from "@/components/admin/SectionItemsCrud";

interface SinglePageEditorClientProps {
  slug: string;
  initialPages: Record<string, PageContentConfig>;
  projects?: ProjectItem[];
  accentColor?: string;
  isDark?: boolean;
}

export default function SinglePageEditorClient({
  slug,
  initialPages,
  projects = [],
  accentColor = "#ED3327",
}: SinglePageEditorClientProps) {
  const { isLight } = useAdminTheme();
  const [pages, setPages] = useState<Record<string, PageContentConfig>>(initialPages);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [baseUrl, setBaseUrl] = useState<string>("http://localhost:3000");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [openInfoId, setOpenInfoId] = useState<string | null>(null);
  const [selectedCurlKey, setSelectedCurlKey] = useState<string | null>(null);
  const [previewModes, setPreviewModes] = useState<Record<string, "desktop" | "mobile">>({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      setBaseUrl(window.location.origin);
    }
  }, []);

  const copyText = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-[#1C1C20] text-white";

  const subCardCls = isLight
    ? "bg-neutral-50/90 border-neutral-200"
    : "bg-neutral-950/70 border-neutral-900";

  const inputCls = isLight
    ? "bg-neutral-50 border-neutral-300 text-neutral-900 focus:bg-white focus:border-black"
    : "bg-[#050506] border-neutral-800 text-white focus:border-[#ED3327]";

  const borderSep = isLight ? "border-neutral-200" : "border-neutral-900";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";

  const currentPage = pages[slug] || {
    slug,
    title: slug.toUpperCase(),
    sections: [
      {
        id: `${slug}-hero`,
        title: `${slug.toUpperCase()} Hero Section`,
        badge: "DIGITAL INNOVATION",
        headline: "Engineering Digital Experiences",
        subheadline: "Crafting real-time WebGL, interactive 3D, and bespoke digital platforms.",
        ctaText: "Explore More",
        ctaLink: "/contact",
        visible: true,
      },
    ],
  };

  const handleUpdateSection = (
    secId: string,
    field: keyof PageContentSection,
    value: any
  ) => {
    const updatedSections = currentPage.sections.map((sec) =>
      sec.id === secId ? { ...sec, [field]: value } : sec
    );

    setPages({
      ...pages,
      [slug]: {
        ...currentPage,
        sections: updatedSections,
      },
    });
  };

  const handleSave = () => {
    setToastMessage(null);
    startTransition(async () => {
      const res = await updatePagesAction(pages);
      if (res.success) {
        setToastMessage(`Page "${slug.toUpperCase()}" content saved to MongoDB!`);
        setTimeout(() => setToastMessage(null), 4000);
      } else {
        setToastMessage(`Error: ${res.error}`);
      }
    });
  };

  const pageNames: Record<string, string> = {
    home: "Home Page (/)",
    projects: "Projects Page (/projects)",
    services: "Services Page (/services)",
    industries: "Industries Page (/industries)",
    contact: "Contact Page (/contact)",
    studio: "Studio Page (/studio)",
    blogs: "Blogs Page (/blogs)",
  };

  const liveUrls: Record<string, string> = {
    home: "/",
    projects: "/projects",
    services: "/services",
    industries: "/industries",
    contact: "/contact",
    studio: "/studio",
    blogs: "/blogs",
  };

  const getSectionApiPath = (pageSlug: string, sectionId: string) => {
    if (pageSlug === "home") return `/api/pages/home/${sectionId}`;
    if (pageSlug === "services") return `/api/pages/services/showcase`;
    if (pageSlug === "studio") return `/api/pages/studio/manifesto`;
    if (pageSlug === "industries") return `/api/pages/industries/sectors`;
    if (pageSlug === "contact") return `/api/pages/contact/info`;
    return `/api/pages/${pageSlug}/${sectionId}`;
  };

  return (
    <div className="space-y-5 select-none">
      {/* Compact Header Bar: Shows everything cleanly on both mobile and desktop */}
      <div className={`flex items-center justify-between gap-2 pb-3 border-b ${borderSep}`}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 min-w-0">
          <div className={`flex items-center gap-1 text-[10px] sm:text-[11px] font-mono shrink-0 ${textSub}`}>
            <Link href="/admin" className={`hover:${textHeading}`}>Admin</Link>
            <ChevronRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-neutral-500" />
            <span>Pages</span>
            <ChevronRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-neutral-500" />
            <span className={`uppercase font-bold ${textHeading}`}>{slug}</span>
          </div>

          <span className={`h-3.5 w-px hidden sm:inline-block shrink-0 ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />

          <h1 className={`text-sm sm:text-base font-bold font-mg12-bold tracking-tight truncate ${textHeading}`}>
            <ScrambleText text={pageNames[slug] || slug} hoverColor={accentColor} />
          </h1>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Button
            href={liveUrls[slug] || "/"}
            target="_blank"
            rel="noopener noreferrer"
            size="sm"
            variant={isLight ? "outline" : "white"}
            title="Live View"
            className={`!px-2 sm:!px-4 !py-2 text-[11px] whitespace-nowrap ${
              isLight
                ? "!border-transparent sm:!border-black"
                : "!border-transparent sm:!border-white"
            }`}
          >
            <span className="hidden sm:inline">Live View</span>
            <ExternalLink className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
          </Button>

          <Button
            type="button"
            onClick={handleSave}
            size="sm"
            variant="white-green"
            shape="square"
            disabled={isPending}
            title="Save Settings"
            className={`!px-2 sm:!px-4 !py-2 text-[11px] whitespace-nowrap ${
              isLight
                ? "!border-transparent sm:!border-black hover:!border-emerald-600"
                : "!border-transparent sm:!border-white hover:!border-emerald-500"
            }`}
          >
            <Save className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
            <span className="hidden sm:inline">{isPending ? "SAVING..." : "SAVE SETTINGS"}</span>
          </Button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-none bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-neutral-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Section Editors (Layout-Matched Form + Small Live Preview, ZERO Modals) */}
      <div className="space-y-6">
        {currentPage.sections?.map((section, idx) => (
          <div
            key={section.id}
            className={`p-4 sm:p-6 rounded-none border space-y-4 sm:space-y-5 ${cardCls}`}
          >
            <div className={`flex items-center justify-between gap-2 pb-3 border-b ${borderSep}`}>
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <span className={`font-mono text-xs font-bold ${textSub}`}>
                  0{idx + 1}
                </span>
                <h3 className={`text-sm font-bold font-mg12-bold truncate ${textHeading}`}>
                  {section.title}
                </h3>
              </div>

              {/* All Section Icons Grouped Together on Right: Desktop, Mobile, Info (API/cURL), Visibility */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewModes((prev) => ({ ...prev, [section.id]: "desktop" }))
                  }
                  title="Desktop Preview"
                  aria-label="Desktop Preview"
                  className={`p-1 transition-colors cursor-pointer ${
                    (previewModes[section.id] || "desktop") === "desktop"
                      ? "text-[#ED3327]"
                      : isLight
                      ? "text-neutral-400 hover:text-neutral-900"
                      : "text-neutral-500 hover:text-white"
                  }`}
                >
                  <Monitor className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPreviewModes((prev) => ({ ...prev, [section.id]: "mobile" }))
                  }
                  title="Mobile Preview"
                  aria-label="Mobile Preview"
                  className={`p-1 transition-colors cursor-pointer ${
                    previewModes[section.id] === "mobile"
                      ? "text-[#ED3327]"
                      : isLight
                      ? "text-neutral-400 hover:text-neutral-900"
                      : "text-neutral-500 hover:text-white"
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                </button>

                {/* Hover / Click Info (`i`) Dialog */}
                <div
                  className="relative"
                  onMouseEnter={() => setOpenInfoId(section.id)}
                  onMouseLeave={() => setOpenInfoId(null)}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenInfoId((prev) => (prev === section.id ? null : section.id))
                    }
                    aria-label="Show Web & Admin APIs & cURL"
                    title="Web & Admin APIs & cURL"
                    className={`p-1 transition-colors cursor-pointer ${
                      openInfoId === section.id
                        ? "text-[#ED3327]"
                        : isLight
                        ? "text-neutral-400 hover:text-neutral-900"
                        : "text-neutral-500 hover:text-white"
                    }`}
                  >
                    <Info className="w-4 h-4" />
                  </button>

                  {openInfoId === section.id && (() => {
                    const endpointPath = getSectionApiPath(slug, section.id);
                    const fullSectionUrl = `${baseUrl}${endpointPath}`;
                    const payloadObj = {
                      id: section.id,
                      title: section.title,
                      badge: section.badge || "",
                      headline: section.headline || "",
                      subheadline: section.subheadline || "",
                      ctaText: section.ctaText || "",
                      ctaLink: section.ctaLink || "",
                      visible: section.visible,
                    };
                    const curlGet = `curl -X GET "${fullSectionUrl}"`;
                    const curlPut = `curl -X PUT "${fullSectionUrl}" \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(payloadObj, null, 2)}'`;
                    const curlVisible = `curl -X PUT "${fullSectionUrl}" \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify({ id: section.id, visible: !section.visible }, null, 2)}'`;

                    const dlgBg = isLight
                      ? "bg-white text-neutral-900 border-neutral-300"
                      : "bg-[#09090C] text-neutral-100 border-neutral-700";
                    const boxBg = isLight
                      ? "bg-neutral-50 border-neutral-200 text-neutral-800"
                      : "bg-black border-neutral-800 text-neutral-200";
                    const subTxt = isLight ? "text-neutral-500" : "text-neutral-400";

                    const endpoints = [
                      {
                        key: `${section.id}-web-get`,
                        method: "GET",
                        label: "WEB",
                        url: fullSectionUrl,
                        curl: curlGet,
                        badgeCls: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
                      },
                      {
                        key: `${section.id}-admin-get`,
                        method: "GET",
                        label: "ADMIN",
                        url: fullSectionUrl,
                        curl: curlGet,
                        badgeCls: "bg-blue-500/15 text-blue-500 border-blue-500/30",
                      },
                      {
                        key: `${section.id}-admin-put`,
                        method: "PUT",
                        label: "ADMIN · UPDATE",
                        url: fullSectionUrl,
                        curl: curlPut,
                        badgeCls: "bg-amber-500/15 text-amber-500 border-amber-500/30",
                      },
                      {
                        key: `${section.id}-admin-visible`,
                        method: "PUT",
                        label: "ADMIN · VISIBILITY",
                        url: fullSectionUrl,
                        curl: curlVisible,
                        badgeCls: "bg-purple-500/15 text-purple-500 border-purple-500/30",
                      },
                    ];

                    const activeEp =
                      endpoints.find((e) => e.key === selectedCurlKey) || null;

                    return (
                      <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-20 sm:top-full sm:pt-2 z-50 sm:w-[540px] lg:w-[640px] max-w-[calc(100vw-2rem)]">
                        <div className={`border shadow-2xl font-mono text-[11px] p-3.5 space-y-2 max-h-[80vh] overflow-y-auto ${dlgBg}`}>
                          {endpoints.map((ep) => {
                            const isSelected = activeEp?.key === ep.key;
                            return (
                              <button
                                key={ep.key}
                                type="button"
                                onClick={() =>
                                  setSelectedCurlKey((prev) =>
                                    prev === ep.key ? null : ep.key
                                  )
                                }
                                className={`w-full text-left flex items-center justify-between gap-2 border px-2.5 py-2 transition-colors cursor-pointer ${
                                  isSelected
                                    ? "border-[#ED3327]"
                                    : boxBg
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className={`px-1.5 py-0.5 text-[9px] font-bold border shrink-0 ${ep.badgeCls}`}>
                                    {ep.method}
                                  </span>
                                  <span className={`text-[9px] font-bold shrink-0 ${subTxt}`}>
                                    {ep.label}
                                  </span>
                                  <span className="text-[11px] truncate">{ep.url}</span>
                                </div>
                              </button>
                            );
                          })}

                          {activeEp && (
                            <div className="relative pt-1">
                              <textarea
                                readOnly
                                rows={Math.min(Math.max(activeEp.curl.split("\n").length + 1, 3), 14)}
                                value={activeEp.curl}
                                className={`w-full border p-3 pr-9 text-[11px] leading-relaxed font-mono rounded-none resize-y whitespace-pre-wrap break-all focus:outline-none ${boxBg}`}
                              />
                              <button
                                type="button"
                                onClick={() => copyText(activeEp.key, activeEp.curl)}
                                title="Copy cURL"
                                aria-label="Copy cURL"
                                className={`absolute top-3 right-2.5 p-1 cursor-pointer transition-colors ${subTxt} hover:text-[#ED3327]`}
                              >
                                {copiedKey === activeEp.key ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <button
                  type="button"
                  onClick={() => handleUpdateSection(section.id, "visible", !section.visible)}
                  title={section.visible ? "Section Visible (Click to Hide)" : "Section Hidden (Click to Show)"}
                  aria-label={section.visible ? "Section Visible" : "Section Hidden"}
                  className={`p-1 transition-colors cursor-pointer shrink-0 ${
                    section.visible
                      ? "text-emerald-500 hover:text-emerald-600"
                      : isLight
                      ? "text-neutral-400 hover:text-neutral-900"
                      : "text-neutral-500 hover:text-white"
                  }`}
                >
                  {section.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 7 cols: Form Fields in Exact Display Sequence */}
              <div className="lg:col-span-7 space-y-4">
                <CustomInputField
                  label="Primary Text"
                  name={`badge-${section.id}`}
                  value={section.badge || ""}
                  onChange={(e) => handleUpdateSection(section.id, "badge", e.target.value)}
                  isDark={!isLight}
                />

                <CustomInputField
                  label="Secondary Text"
                  name={`headline-${section.id}`}
                  value={section.headline}
                  onChange={(e) => handleUpdateSection(section.id, "headline", e.target.value)}
                  isDark={!isLight}
                />

                <CustomInputField
                  label="Narrative"
                  name={`subheadline-${section.id}`}
                  value={section.subheadline}
                  onChange={(e) => handleUpdateSection(section.id, "subheadline", e.target.value)}
                  multiline
                  rows={3}
                  isDark={!isLight}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <CustomInputField
                    label={slug === "home" && section.id === "clients" ? "CTA 1 Button Label" : "Call-to-Action Button Label"}
                    name={`cta-${section.id}`}
                    value={section.ctaText || ""}
                    onChange={(e) => handleUpdateSection(section.id, "ctaText", e.target.value)}
                    isDark={!isLight}
                  />
                  <CustomInputField
                    label={slug === "home" && section.id === "clients" ? "CTA 1 Route / URL" : "CTA Route / URL"}
                    name={`ctaLink-${section.id}`}
                    value={section.ctaLink || ""}
                    placeholder="/contact"
                    onChange={(e) => handleUpdateSection(section.id, "ctaLink", e.target.value)}
                    isDark={!isLight}
                  />
                </div>

                {slug === "home" && section.id === "clients" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <CustomInputField
                      label="CTA 2 Button Label"
                      name={`cta2-${section.id}`}
                      value={section.cta2Text || ""}
                      onChange={(e) => handleUpdateSection(section.id, "cta2Text", e.target.value)}
                      isDark={!isLight}
                    />
                    <CustomInputField
                      label="CTA 2 Route / URL"
                      name={`cta2Link-${section.id}`}
                      value={section.cta2Link || ""}
                      placeholder="/services"
                      onChange={(e) => handleUpdateSection(section.id, "cta2Link", e.target.value)}
                      isDark={!isLight}
                    />
                  </div>
                )}
              </div>

              {/* Right 5 cols: Controlled Desktop / Mobile Live Section Preview */}
              <div className="lg:col-span-5">
                <ResponsivePreview
                  title="LIVE PREVIEW"
                  hideHeader={true}
                  mode={previewModes[section.id] || "desktop"}
                  renderDesktop={() => {
                    const isHero = slug === "home" && section.id === "hero";
                    if (isHero) {
                      return (
                        <div
                          className={`bg-black text-white p-5 min-h-[220px] flex items-center relative overflow-hidden transition-opacity ${section.visible ? "opacity-100" : "opacity-40"
                            }`}
                        >
                          {/* Subtle Red Ambient Glow */}
                          <div className="absolute right-0 top-4 bottom-0 w-1/2 pointer-events-none">
                            <div className="absolute right-2 top-2 w-32 h-32 rounded-full bg-[#ED3327]/20 blur-2xl" />
                          </div>

                          <div className="grid grid-cols-12 items-center gap-4 w-full relative z-10">
                            <div className="col-span-7 space-y-2">
                              {section.badge && (
                                <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-400">
                                  {section.badge}
                                </p>
                              )}
                              <h4 className="font-mg12-regular text-lg leading-tight text-white">
                                {section.headline || "Benchmark of Digital Innovation"}
                              </h4>
                              {section.subheadline && (
                                <p className="text-[11px] text-neutral-400 leading-relaxed line-clamp-2">
                                  {section.subheadline}
                                </p>
                              )}
                              {section.ctaText && (
                                <div className="pt-1">
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-mono font-bold uppercase tracking-wider border border-neutral-700 bg-neutral-900/90 text-white">
                                    <span>{section.ctaText}</span>
                                    <span className="text-[#ED3327]">↗</span>
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Minimalist 3D Robot Silhouette */}
                            <div className="col-span-5 flex flex-col items-center justify-center">
                              <div className="w-24 h-20 border border-neutral-800 bg-gradient-to-b from-[#2b0808] to-black flex flex-col items-center justify-center relative shadow-2xl">
                                <div className="w-16 h-10 bg-neutral-950 border border-neutral-700" />
                                <div className="w-10 h-1.5 bg-neutral-800 mt-1" />
                              </div>
                              <div className="w-20 h-8 bg-gradient-to-b from-[#3d0a0a] to-black border-x border-b border-neutral-900" />
                            </div>
                          </div>
                        </div>
                      );
                    }

                    const isClients = slug === "home" && section.id === "clients";
                    if (isClients) {
                      return (
                        <div
                          className={`bg-black text-white p-5 space-y-4 transition-opacity ${
                            section.visible ? "opacity-100" : "opacity-40"
                          }`}
                        >
                          <div className="flex items-end justify-between gap-2">
                            <div>
                              {section.badge && (
                                <p className="text-[8px] font-mono uppercase tracking-[0.2em] text-neutral-400">
                                  {section.badge}
                                </p>
                              )}
                              <h4 className="font-mg12-regular text-base leading-tight text-white">
                                {section.headline || "Our clients speak for themselves."}
                              </h4>
                            </div>
                            <span className="text-[8px] font-mono text-neutral-500">PAIR 01 / 01</span>
                          </div>

                          <div className="grid grid-cols-12 gap-3">
                            <div className="col-span-5 bg-[#0a0a0c] border border-neutral-900 p-3.5 flex flex-col justify-between gap-4">
                              <p className="text-[10px] text-neutral-300 leading-relaxed line-clamp-4 whitespace-pre-line">
                                {section.subheadline}
                              </p>
                              <div className="flex items-center gap-1.5">
                                {section.ctaText && (
                                  <span className="flex-1 text-center px-2 py-1.5 text-[8px] font-mono uppercase border border-neutral-700 bg-neutral-900 text-white truncate">
                                    {section.ctaText} <span className="text-[#ED3327]">↗</span>
                                  </span>
                                )}
                                {section.cta2Text && (
                                  <span className="flex-1 text-center px-2 py-1.5 text-[8px] font-mono uppercase bg-white text-black font-bold truncate">
                                    {section.cta2Text}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="col-span-7 border border-neutral-900 bg-[#050507] flex items-center justify-center p-4 text-[9px] font-mono text-neutral-500 text-center">
                              CLIENT TESTIMONIAL CARDS
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        className={`p-5 bg-[#F4F4F0] text-neutral-900 space-y-3 border border-neutral-300 transition-opacity ${section.visible ? "opacity-100" : "opacity-40"
                          }`}
                      >
                        {section.badge && (
                          <span
                            className="inline-block px-2 py-0.5 text-[9px] font-mono uppercase tracking-widest border border-black/15 bg-black/5"
                            style={{ color: accentColor }}
                          >
                            {section.badge}
                          </span>
                        )}
                        <h4 className="font-mg12-bold text-lg leading-tight text-neutral-950">
                          {section.headline || "Section Headline"}
                        </h4>
                        {section.subheadline && (
                          <p className="text-xs text-neutral-600 leading-relaxed line-clamp-3">
                            {section.subheadline}
                          </p>
                        )}
                        {section.ctaText && (
                          <div className="pt-1">
                            <span
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-bold uppercase text-white"
                              style={{ backgroundColor: accentColor }}
                            >
                              {section.ctaText} ↗
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  }}
                  renderMobile={() => {
                    const isHero = slug === "home" && section.id === "hero";
                    if (isHero) {
                      return (
                        <div
                          className={`bg-black text-white p-4 min-h-[390px] flex flex-col justify-end relative overflow-hidden transition-opacity ${section.visible ? "opacity-100" : "opacity-40"
                            }`}
                        >
                          {/* Full Crimson Ambient Atmosphere + 3D Robot Silhouette matching real mobile */}
                          <div className="absolute -right-8 top-12 w-56 h-56 rounded-full bg-red-700/20 blur-2xl pointer-events-none" />
                          <div className="absolute -right-6 top-16 flex flex-col items-center opacity-90 pointer-events-none scale-110">
                            <div className="w-32 h-24 border border-neutral-800 bg-gradient-to-b from-[#2b0808] to-black flex flex-col items-center justify-center">
                              <div className="w-20 h-14 bg-neutral-950 border border-neutral-700" />
                            </div>
                            <div className="w-28 h-24 bg-gradient-to-b from-[#3d0a0a] to-black border-x border-b border-neutral-900" />
                          </div>

                          {/* Bottom-Aligned Left Hero Content */}
                          <div className="space-y-1.5 text-left pb-4 relative z-10">
                            {section.badge && (
                              <p className="text-[8px] font-mono uppercase tracking-[0.2em] text-neutral-400">
                                {section.badge}
                              </p>
                            )}
                            <h4 className="font-mg12-regular text-sm leading-snug text-white">
                              {section.headline || "Benchmark of Digital Innovation"}
                            </h4>
                            {section.subheadline && (
                              <p className="text-[10px] text-neutral-400 leading-relaxed line-clamp-2">
                                {section.subheadline}
                              </p>
                            )}
                            {section.ctaText && (
                              <div className="pt-1.5">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[8px] font-mono font-bold uppercase tracking-wider border border-neutral-700 bg-neutral-900/90 text-white">
                                  <span>{section.ctaText}</span>
                                  <span className="text-[#ED3327]">↗</span>
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }

                    const isClients = slug === "home" && section.id === "clients";
                    if (isClients) {
                      return (
                        <div
                          className={`bg-black text-white p-4 min-h-[390px] flex flex-col justify-between gap-3 transition-opacity ${
                            section.visible ? "opacity-100" : "opacity-40"
                          }`}
                        >
                          {/* Top Mobile Header matching real ClientsSection */}
                          <div className="pb-2 border-b border-neutral-800 space-y-0.5">
                            {section.badge && (
                              <p className="text-[8px] font-mono uppercase tracking-[0.2em] text-neutral-400">
                                {section.badge}
                              </p>
                            )}
                            <h4 className="font-mg12-regular text-sm leading-tight text-white">
                              {section.headline || "Our clients speak for themselves."}
                            </h4>
                            <span className="block font-mono text-[8px] text-neutral-500 uppercase tracking-widest pt-0.5">
                              SLIDE 01 / 01
                            </span>
                          </div>

                          {/* Center Client Card Area */}
                          <div className="border border-neutral-900 bg-[#050507] py-6 px-3 text-center text-[8px] font-mono text-neutral-500 uppercase tracking-widest">
                            CLIENT TESTIMONIAL SLIDE
                          </div>

                          {/* Compact Narrative + Dual CTAs */}
                          <div className="bg-[#0a0a0c] border border-neutral-900 p-2.5 space-y-2">
                            <p className="text-[9px] text-neutral-300 leading-relaxed line-clamp-2 whitespace-pre-line">
                              {section.subheadline}
                            </p>
                            <div className="space-y-1">
                              {section.ctaText && (
                                <div className="w-full text-center px-2 py-1 text-[8px] font-mono uppercase border border-neutral-700 bg-neutral-900 text-white">
                                  {section.ctaText} <span className="text-[#ED3327]">↗</span>
                                </div>
                              )}
                              {section.cta2Text && (
                                <div className="w-full text-center px-2 py-1 text-[8px] font-mono uppercase bg-white text-black font-bold">
                                  {section.cta2Text}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Bottom Hint + Marquee Strip */}
                          <div className="space-y-1.5 pt-1">
                            <p className="text-center font-mono text-[7px] text-neutral-500 uppercase tracking-widest">
                              SCROLL DOWN TO REVEAL NEXT CLIENTS
                            </p>
                            <div className="flex items-center justify-between text-[8px] font-mono text-neutral-300 border-t border-neutral-900 pt-1.5 px-1">
                              <span>◆ Pravaah Logistics</span>
                              <span>Veda Health</span>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        className={`p-4 bg-[#F4F4F0] text-neutral-900 space-y-2 border border-neutral-300 transition-opacity ${section.visible ? "opacity-100" : "opacity-40"
                          }`}
                      >
                        {section.badge && (
                          <span
                            className="inline-block px-1.5 py-0.5 text-[8px] font-mono uppercase tracking-widest border border-black/15 bg-black/5"
                            style={{ color: accentColor }}
                          >
                            {section.badge}
                          </span>
                        )}
                        <h4 className="font-mg12-bold text-sm leading-snug text-neutral-950">
                          {section.headline || "Section Headline"}
                        </h4>
                        {section.subheadline && (
                          <p className="text-[11px] text-neutral-600 leading-relaxed line-clamp-2">
                            {section.subheadline}
                          </p>
                        )}
                        {section.ctaText && (
                          <span
                            className="inline-block px-2.5 py-1 text-[9px] font-mono font-bold uppercase text-white"
                            style={{ backgroundColor: accentColor }}
                          >
                            {section.ctaText} ↗
                          </span>
                        )}
                      </div>
                    );
                  }}
                />
              </div>
            </div>

            <SectionItemsCrud
              slug={slug}
              section={section}
              onUpdateSection={handleUpdateSection}
              projects={projects}
              isLight={isLight}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

