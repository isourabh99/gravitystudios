"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  ChevronRight,
  ExternalLink,
  ArrowLeft,
  Save,
  Check,
  Briefcase,
  Building2,
} from "lucide-react";
import { GlobalServiceItem, GlobalIndustryItem } from "@/lib/cms/types";
import {
  saveGlobalServiceAction,
  deleteGlobalServiceAction,
  saveGlobalIndustryAction,
  deleteGlobalIndustryAction,
} from "@/app/admin/actions";
import CustomInputField from "@/components/ui/CustomInputField";
import StudioFileUpload from "@/components/ui/StudioFileUpload";
import StudioActionButton from "@/components/ui/StudioActionButton";
import Button from "@/components/ui/Button";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { useConfirm, useStudioToast } from "@/components/ui/StudioToast";

type CatalogItem = GlobalServiceItem | GlobalIndustryItem;

interface GlobalCatalogManagerClientProps {
  kind: "service" | "industry";
  initialItems: CatalogItem[];
  mode?: "list" | "create" | "edit";
  initialEditItem?: CatalogItem | null;
  accentColor?: string;
}

export default function GlobalCatalogManagerClient({
  kind,
  initialItems,
  mode = "list",
  initialEditItem = null,
  accentColor = "#ED3327",
}: GlobalCatalogManagerClientProps) {
  const router = useRouter();
  const { isLight } = useAdminTheme();
  const { showToast } = useStudioToast();
  const confirm = useConfirm();
  const [isPending, startTransition] = useTransition();

  const isService = kind === "service";
  const singularLabel = isService ? "Service" : "Industry";
  const pluralLabel = isService ? "Services" : "Industries";
  const baseAdminRoute = isService ? "/admin/global/services" : "/admin/global/industries";
  const liveHref = isService ? "/services" : "/industries";

  const [items, setItems] = useState<CatalogItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const createEmpty = (): CatalogItem => {
    const num = String(initialItems.length + 1).padStart(2, "0");
    if (isService) {
      return {
        id: "",
        number: num,
        title: "",
        subtitle: "",
        category: "Engineering",
        tagline: "",
        description: "",
        imageUrl: "",
        imageAlt: "",
        accentColor,
        overview: "",
        challenge: "",
        solution: "",
        deliverables: [],
        technologies: [],
        results: [],
        domain: "",
        timeline: "4–8 Weeks",
        year: "2026",
        serviceType: "Digital Product",
        published: true,
        orderIndex: initialItems.length,
      } satisfies GlobalServiceItem;
    }
    return {
      id: "",
      number: num,
      title: "",
      category: "Sector",
      tagline: "",
      description: "",
      imageUrl: "",
      imageAlt: "",
      accentColor,
      link: "/industries",
      overview: "",
      challenge: "",
      solution: "",
      deliverables: [],
      technologies: [],
      results: [],
      domain: "",
      location: "Global",
      year: "2026",
      sectorType: "Enterprise",
      published: true,
      orderIndex: initialItems.length,
    } satisfies GlobalIndustryItem;
  };
  const [editing, setEditing] = useState<CatalogItem | null>(() =>
    mode === "create" ? createEmpty() : mode === "edit" ? initialEditItem : null
  );

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-[#1C1C20] text-white";
  const borderSep = isLight ? "border-neutral-200" : "border-neutral-800";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";
  const rowHover = isLight ? "hover:bg-neutral-50" : "hover:bg-[#111115]";

  const filtered = items.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.tagline.toLowerCase().includes(q)
    );
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) {
      showToast({ type: "error", message: `${singularLabel} title is required.` });
      return;
    }

    startTransition(async () => {
      try {
        const res = isService
          ? await saveGlobalServiceAction(editing as GlobalServiceItem)
          : await saveGlobalIndustryAction(editing as GlobalIndustryItem);

        if (res.success && res.data) {
          const savedItem = res.data;
          setItems((prev) => {
            const exists = prev.some((x) => x.id === savedItem.id);
            return exists
              ? prev.map((x) => (x.id === savedItem.id ? savedItem : x))
              : [...prev, savedItem];
          });
          showToast({ type: "success", message: `${singularLabel} "${savedItem.title}" saved!` });
          router.push(baseAdminRoute);
          router.refresh();
        } else {
          showToast({ type: "error", message: res.error || `Failed to save ${singularLabel}.` });
        }
      } catch (err: unknown) {
        showToast({
          type: "error",
          message: err instanceof Error ? err.message : `Failed to save ${singularLabel}.`,
        });
      }
    });
  };

  const handleDelete = async (item: CatalogItem) => {
    const ok = await confirm({
      title: `Delete ${singularLabel}`,
      message: `Are you sure you want to delete "${item.title}"? It will be removed from the live website.`,
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = isService
        ? await deleteGlobalServiceAction(item.id)
        : await deleteGlobalIndustryAction(item.id);
      if (res.success) {
        setItems((prev) => prev.filter((x) => x.id !== item.id));
        showToast({ type: "success", message: `${singularLabel} deleted.` });
        router.refresh();
      } else {
        showToast({ type: "error", message: res.error || `Failed to delete ${singularLabel}.` });
      }
    });
  };

  // =========================================================================
  // EDITOR VIEW
  // =========================================================================
  if (editing) {
    const isSvcEdit = isService;
    const svc = editing as GlobalServiceItem;
    const ind = editing as GlobalIndustryItem;

    return (
      <form onSubmit={handleSave} className="space-y-6 pb-16">
        <div className={`flex flex-nowrap items-center justify-between gap-2 pb-4 border-b ${borderSep}`}>
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className={`flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider shrink-0 ${textSub}`}>
              <span>Global Content</span>
              <ChevronRight className="w-3 h-3 text-neutral-500" />
              <span className={`font-bold ${textHeading}`}>{pluralLabel}</span>
            </div>
            <span className={`h-3.5 w-px hidden sm:inline-block shrink-0 ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />
            <h1 className={`text-sm sm:text-base font-bold font-mg12-bold tracking-tight truncate ${textHeading}`}>
              <ScrambleText text={editing.id ? `Edit ${singularLabel}` : `New ${singularLabel}`} />
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              size="sm"
              variant={isLight ? "outline" : "ghost"}
              onClick={() => (mode === "list" ? setEditing(null) : router.push(baseAdminRoute))}
              className="!px-3 !py-1.5 text-[11px] whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </Button>
            <Button
              type="submit"
              size="sm"
              variant={isLight ? "outline" : "white"}
              disabled={isPending}
              className="!px-3.5 !py-1.5 text-[11px] whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isPending ? "Saving..." : `Save ${singularLabel}`}</span>
            </Button>
          </div>
        </div>

        {/* 01 // CORE IDENTITY */}
        <div className={`p-5 border space-y-5 ${cardCls}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#ED3327]">
              01 // CORE {singularLabel.toUpperCase()} IDENTITY
            </span>
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={editing.published !== false}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="sr-only"
              />
              <span
                className={`w-4 h-4 flex items-center justify-center border transition-colors ${
                  editing.published !== false
                    ? "bg-[#ED3327] border-[#ED3327] text-white"
                    : isLight
                    ? "border-neutral-300 bg-white"
                    : "border-neutral-700 bg-black"
                }`}
              >
                {editing.published !== false && <Check className="w-3 h-3" />}
              </span>
              <span className={`text-xs font-mono ${textHeading}`}>Published on Website</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CustomInputField
              label={`${singularLabel} Title`}
              name="title"
              placeholder={isSvcEdit ? "e.g. Interactive 3D & WebGL" : "e.g. Robotics & Autonomous Systems"}
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="Category / Sector Tag"
              name="category"
              placeholder={isSvcEdit ? "e.g. Spatial Engineering" : "e.g. DeepTech"}
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="Display Number"
              name="number"
              placeholder="01"
              value={editing.number}
              onChange={(e) => setEditing({ ...editing, number: e.target.value })}
              isDark={!isLight}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {isSvcEdit ? (
              <CustomInputField
                label="Subtitle / HUD Badge"
                name="subtitle"
                placeholder="e.g. Real-Time 60FPS WebGL"
                value={svc.subtitle}
                onChange={(e) => setEditing({ ...svc, subtitle: e.target.value })}
                isDark={!isLight}
              />
            ) : (
              <CustomInputField
                label="Location / Scope"
                name="location"
                placeholder="e.g. Global / San Francisco"
                value={ind.location || ""}
                onChange={(e) => setEditing({ ...ind, location: e.target.value })}
                isDark={!isLight}
              />
            )}
            <CustomInputField
              label="Tagline"
              name="tagline"
              placeholder="Short impactful one-line summary..."
              value={editing.tagline}
              onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
              isDark={!isLight}
            />
          </div>

          <CustomInputField
            label="Short Description"
            name="description"
            type="textarea"
            rows={2}
            placeholder="Concise summary shown on cards and listings..."
            value={editing.description}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            isDark={!isLight}
          />
        </div>

        {/* 02 // SHOWCASE IMAGE */}
        <div className={`p-5 border space-y-4 ${cardCls}`}>
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#ED3327]">
            02 // SHOWCASE MEDIA
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            <StudioFileUpload
              variant="dropzone"
              label={`Upload ${singularLabel} Image`}
              hint="PNG, JPG, WEBP"
              recommendedDimensions="1600 × 1000 px (16:10)"
              maxSizeLabel="Max 2 MB"
              previewAspect="16/10"
              mediaType="image"
              value={editing.imageUrl}
              onChange={(url) => setEditing({ ...editing, imageUrl: url })}
              onClear={() => setEditing({ ...editing, imageUrl: "" })}
              isDark={!isLight}
            />
            <div className="space-y-4">
              <CustomInputField
                label="Or Image URL"
                name="imageUrl"
                placeholder="/images/services/3d-webgl.jpg or https://..."
                value={editing.imageUrl}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                isDark={!isLight}
              />
              <CustomInputField
                label="Domain / Focus Area"
                name="domain"
                placeholder={isSvcEdit ? "e.g. WebGL / Design Systems" : "e.g. Autonomous Robotics"}
                value={editing.domain || ""}
                onChange={(e) => setEditing({ ...editing, domain: e.target.value })}
                isDark={!isLight}
              />
              <CustomInputField
                label="Year"
                name="year"
                placeholder="2026"
                value={editing.year || ""}
                onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                isDark={!isLight}
              />
            </div>
          </div>
        </div>

        {/* 03 // DOSSIER & TECHNICAL DETAILS */}
        <div className={`p-5 border space-y-4 ${cardCls}`}>
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#ED3327]">
            03 // DOSSIER &amp; CAPABILITIES
          </span>
          <CustomInputField
            label="Overview"
            name="overview"
            type="textarea"
            rows={3}
            placeholder="Detailed overview displayed inside the detail drawer..."
            value={editing.overview}
            onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
            isDark={!isLight}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CustomInputField
              label="Challenge"
              name="challenge"
              type="textarea"
              rows={3}
              placeholder="Core technical or market challenge..."
              value={editing.challenge}
              onChange={(e) => setEditing({ ...editing, challenge: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="Solution"
              name="solution"
              type="textarea"
              rows={3}
              placeholder="How Gravity Studios engineers the solution..."
              value={editing.solution}
              onChange={(e) => setEditing({ ...editing, solution: e.target.value })}
              isDark={!isLight}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CustomInputField
              label="Deliverables (comma-separated)"
              name="deliverables"
              placeholder="3D Configurator, Design System, Telemetry UI"
              value={(editing.deliverables || []).join(", ")}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  deliverables: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              isDark={!isLight}
            />
            <CustomInputField
              label="Technologies (comma-separated)"
              name="technologies"
              placeholder="Next.js, Three.js, WebGL, TypeScript"
              value={(editing.technologies || []).join(", ")}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  technologies: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              isDark={!isLight}
            />
          </div>
        </div>
      </form>
    );
  }

  // =========================================================================
  // LIST / TABLE VIEW
  // =========================================================================
  return (
    <div className="space-y-4 pb-10">
      <div className={`flex flex-nowrap items-center justify-between gap-2 pb-3 border-b ${borderSep}`}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className={`flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider shrink-0 ${textSub}`}>
            <span>Global Content</span>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span className={`font-bold ${textHeading}`}>{pluralLabel}</span>
          </div>
          <span className={`h-3.5 w-px hidden sm:inline-block shrink-0 ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />
          <h1 className={`text-sm sm:text-base font-bold font-mg12-bold tracking-tight truncate ${textHeading}`}>
            <ScrambleText text={`${pluralLabel} (${items.length})`} />
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            size="sm"
            variant={isLight ? "outline" : "ghost"}
            onClick={() => window.open(liveHref, "_blank")}
            className="!px-2.5 sm:!px-3.5 !py-1.5 text-[11px] whitespace-nowrap"
          >
            <span className="hidden sm:inline">Live View</span>
            <ExternalLink className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={isLight ? "outline" : "white"}
            onClick={() => router.push(`${baseAdminRoute}/new`)}
            className="!px-3 !py-1.5 text-[11px] whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add {singularLabel}</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className={`p-3 border ${cardCls}`}>
        <CustomInputField
          label={`Search ${pluralLabel}`}
          name="search"
          placeholder={`Search by ${singularLabel.toLowerCase()} title, category, or tagline...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          isDark={!isLight}
        />
      </div>

      {/* Table */}
      <div className={`border overflow-hidden ${cardCls}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[10px] font-mono uppercase tracking-wider ${borderSep} ${textSub}`}>
                <th className="py-2.5 px-3 w-12">#</th>
                <th className="py-2.5 px-3">{singularLabel}</th>
                <th className="py-2.5 px-3 hidden sm:table-cell">Category</th>
                <th className="py-2.5 px-3 hidden md:table-cell">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${borderSep}`}>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className={`py-10 px-4 text-center text-xs font-mono ${textSub}`}>
                    <div className="flex flex-col items-center gap-2">
                      {isService ? (
                        <Briefcase className="w-6 h-6 opacity-40" />
                      ) : (
                        <Building2 className="w-6 h-6 opacity-40" />
                      )}
                      <span>
                        No {pluralLabel.toLowerCase()} posted yet. Click &ldquo;Add {singularLabel}&rdquo; to publish to the website.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr key={item.id || idx} className={`transition-colors ${rowHover}`}>
                    <td className="py-2.5 px-3 text-xs font-mono font-bold text-[#ED3327]">
                      {item.number || String(idx + 1).padStart(2, "0")}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-10 h-7 object-cover border border-neutral-500/20 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-7 border border-neutral-500/20 bg-neutral-500/10 flex items-center justify-center shrink-0">
                            {isService ? <Briefcase className="w-3.5 h-3.5 opacity-50" /> : <Building2 className="w-3.5 h-3.5 opacity-50" />}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className={`font-mg12-bold text-xs sm:text-sm truncate ${textHeading}`}>
                            {item.title}
                          </div>
                          {item.tagline && (
                            <div className={`text-[10px] font-mono truncate max-w-xs ${textSub}`}>
                              {item.tagline}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className={`py-2.5 px-3 text-xs font-mono hidden sm:table-cell ${textSub}`}>
                      {item.category}
                    </td>
                    <td className="py-2.5 px-3 hidden md:table-cell">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-mono uppercase border ${
                          item.published !== false
                            ? "border-emerald-500/40 text-emerald-500"
                            : "border-neutral-500/40 text-neutral-400"
                        }`}
                      >
                        {item.published !== false ? "Published" : "Hidden"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <StudioActionButton
                          action="view"
                          href={liveHref}
                          target="_blank"
                          size="sm"
                          isDark={!isLight}
                          title={`View on ${liveHref}`}
                        />
                        <StudioActionButton
                          action="edit"
                          size="sm"
                          isDark={!isLight}
                          onClick={() => router.push(`${baseAdminRoute}/${item.id}`)}
                          title={`Edit ${singularLabel}`}
                        />
                        <StudioActionButton
                          action="delete"
                          size="sm"
                          isDark={!isLight}
                          disabled={isPending}
                          onClick={() => handleDelete(item)}
                          title={`Delete ${singularLabel}`}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
