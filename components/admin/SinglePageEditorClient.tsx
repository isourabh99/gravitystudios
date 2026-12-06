"use client";

import React, { useState, useTransition } from "react";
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
} from "lucide-react";
import { PageContentConfig, PageContentSection } from "@/lib/cms/types";
import { updatePagesAction } from "@/app/admin/actions";
import CtaButton from "@/components/ui/CtaButton";
import CustomInputField from "@/components/ui/CustomInputField";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import ResponsivePreview from "@/components/admin/ResponsivePreview";

interface SinglePageEditorClientProps {
  slug: string;
  initialPages: Record<string, PageContentConfig>;
  accentColor?: string;
  isDark?: boolean;
}

export default function SinglePageEditorClient({
  slug,
  initialPages,
  accentColor = "#ED3327",
}: SinglePageEditorClientProps) {
  const { isLight } = useAdminTheme();
  const [pages, setPages] = useState<Record<string, PageContentConfig>>(initialPages);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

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
    news: "News Page (/news)",
  };

  const liveUrls: Record<string, string> = {
    home: "/",
    projects: "/projects",
    services: "/services",
    industries: "/industries",
    contact: "/contact",
    studio: "/studio",
    news: "/news",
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
    <div className="space-y-8 select-none">
      {/* Header with Breadcrumb */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b ${borderSep}`}>
        <div>
          <div className={`flex items-center gap-2 text-xs font-mono mb-1 ${textSub}`}>
            <Link href="/admin" className={`hover:${textHeading}`}>Admin</Link>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span>Pages CMS</span>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span className={`uppercase font-bold ${textHeading}`}>{slug}</span>
          </div>

          <h1 className={`text-xl sm:text-2xl font-bold font-mg12-bold tracking-tight ${textHeading}`}>
            <ScrambleText text={`Page Editor: ${pageNames[slug] || slug}`} hoverColor={accentColor} />
          </h1>
          <p className={`text-xs font-mono mt-1 ${textSub}`}>
            Manage section copy, headline hierarchies, and visibility in MongoDB
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <a
            href={liveUrls[slug] || "/"}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-none font-mono text-xs border transition-colors ${
              isLight
                ? "bg-neutral-100 hover:bg-neutral-200 text-neutral-800 border-neutral-300"
                : "bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border-neutral-800"
            }`}
          >
            <span>Live View</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <CtaButton
            onClick={handleSave}
            variant="brand"
            shape="square"
            disabled={isPending}
            className="!py-3 !px-6 text-xs font-mono font-bold"
          >
            {isPending ? "SAVING..." : "SAVE TO MONGODB"}
          </CtaButton>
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
            className={`p-6 rounded-none border space-y-5 ${cardCls}`}
          >
            <div className={`flex flex-wrap items-center justify-between gap-3 pb-3 border-b ${borderSep}`}>
              <div className="flex items-center gap-3">
                <span className={`font-mono text-xs font-bold ${textSub}`}>
                  0{idx + 1}
                </span>
                <h3 className={`text-sm font-bold font-mg12-bold ${textHeading}`}>
                  {section.title}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {getSectionApiPath(slug, section.id)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleUpdateSection(section.id, "visible", !section.visible)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-none text-xs font-mono transition-colors cursor-pointer ${
                  section.visible
                    ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-bold"
                    : isLight
                    ? "bg-neutral-100 text-neutral-500 border border-neutral-300"
                    : "bg-neutral-900 text-neutral-500 border border-neutral-800"
                }`}
              >
                {section.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{section.visible ? "SECTION VISIBLE" : "HIDDEN"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 7 cols: Form Fields in Section Layout Order */}
              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <CustomInputField
                    label="Eyebrow Badge Text"
                    name={`badge-${section.id}`}
                    value={section.badge || ""}
                    onChange={(e) => handleUpdateSection(section.id, "badge", e.target.value)}
                    isDark={!isLight}
                  />
                  <CustomInputField
                    label="Call-to-Action Button Label"
                    name={`cta-${section.id}`}
                    value={section.ctaText || ""}
                    onChange={(e) => handleUpdateSection(section.id, "ctaText", e.target.value)}
                    isDark={!isLight}
                  />
                </div>

                <CustomInputField
                  label="Section Primary Headline"
                  name={`headline-${section.id}`}
                  value={section.headline}
                  onChange={(e) => handleUpdateSection(section.id, "headline", e.target.value)}
                  isDark={!isLight}
                />

                <CustomInputField
                  label="Subheadline Narrative & Copy"
                  name={`subheadline-${section.id}`}
                  value={section.subheadline}
                  onChange={(e) => handleUpdateSection(section.id, "subheadline", e.target.value)}
                  multiline
                  rows={3}
                  isDark={!isLight}
                />
              </div>

              {/* Right 5 cols: Desktop + Mobile Responsive Section Preview */}
              <div className="lg:col-span-5">
                <ResponsivePreview
                  title="LIVE PREVIEW"
                  renderDesktop={() => (
                    <div
                      className={`p-5 bg-black text-white space-y-3 transition-opacity ${
                        section.visible ? "opacity-100" : "opacity-40"
                      }`}
                    >
                      {section.badge && (
                        <span
                          className="inline-block px-2 py-0.5 text-[9px] font-mono uppercase tracking-widest border border-white/15"
                          style={{ color: accentColor }}
                        >
                          {section.badge}
                        </span>
                      )}
                      <h4 className="font-mg12-bold text-lg leading-tight text-white">
                        {section.headline || "Section Headline"}
                      </h4>
                      <p className="text-xs text-neutral-400 leading-relaxed line-clamp-3">
                        {section.subheadline || "Section narrative copy appears here."}
                      </p>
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
                  )}
                  renderMobile={() => (
                    <div
                      className={`p-4 bg-black text-white space-y-2 transition-opacity ${
                        section.visible ? "opacity-100" : "opacity-40"
                      }`}
                    >
                      {section.badge && (
                        <span
                          className="inline-block px-1.5 py-0.5 text-[8px] font-mono uppercase tracking-widest border border-white/15"
                          style={{ color: accentColor }}
                        >
                          {section.badge}
                        </span>
                      )}
                      <h4 className="font-mg12-bold text-sm leading-snug text-white">
                        {section.headline || "Section Headline"}
                      </h4>
                      <p className="text-[11px] text-neutral-400 leading-relaxed line-clamp-2">
                        {section.subheadline || "Section copy..."}
                      </p>
                      {section.ctaText && (
                        <span
                          className="inline-block px-2.5 py-1 text-[9px] font-mono font-bold uppercase text-white"
                          style={{ backgroundColor: accentColor }}
                        >
                          {section.ctaText} ↗
                        </span>
                      )}
                    </div>
                  )}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

