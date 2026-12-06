"use client";

import React, { useState, useTransition } from "react";
import {
  FileText,
  Save,
  Check,
  Eye,
  EyeOff,
  Layers,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { PageContentConfig, PageContentSection } from "@/lib/cms/types";
import { updatePagesAction } from "@/app/admin/actions";
import CustomInputField from "@/components/ui/CustomInputField";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";

interface PagesManagerClientProps {
  initialPages: Record<string, PageContentConfig>;
  accentColor?: string;
}

export default function PagesManagerClient({
  initialPages,
  accentColor = "#ED3327",
}: PagesManagerClientProps) {
  const { isLight } = useAdminTheme();
  const [pages, setPages] = useState<Record<string, PageContentConfig>>(initialPages);
  const [selectedSlug, setSelectedSlug] = useState<string>("home");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-neutral-800/80 text-white";
  const subCardCls = isLight
    ? "bg-neutral-50/90 border-neutral-200"
    : "bg-black border-neutral-800/80";
  const borderSep = isLight ? "border-neutral-200" : "border-neutral-900";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";

  const currentPage = pages[selectedSlug] || {
    slug: selectedSlug,
    title: selectedSlug.toUpperCase(),
    sections: [],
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
      [selectedSlug]: {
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
        setToastMessage("Page structure & section copy saved successfully!");
        setTimeout(() => setToastMessage(null), 4000);
      } else {
        setToastMessage(`Error: ${res.error}`);
      }
    });
  };

  return (
    <div className="space-y-8 select-none">
      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b ${borderSep}`}>
        <div>
          <h1 className={`text-xl sm:text-2xl font-bold font-mg12-bold tracking-tight ${textHeading}`}>
            Website Structure & Page Content Manager
          </h1>
          <p className={`text-xs font-mono mt-1 ${textSub}`}>
            Edit headlines, hero banners, badges, and section visibility across core portfolio pages
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isPending}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-none font-mono text-xs font-bold transition-all cursor-pointer self-start sm:self-auto ${
            isLight
              ? "bg-neutral-100 border border-neutral-300 text-neutral-900 hover:bg-neutral-200"
              : "bg-white text-black hover:bg-neutral-200 shadow-[0_0_20px_rgba(255,255,255,0.15)]"
          }`}
        >
          <Save className="w-3.5 h-3.5" />
          <span>{isPending ? "SAVING..." : "SAVE PAGE CONTENT"}</span>
        </button>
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

      {/* Grid: Left Page Selector, Right Section Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Page Selector (3 cols) */}
        <div className="lg:col-span-3 space-y-2">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-500 block px-2">
            CORE PAGES
          </span>
          {[
            { slug: "home", label: "Home Page (/)" },
            { slug: "projects", label: "Projects Index (/projects)" },
          ].map((item) => (
            <button
              key={item.slug}
              onClick={() => setSelectedSlug(item.slug)}
              className={`w-full text-left px-3.5 py-3 rounded-none font-mono text-xs transition-all cursor-pointer flex items-center justify-between ${
                selectedSlug === item.slug
                  ? isLight
                    ? "bg-white border border-neutral-300 text-neutral-900 font-bold shadow-xs"
                    : "bg-neutral-900 border border-neutral-800 text-white font-bold"
                  : isLight
                  ? "text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-950"
              }`}
            >
              <span>{item.label}</span>
              <span
                className="w-2 h-2 rounded-none"
                style={{ backgroundColor: selectedSlug === item.slug ? accentColor : isLight ? "#D4D4D4" : "#333333" }}
              />
            </button>
          ))}
        </div>

        {/* Section List (9 cols) */}
        <div className="lg:col-span-9 space-y-6">
          <div className={`p-6 rounded-none border space-y-6 ${cardCls}`}>
            <div className={`flex items-center justify-between pb-3 border-b ${borderSep}`}>
              <div>
                <h3 className={`text-sm font-bold font-mg12-bold uppercase ${textHeading}`}>
                  {selectedSlug} Section Hierarchy
                </h3>
                <p className={`text-[11px] font-mono ${textSub}`}>
                  Configure editorial text blocks and section call-to-actions
                </p>
              </div>

              <a
                href={selectedSlug === "home" ? "/" : `/${selectedSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-1.5 text-xs font-mono ${isLight ? "text-neutral-600 hover:text-black" : "text-neutral-400 hover:text-white"}`}
              >
                <span>Preview Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="space-y-6">
              {currentPage.sections?.map((section) => (
                <div
                  key={section.id}
                  className={`p-5 rounded-none border space-y-4 ${subCardCls}`}
                >
                  <div className={`flex items-center justify-between pb-2 border-b ${borderSep}`}>
                    <span className={`font-mono text-xs font-bold uppercase tracking-wider ${textHeading}`}>
                      {section.title}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleUpdateSection(section.id, "visible", !section.visible)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-none text-[11px] font-mono transition-colors ${
                        section.visible
                          ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                          : isLight
                          ? "bg-neutral-100 text-neutral-500 border border-neutral-300"
                          : "bg-neutral-900 text-neutral-500 border border-neutral-800"
                      }`}
                    >
                      {section.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{section.visible ? "VISIBLE" : "HIDDEN"}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <CustomInputField
                      label="Section Badge / Eyebrow Text"
                      name={`badge-${section.id}`}
                      value={section.badge || ""}
                      onChange={(e) => handleUpdateSection(section.id, "badge", e.target.value)}
                      isDark={!isLight}
                    />
                    <CustomInputField
                      label="CTA Button Text"
                      name={`cta-${section.id}`}
                      value={section.ctaText || ""}
                      onChange={(e) => handleUpdateSection(section.id, "ctaText", e.target.value)}
                      isDark={!isLight}
                    />
                  </div>

                  <CustomInputField
                    label="Primary Headline"
                    name={`headline-${section.id}`}
                    value={section.headline}
                    onChange={(e) => handleUpdateSection(section.id, "headline", e.target.value)}
                    isDark={!isLight}
                  />

                  <CustomInputField
                    label="Subheadline & Description"
                    name={`subheadline-${section.id}`}
                    multiline
                    rows={2}
                    value={section.subheadline}
                    onChange={(e) =>
                      handleUpdateSection(section.id, "subheadline", e.target.value)
                    }
                    isDark={!isLight}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
