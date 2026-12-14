"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { PageContentSection, ProjectItem } from "@/lib/cms/types";
import CustomInputField from "@/components/ui/CustomInputField";
import CustomSelect from "@/components/ui/CustomSelect";
import StudioFileUpload from "@/components/ui/StudioFileUpload";
import StudioActionButton from "@/components/ui/StudioActionButton";
import { useConfirm } from "@/components/ui/StudioToast";
import Button from "@/components/ui/Button";

interface SectionItemsCrudProps {
  slug: string;
  section: PageContentSection;
  onUpdateSection: (secId: string, field: keyof PageContentSection, value: any) => void;
  projects?: ProjectItem[];
  isLight: boolean;
}

export default function SectionItemsCrud({
  slug,
  section,
  onUpdateSection,
  projects = [],
  isLight,
}: SectionItemsCrudProps) {
  const router = useRouter();
  const confirm = useConfirm();

  const isClients = slug === "home" && section.id === "clients";
  const isServices =
    (slug === "home" && section.id === "services") ||
    (slug === "services" && section.id === "services-hero");
  const isIndustries = slug === "industries" && section.id === "industries-hero";

  const [liveProjects, setLiveProjects] = React.useState<ProjectItem[]>(projects);

  React.useEffect(() => {
    if (projects.length > 0) setLiveProjects(projects);
  }, [projects]);

  React.useEffect(() => {
    if (!isClients) return;
    fetch("/api/cms/projects", { cache: "no-store" })
      .then((res) => res.json())
      .then((res) => {
        if (res?.success && Array.isArray(res.projects)) {
          setLiveProjects(res.projects);
        }
      })
      .catch(() => {});
  }, [isClients]);

  if (!isClients && !isServices && !isIndustries) return null;

  const boxCls = isLight
    ? "bg-neutral-50 border-neutral-200"
    : "bg-[#050507] border-neutral-800";
  const borderCls = isLight ? "border-neutral-200" : "border-neutral-800";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";

  if (isClients) {
    const clients: any[] = Array.isArray(section.clients) ? section.clients : [];
    return (
      <div className={`pt-4 border-t ${borderCls}`}>
        <div className={`p-4 border flex flex-wrap items-center justify-between gap-3 ${boxCls}`}>
          <div>
            <h4 className={`text-xs font-mono uppercase tracking-widest font-bold ${textHeading}`}>
              Client Reviews ({clients.length})
            </h4>
            <p className={`text-[11px] font-mono ${textSub}`}>
              Managed under Global Content → Clients (one client can have multiple projects &amp; reviews).
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant={isLight ? "outline" : "white"}
            onClick={() => router.push("/admin/global/clients")}
            className="!px-4 !py-2 text-[11px]"
          >
            <span>Manage Clients →</span>
          </Button>
        </div>
      </div>
    );
  }

  if (isServices) {
    const items: any[] = Array.isArray(section.items) ? section.items : [];

    const addService = () => {
      const nextNum = String(items.length + 1).padStart(2, "0");
      const next = [
        ...items,
        {
          id: `svc-${Date.now()}`,
          number: nextNum,
          total: String(items.length + 1).padStart(2, "0"),
          title: "New Service",
          subtitle: "CREATIVE ENGINEERING",
          tagline: "Real-time digital craft",
          description: "High-performance engineering and 3D interactive web systems.",
          image: "/favicon.svg",
          ctaText: "Explore Service",
          ctaHref: "/services",
        },
      ];
      onUpdateSection(section.id, "items", next);
    };

    const updateService = (idx: number, key: string, val: string) => {
      const next = items.map((s, i) => (i === idx ? { ...s, [key]: val } : s));
      onUpdateSection(section.id, "items", next);
    };

    const removeService = async (idx: number) => {
      const ok = await confirm({
        title: "Delete Service?",
        message: `Remove "${items[idx]?.title || "this service"}"?`,
        confirmLabel: "Delete",
        cancelLabel: "Cancel",
      });
      if (!ok) return;
      onUpdateSection(
        section.id,
        "items",
        items.filter((_, i) => i !== idx)
      );
    };

    return (
      <div className={`pt-4 border-t space-y-4 ${borderCls}`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h4 className={`text-xs font-mono uppercase tracking-widest font-bold ${textHeading}`}>
              Services List ({items.length})
            </h4>
            <p className={`text-[11px] font-mono ${textSub}`}>
              Powers the live Services showcase on the website.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant={isLight ? "outline" : "white"}
            onClick={addService}
            className="!px-3 !py-1.5 text-[11px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Service</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((svc, idx) => (
            <div key={svc.id || idx} className={`p-4 border space-y-3 ${boxCls}`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase text-[#ED3327] font-bold">
                  SERVICE #{idx + 1}
                </span>
                <StudioActionButton
                  action="delete"
                  size="sm"
                  isDark={!isLight}
                  onClick={() => removeService(idx)}
                  title="Remove Service"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <CustomInputField
                  label="Service Title"
                  name={`s-title-${idx}`}
                  value={svc.title || ""}
                  onChange={(e) => updateService(idx, "title", e.target.value)}
                  isDark={!isLight}
                />
                <CustomInputField
                  label="Subtitle / Tagline"
                  name={`s-sub-${idx}`}
                  value={svc.subtitle || svc.tagline || ""}
                  onChange={(e) => updateService(idx, "subtitle", e.target.value)}
                  isDark={!isLight}
                />
                <CustomInputField
                  label="CTA Label"
                  name={`s-cta-${idx}`}
                  value={svc.ctaText || ""}
                  onChange={(e) => updateService(idx, "ctaText", e.target.value)}
                  isDark={!isLight}
                />
                <CustomInputField
                  label="CTA Route"
                  name={`s-href-${idx}`}
                  value={svc.ctaHref || ""}
                  onChange={(e) => updateService(idx, "ctaHref", e.target.value)}
                  isDark={!isLight}
                />
              </div>

              <CustomInputField
                label="Description"
                name={`s-desc-${idx}`}
                multiline
                rows={2}
                value={svc.description || ""}
                onChange={(e) => updateService(idx, "description", e.target.value)}
                isDark={!isLight}
              />

              <StudioFileUpload
                variant="dropzone"
                label="Service Visual"
                recommendedDimensions="1200 × 800 px (3:2)"
                maxSizeLabel="PNG, JPG, WEBP · Max 2 MB"
                previewAspect="16/10"
                value={svc.image || ""}
                onChange={(dataUrl) => updateService(idx, "image", dataUrl)}
                onClear={() => updateService(idx, "image", "")}
                isDark={!isLight}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Industries / Sectors CRUD
  const sectors: any[] = Array.isArray(section.sectors) ? section.sectors : [];

  const addSector = () => {
    const next = [
      ...sectors,
      {
        id: `ind-${Date.now()}`,
        code: `SEC-0${sectors.length + 1}`,
        name: "New Industry Sector",
        headline: "Spatial 3D & software architecture",
        description: "Built for high-velocity engineering teams.",
        ctaText: "Explore Sector",
        ctaLink: "/contact",
      },
    ];
    onUpdateSection(section.id, "sectors", next);
  };

  const updateSector = (idx: number, key: string, val: string) => {
    const next = sectors.map((s, i) => (i === idx ? { ...s, [key]: val } : s));
    onUpdateSection(section.id, "sectors", next);
  };

  const removeSector = async (idx: number) => {
    const ok = await confirm({
      title: "Delete Industry Sector?",
      message: `Remove "${sectors[idx]?.name || "this sector"}"?`,
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });
    if (!ok) return;
    onUpdateSection(
      section.id,
      "sectors",
      sectors.filter((_, i) => i !== idx)
    );
  };

  return (
    <div className={`pt-4 border-t space-y-4 ${borderCls}`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h4 className={`text-xs font-mono uppercase tracking-widest font-bold ${textHeading}`}>
            Industries & Sectors ({sectors.length})
          </h4>
          <p className={`text-[11px] font-mono ${textSub}`}>
            Shown on the public /industries page.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant={isLight ? "outline" : "white"}
          onClick={addSector}
          className="!px-3 !py-1.5 text-[11px]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Industry</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sectors.map((sec, idx) => (
          <div key={sec.id || idx} className={`p-4 border space-y-3 ${boxCls}`}>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-[#ED3327] font-bold">
                SECTOR #{idx + 1}
              </span>
              <StudioActionButton
                action="delete"
                size="sm"
                isDark={!isLight}
                onClick={() => removeSector(idx)}
                title="Remove Industry"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CustomInputField
                label="Industry Name"
                name={`i-name-${idx}`}
                value={sec.name || ""}
                onChange={(e) => updateSector(idx, "name", e.target.value)}
                isDark={!isLight}
              />
              <CustomInputField
                label="Code"
                name={`i-code-${idx}`}
                value={sec.code || ""}
                onChange={(e) => updateSector(idx, "code", e.target.value)}
                isDark={!isLight}
              />
              <CustomInputField
                label="Headline"
                name={`i-head-${idx}`}
                value={sec.headline || ""}
                onChange={(e) => updateSector(idx, "headline", e.target.value)}
                isDark={!isLight}
              />
              <CustomInputField
                label="CTA Route"
                name={`i-link-${idx}`}
                value={sec.ctaLink || ""}
                onChange={(e) => updateSector(idx, "ctaLink", e.target.value)}
                isDark={!isLight}
              />
            </div>

            <CustomInputField
              label="Description"
              name={`i-desc-${idx}`}
              multiline
              rows={2}
              value={sec.description || ""}
              onChange={(e) => updateSector(idx, "description", e.target.value)}
              isDark={!isLight}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
