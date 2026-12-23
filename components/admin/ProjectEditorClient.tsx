"use client";

import React, { useState, useTransition, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Plus,
  Video,
  Image as ImageIcon,
  Save,
  X,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { ProjectItem, ClientRecord } from "@/lib/cms/types";
import { saveProjectAction } from "@/app/admin/actions";
import CustomInputField from "@/components/ui/CustomInputField";
import CustomSelect from "@/components/ui/CustomSelect";
import StudioFileUpload from "@/components/ui/StudioFileUpload";
import StudioActionButton from "@/components/ui/StudioActionButton";
import Button from "@/components/ui/Button";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { useStudioToast } from "@/components/ui/StudioToast";

interface TestimonialInit {
  id?: string;
  name?: string;
  role?: string;
  linkedIn?: string;
  quote?: string;
  image?: string;
  showOnHome?: boolean;
}

interface ProjectEditorClientProps {
  mode: "create" | "edit";
  initialProject?: ProjectItem;
  initialTestimonial?: TestimonialInit | null;
  clientsList?: ClientRecord[];
  existingCategories?: string[];
  existingIndustries?: string[];
  defaultClientId?: string;
  nextNumber?: string;
  nextOrderIndex?: number;
  accentColor?: string;
}

const CATEGORIES = [
  "Interactive 3D",
  "WebGL Flagship",
  "Enterprise SaaS",
  "Enterprise CRM",
  "D2C E-Commerce",
  "Brand & Motion",
  "AI Platform",
  "Fintech",
];

const INDUSTRIES = [
  "Technology",
  "Robotics",
  "Fintech",
  "Healthcare",
  "Travel & Mobility",
  "E-Commerce",
  "SaaS",
  "Real Estate",
  "Creative Studio",
  "Other",
];

function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function ProjectEditorClient({
  mode,
  initialProject,
  initialTestimonial,
  clientsList = [],
  existingCategories = [],
  existingIndustries = [],
  defaultClientId = "",
  nextNumber = "01",
  nextOrderIndex = 0,
  accentColor = "#ED3327",
}: ProjectEditorClientProps) {
  const router = useRouter();
  const { isLight } = useAdminTheme();
  const { showToast } = useStudioToast();
  const [isPending, startTransition] = useTransition();
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [techInput, setTechInput] = useState("");
  const [customCategories, setCustomCategories] = useState<string[]>(() =>
    Array.from(new Set([...CATEGORIES, ...existingCategories]))
  );
  const [customIndustries, setCustomIndustries] = useState<string[]>(() =>
    Array.from(new Set([...INDUSTRIES, ...existingIndustries]))
  );
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [isCustomIndustry, setIsCustomIndustry] = useState(false);

  useEffect(() => {
    try {
      const savedCats = JSON.parse(localStorage.getItem("gravity_custom_categories") || "[]");
      if (Array.isArray(savedCats) && savedCats.length > 0) {
        setCustomCategories((prev) => Array.from(new Set([...prev, ...savedCats])));
      }
      const savedInds = JSON.parse(localStorage.getItem("gravity_custom_industries") || "[]");
      if (Array.isArray(savedInds) && savedInds.length > 0) {
        setCustomIndustries((prev) => Array.from(new Set([...prev, ...savedInds])));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const matchedDefaultClient = defaultClientId
    ? clientsList.find((c) => c.id === defaultClientId)
    : undefined;

  const [project, setProject] = useState<ProjectItem>(() => {
    if (initialProject) {
      return {
        ...initialProject,
        industry: initialProject.industry || "Technology",
        images: Array.isArray(initialProject.images) ? initialProject.images : [],
        deliverables: Array.isArray(initialProject.deliverables) ? initialProject.deliverables : [],
        technologies: Array.isArray(initialProject.technologies) ? initialProject.technologies : [],
        results: Array.isArray(initialProject.results) ? initialProject.results : [],
      };
    }
    return {
      id: `proj-${Date.now()}`,
      number: nextNumber,
      slug: "",
      title: "",
      clientId: matchedDefaultClient?.id || "",
      client: matchedDefaultClient ? matchedDefaultClient.name : "",
      category: "",
      industry: "",
      tagline: "",
      description: "",
      year: "",
      location: "",
      projectType: "",
      metaString: "",
      liveUrl: "",
      githubUrl: "",
      published: true,
      featured: false,
      orderIndex: nextOrderIndex,
      video: {
        id: `vid-${Date.now()}`,
        type: "video",
        src: "",
        poster: "",
        alt: "",
        caption: "",
      },
      images: [],
      overview: "",
      challenge: "",
      solution: "",
      deliverables: [],
      technologies: [],
      results: [],
    };
  });

  const [testimonialForm, setTestimonialForm] = useState<{
    enabled: boolean;
    name: string;
    role: string;
    linkedIn: string;
    quote: string;
    image: string;
    showOnHome: boolean;
  }>(() =>
    initialTestimonial
      ? {
          enabled: true,
          name: initialTestimonial.name || "",
          role: initialTestimonial.role || "",
          linkedIn: initialTestimonial.linkedIn || "",
          quote: initialTestimonial.quote || "",
          image: initialTestimonial.image || "",
          showOnHome: initialTestimonial.showOnHome !== false,
        }
      : {
          enabled: false,
          name: matchedDefaultClient?.name || initialProject?.client || "",
          role: matchedDefaultClient?.role || "",
          linkedIn: matchedDefaultClient?.linkedIn || "",
          quote: "",
          image: matchedDefaultClient?.avatarUrl || "",
          showOnHome: true,
        }
  );

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-[#1C1C20] text-white";
  const subCardCls = isLight
    ? "bg-neutral-50/90 border-neutral-200"
    : "bg-[#050507] border-neutral-800";
  const borderSep = isLight ? "border-neutral-200" : "border-neutral-800";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";

  const handleTitleChange = (val: string) => {
    setProject((prev) => {
      const nextSlug = !slugTouched ? slugifyTitle(val) : prev.slug;
      return {
        ...prev,
        title: val,
        slug: nextSlug,
      };
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const finalSlug = project.slug.trim() || slugifyTitle(project.title);
    if (!project.title.trim() || !finalSlug) {
      showToast({ type: "error", message: "Project Title & Slug are required." });
      return;
    }

    const catVal = (project.category || "").trim();
    const indVal = (project.industry || "").trim();

    if (catVal) {
      setCustomCategories((prev) => {
        const next = Array.from(new Set([...prev, catVal]));
        try {
          localStorage.setItem("gravity_custom_categories", JSON.stringify(next));
        } catch {}
        return next;
      });
    }
    if (indVal) {
      setCustomIndustries((prev) => {
        const next = Array.from(new Set([...prev, indVal]));
        try {
          localStorage.setItem("gravity_custom_industries", JSON.stringify(next));
        } catch {}
        return next;
      });
    }

    const payload: ProjectItem = {
      ...project,
      slug: finalSlug,
      projectType: catVal || project.projectType || "",
      metaString: `${(catVal || "CASE STUDY").toUpperCase()}${project.year ? ` · ${project.year}` : ""}`,
    };

    startTransition(async () => {
      try {
        const res = await saveProjectAction(
          payload,
          testimonialForm.enabled ? testimonialForm : undefined
        );
        if (res.success && res.data) {
          showToast({ type: "success", message: `Case Study "${res.data.title}" saved!` });
          router.push("/admin/projects");
          router.refresh();
        } else {
          showToast({ type: "error", message: res.error || "Failed to save case study." });
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to save case study.";
        showToast({
          type: "error",
          message:
            msg === "Failed to fetch"
              ? "Upload too large or server unreachable. Try a smaller file/URL or restart dev server."
              : msg,
        });
      }
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-16">
      {/* Top Header (Matches SinglePageEditorClient Layout, Back on Right) */}
      <div
        className={`flex flex-nowrap items-center justify-between gap-2 pb-4 border-b ${borderSep}`}
      >
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className={`flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider shrink-0 ${textSub}`}>
            <span>Projects</span>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span className={`font-bold ${textHeading}`}>
              {mode === "create" ? "New" : project.number}
            </span>
            <span className="hidden md:inline text-neutral-500 ml-1">
              (/projects/{project.slug || "new"})
            </span>
          </div>
          <span className={`h-3.5 w-px hidden sm:inline-block shrink-0 ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />
          <h1 className={`text-sm sm:text-base font-bold font-mg12-bold tracking-tight truncate ${textHeading}`}>
            <ScrambleText text={project.title || "New Case Study"} hoverColor={accentColor} />
          </h1>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {mode === "edit" && project.slug && (
            <Button
              href={`/projects/${project.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
              variant={isLight ? "outline" : "white"}
              title="Live View"
              className="!px-2.5 sm:!px-4 !py-2 text-[11px] whitespace-nowrap"
            >
              <span className="hidden sm:inline">Live View</span>
              <ExternalLink className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
            </Button>
          )}
          <Button
            type="submit"
            size="sm"
            variant="white-green"
            shape="square"
            disabled={isPending}
            title="Save Settings"
            className={`!px-2.5 sm:!px-4 !py-2 text-[11px] whitespace-nowrap ${
              isLight
                ? "!border-black hover:!border-emerald-600"
                : "!border-white hover:!border-emerald-500"
            }`}
          >
            <Save className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
            <span className="hidden sm:inline">{isPending ? "SAVING..." : "SAVE SETTINGS"}</span>
          </Button>
          <Button
            href="/admin/projects"
            size="sm"
            variant={isLight ? "outline" : "white"}
            title="Back to Projects"
            className="!px-2.5 sm:!px-3.5 !py-2 text-[11px] whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
            <span className="hidden sm:inline">Back</span>
          </Button>
        </div>
      </div>

      {/* 01 // Core Meta */}
      <section className={`p-5 sm:p-6 border space-y-5 ${cardCls}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-mono uppercase tracking-widest text-[#ED3327] font-bold">
            01 // Core Identity & Metadata
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <CustomInputField
            label="Project Title"
            name="title"
            required
            placeholder="e.g. Pravaah Logistics Platform"
            value={project.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            isDark={!isLight}
          />
          <CustomInputField
            label="Slug (Auto-Generated)"
            name="slug"
            required
            placeholder="pravaah-logistics-platform"
            value={project.slug}
            onChange={(e) => {
              setSlugTouched(true);
              setProject({
                ...project,
                slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
              });
            }}
            isDark={!isLight}
          />
          <CustomSelect
            label="Client"
            placeholder="+ New Client"
            options={[
              "+ New Client",
              ...clientsList.map((c) => c.name),
            ]}
            value={(() => {
              const matched = clientsList.find((c) => c.id === project.clientId);
              return matched ? matched.name : "+ New Client";
            })()}
            onChange={(val) => {
              if (val === "+ New Client") {
                setProject({ ...project, clientId: "", client: "" });
                return;
              }
              const matched = clientsList.find((c) => c.name === val);
              if (matched) {
                setProject({
                  ...project,
                  clientId: matched.id,
                  client: matched.name,
                });
                setTestimonialForm((prev) => ({
                  ...prev,
                  name: matched.name || prev.name || "",
                  role: matched.role || prev.role || "",
                  linkedIn: matched.linkedIn ?? prev.linkedIn ?? "",
                  image: matched.avatarUrl || prev.image || "",
                }));
              }
            }}
            isDark={!isLight}
          />
          {!project.clientId && (
            <CustomInputField
              label="Client Name"
              name="client"
              placeholder="e.g. Ritik Patel"
              value={project.client}
              onChange={(e) => setProject({ ...project, client: e.target.value })}
              isDark={!isLight}
            />
          )}
          <div className="space-y-2">
            <CustomSelect
              label="Category"
              placeholder="Select Category"
              options={[...customCategories, "+ Custom Category"]}
              value={
                isCustomCategory
                  ? "+ Custom Category"
                  : customCategories.includes(project.category)
                  ? project.category
                  : project.category
                  ? "+ Custom Category"
                  : ""
              }
              onChange={(val) => {
                if (val === "+ Custom Category") {
                  setIsCustomCategory(true);
                  setProject({ ...project, category: "", projectType: "" });
                } else {
                  setIsCustomCategory(false);
                  setProject({ ...project, category: val, projectType: val });
                }
              }}
              isDark={!isLight}
            />
            {(isCustomCategory ||
              (project.category && !customCategories.includes(project.category))) && (
              <CustomInputField
                label="Custom Category"
                name="customCategory"
                placeholder="e.g. Spatial Computing"
                value={project.category}
                onChange={(e) =>
                  setProject({ ...project, category: e.target.value, projectType: e.target.value })
                }
                isDark={!isLight}
              />
            )}
          </div>
          <div className="space-y-2">
            <CustomSelect
              label="Industry"
              placeholder="Select Industry"
              options={[...customIndustries, "+ Custom Industry"]}
              value={
                isCustomIndustry
                  ? "+ Custom Industry"
                  : customIndustries.includes(project.industry || "")
                  ? (project.industry as string)
                  : project.industry
                  ? "+ Custom Industry"
                  : ""
              }
              onChange={(val) => {
                if (val === "+ Custom Industry") {
                  setIsCustomIndustry(true);
                  setProject({ ...project, industry: "" });
                } else {
                  setIsCustomIndustry(false);
                  setProject({ ...project, industry: val });
                }
              }}
              isDark={!isLight}
            />
            {(isCustomIndustry ||
              (project.industry && !customIndustries.includes(project.industry))) && (
              <CustomInputField
                label="Custom Industry"
                name="customIndustry"
                placeholder="e.g. Logistics & Fleet"
                value={project.industry || ""}
                onChange={(e) => setProject({ ...project, industry: e.target.value })}
                isDark={!isLight}
              />
            )}
          </div>
          <CustomInputField
            label="Location"
            name="location"
            placeholder="e.g. Bengaluru, India"
            value={project.location}
            onChange={(e) => setProject({ ...project, location: e.target.value })}
            isDark={!isLight}
          />
          <CustomInputField
            label="Year"
            name="year"
            placeholder="e.g. 2026"
            value={project.year}
            onChange={(e) => setProject({ ...project, year: e.target.value })}
            isDark={!isLight}
          />
          <CustomInputField
            label="Live URL"
            name="liveUrl"
            placeholder="https://..."
            value={project.liveUrl || ""}
            onChange={(e) => setProject({ ...project, liveUrl: e.target.value })}
            isDark={!isLight}
          />
        </div>
      </section>

      {/* 02 // Case Study Narrative */}
      <section className={`p-5 sm:p-6 border space-y-4 ${cardCls}`}>
        <span className="text-xs font-mono uppercase tracking-widest text-[#ED3327] font-bold block">
          02 // Narrative & Approach
        </span>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CustomInputField
            label="Tagline"
            name="tagline"
            placeholder="Real-Time WebGL 3D Product Configurator & Enterprise Platform"
            value={project.tagline}
            onChange={(e) => setProject({ ...project, tagline: e.target.value })}
            isDark={!isLight}
          />
          <CustomInputField
            label="Short Description (Card Summary)"
            name="description"
            placeholder="Brief 1-line summary shown in project cards."
            value={project.description}
            onChange={(e) => setProject({ ...project, description: e.target.value })}
            isDark={!isLight}
          />
        </div>

        <CustomInputField
          label="Overview"
          name="overview"
          multiline
          rows={3}
          placeholder="We engineered a real-time 3D showcase and conversion platform..."
          value={project.overview}
          onChange={(e) => setProject({ ...project, overview: e.target.value })}
          isDark={!isLight}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CustomInputField
            label="Our Approach — Challenge"
            name="challenge"
            multiline
            rows={3}
            placeholder="What problem did the client face?"
            value={project.challenge}
            onChange={(e) => setProject({ ...project, challenge: e.target.value })}
            isDark={!isLight}
          />
          <CustomInputField
            label="Our Approach — Solution"
            name="solution"
            multiline
            rows={3}
            placeholder="How did Gravity Studios solve it?"
            value={project.solution}
            onChange={(e) => setProject({ ...project, solution: e.target.value })}
            isDark={!isLight}
          />
        </div>
      </section>

      {/* 03 // The Outcome, What You Get, Core Technologies */}
      <section className={`p-5 sm:p-6 border space-y-6 ${cardCls}`}>
        <span className="text-xs font-mono uppercase tracking-widest text-[#ED3327] font-bold block">
          03 // The Outcome, Deliverables & Tech Stack
        </span>

        {/* THE OUTCOME */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className={`text-xs font-mono uppercase tracking-wider font-bold ${textHeading}`}>
                The Outcome Metrics ({project.results.length})
              </h3>
              <p className={`text-[11px] font-mono ${textSub}`}>
                Displayed under &ldquo;THE OUTCOME&rdquo; in the Case Study drawer (e.g. +240%, 60 FPS).
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant={isLight ? "outline" : "white"}
              onClick={() =>
                setProject({
                  ...project,
                  results: [...project.results, { value: "", label: "" }],
                })
              }
              className="!px-3 !py-1.5 text-[11px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Metric</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {project.results.map((resItem, idx) => (
              <div key={idx} className={`p-3 border flex items-end gap-2 ${subCardCls}`}>
                <div className="w-28 shrink-0">
                  <CustomInputField
                    label="Value"
                    name={`res-val-${idx}`}
                    placeholder="+240%"
                    value={resItem.value}
                    onChange={(e) => {
                      const next = project.results.map((r, i) =>
                        i === idx ? { ...r, value: e.target.value } : r
                      );
                      setProject({ ...project, results: next });
                    }}
                    isDark={!isLight}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <CustomInputField
                    label="Label"
                    name={`res-lbl-${idx}`}
                    placeholder="QUALIFIED ENTERPRISE DEMO BOOKINGS"
                    value={resItem.label}
                    onChange={(e) => {
                      const next = project.results.map((r, i) =>
                        i === idx ? { ...r, label: e.target.value } : r
                      );
                      setProject({ ...project, results: next });
                    }}
                    isDark={!isLight}
                  />
                </div>
                <StudioActionButton
                  action="delete"
                  size="sm"
                  isDark={!isLight}
                  className="!h-[46px] !w-[46px] shrink-0"
                  onClick={() =>
                    setProject({
                      ...project,
                      results: project.results.filter((_, i) => i !== idx),
                    })
                  }
                  title="Remove Metric"
                />
              </div>
            ))}
          </div>
        </div>

        {/* WHAT YOU GET (DELIVERABLES) */}
        <div className={`pt-5 border-t space-y-3 ${borderSep}`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className={`text-xs font-mono uppercase tracking-wider font-bold ${textHeading}`}>
                What You Get — Deliverables ({project.deliverables.length})
              </h3>
              <p className={`text-[11px] font-mono ${textSub}`}>
                Displayed as arrow list items under &ldquo;WHAT YOU GET&rdquo;.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant={isLight ? "outline" : "white"}
              onClick={() =>
                setProject({
                  ...project,
                  deliverables: [...project.deliverables, ""],
                })
              }
              className="!px-3 !py-1.5 text-[11px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Deliverable</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {project.deliverables.map((item, idx) => (
              <div key={idx} className="flex items-end gap-2">
                <div className="flex-1">
                  <CustomInputField
                    label={`Deliverable #${idx + 1}`}
                    name={`deliv-${idx}`}
                    placeholder="e.g. 3D Hardware Inspector"
                    value={item}
                    onChange={(e) => {
                      const next = project.deliverables.map((d, i) =>
                        i === idx ? e.target.value : d
                      );
                      setProject({ ...project, deliverables: next });
                    }}
                    isDark={!isLight}
                  />
                </div>
                <StudioActionButton
                  action="delete"
                  size="sm"
                  isDark={!isLight}
                  className="!h-[46px] !w-[46px] shrink-0"
                  onClick={() =>
                    setProject({
                      ...project,
                      deliverables: project.deliverables.filter((_, i) => i !== idx),
                    })
                  }
                  title="Remove Deliverable"
                />
              </div>
            ))}
          </div>
        </div>

        {/* TECHNOLOGIES */}
        <div className={`pt-5 border-t space-y-3 ${borderSep}`}>
          <h3 className={`text-xs font-mono uppercase tracking-wider font-bold ${textHeading}`}>
            Core Technologies ({project.technologies.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {project.technologies.map((tech, idx) => (
              <span
                key={`${tech}-${idx}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-xs font-mono ${subCardCls}`}
              >
                <span>{tech}</span>
                <button
                  type="button"
                  onClick={() =>
                    setProject({
                      ...project,
                      technologies: project.technologies.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-neutral-400 hover:text-[#ED3327] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex items-end gap-2 max-w-md">
            <div
              className="flex-1"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  const trimmed = techInput.trim();
                  if (trimmed && !project.technologies.includes(trimmed)) {
                    setProject({
                      ...project,
                      technologies: [...project.technologies, trimmed],
                    });
                    setTechInput("");
                  }
                }
              }}
            >
              <CustomInputField
                label="Add Technology"
                name="tech-add"
                placeholder="e.g. WebGL, GSAP, Three.js"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                isDark={!isLight}
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant={isLight ? "outline" : "white"}
              onClick={() => {
                const trimmed = techInput.trim();
                if (trimmed && !project.technologies.includes(trimmed)) {
                  setProject({
                    ...project,
                    technologies: [...project.technologies, trimmed],
                  });
                  setTechInput("");
                }
              }}
              className="!h-[46px] !px-5 !py-0 text-xs shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </Button>
          </div>
        </div>
      </section>

      {/* 04 // Media Slides: 1 Video + Multiple Images */}
      <section className={`p-5 sm:p-6 border space-y-5 ${cardCls}`}>
        <span className="text-xs font-mono uppercase tracking-widest text-[#ED3327] font-bold block">
          04 // Media Slides (1 Project Video + Multiple Images)
        </span>

        {/* Project Video */}
        <div className={`p-4 border space-y-4 ${subCardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-[#ED3327]" />
              <span className={`text-xs font-mono uppercase tracking-wider font-bold ${textHeading}`}>
                Project Showcase Video (Slide #1)
              </span>
            </div>
            <span className={`text-[10px] font-mono ${textSub}`}>
              Web Slider Ratio: 16:10 · Recommended: 1600 × 1000 px · MP4/WebM (Max 25 MB)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <StudioFileUpload
              variant="dropzone"
              mediaType="video"
              accept="video/*"
              label="Upload Showcase Video"
              recommendedDimensions="1600 × 1000 px (16:10)"
              maxSizeLabel="MP4, WEBM · Max 25 MB"
              previewAspect="16/10"
              value={project.video?.src || ""}
              onChange={(dataUrl) =>
                setProject({
                  ...project,
                  video: {
                    ...(project.video || {
                      id: `vid-${Date.now()}`,
                      type: "video",
                      alt: "Demo",
                      caption: "SHOWCASE DEMO",
                    }),
                    src: dataUrl,
                  },
                })
              }
              onClear={() =>
                setProject({
                  ...project,
                  video: { ...project.video, src: "" },
                })
              }
              isDark={!isLight}
            />

            <StudioFileUpload
              variant="dropzone"
              label="Video Poster Thumbnail"
              recommendedDimensions="1600 × 1000 px (16:10)"
              maxSizeLabel="PNG, JPG, WEBP · Max 2 MB"
              previewAspect="16/10"
              value={project.video?.poster || ""}
              onChange={(dataUrl) =>
                setProject({
                  ...project,
                  video: {
                    ...(project.video || {
                      id: `vid-${Date.now()}`,
                      type: "video",
                      src: "",
                      alt: "Demo",
                      caption: "SHOWCASE DEMO",
                    }),
                    poster: dataUrl,
                  },
                })
              }
              onClear={() =>
                setProject({
                  ...project,
                  video: { ...project.video, poster: "" },
                })
              }
              isDark={!isLight}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CustomInputField
              label="Or Video URL (MP4 / WebM)"
              name="videoSrc"
              placeholder="https://.../showcase.mp4"
              value={project.video?.src || ""}
              onChange={(e) =>
                setProject({
                  ...project,
                  video: {
                    ...(project.video || {
                      id: `vid-${Date.now()}`,
                      type: "video",
                      alt: "Demo",
                      caption: "SHOWCASE DEMO",
                    }),
                    src: e.target.value,
                  },
                })
              }
              isDark={!isLight}
            />
            <CustomInputField
              label="Video Slide Caption"
              name="videoCaption"
              placeholder="SHOWCASE DEMO"
              value={project.video?.caption || ""}
              onChange={(e) =>
                setProject({
                  ...project,
                  video: {
                    ...(project.video || {
                      id: `vid-${Date.now()}`,
                      type: "video",
                      src: "",
                      alt: "Demo",
                    }),
                    caption: e.target.value,
                  },
                })
              }
              isDark={!isLight}
            />
          </div>
        </div>

        {/* Multiple Images */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#ED3327]" />
              <h3 className={`text-xs font-mono uppercase tracking-wider font-bold ${textHeading}`}>
                Gallery Images ({project.images.length})
              </h3>
            </div>
            <Button
              type="button"
              size="sm"
              variant={isLight ? "outline" : "white"}
              onClick={() =>
                setProject({
                  ...project,
                  images: [
                    ...project.images,
                    {
                      id: `img-${Date.now()}-${project.images.length + 1}`,
                      type: "image",
                      src: "",
                      alt: `Slide ${project.images.length + 1}`,
                      caption: `SLIDE ${project.images.length + 1}`,
                    },
                  ],
                })
              }
              className="!px-3 !py-1.5 text-[11px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Image</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.images.map((img, idx) => (
              <div key={img.id || idx} className={`p-4 border space-y-3 ${subCardCls}`}>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-[#ED3327] font-bold">
                    IMAGE SLIDE #{idx + 1}
                  </span>
                  <StudioActionButton
                    action="delete"
                    size="sm"
                    isDark={!isLight}
                    onClick={() =>
                      setProject({
                        ...project,
                        images: project.images.filter((_, i) => i !== idx),
                      })
                    }
                    title="Remove Image"
                  />
                </div>

                <StudioFileUpload
                  variant="dropzone"
                  label="Upload Image"
                  recommendedDimensions="1600 × 1000 px (16:10)"
                  maxSizeLabel="PNG, JPG, WEBP · Max 2 MB"
                  previewAspect="16/10"
                  value={img.src || ""}
                  onChange={(dataUrl) => {
                    const next = project.images.map((item, i) =>
                      i === idx ? { ...item, src: dataUrl } : item
                    );
                    setProject({ ...project, images: next });
                  }}
                  onClear={() => {
                    const next = project.images.map((item, i) =>
                      i === idx ? { ...item, src: "" } : item
                    );
                    setProject({ ...project, images: next });
                  }}
                  isDark={!isLight}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <CustomInputField
                    label="Or Image URL"
                    name={`img-src-${idx}`}
                    placeholder="https://... or /images/..."
                    value={img.src || ""}
                    onChange={(e) => {
                      const next = project.images.map((item, i) =>
                        i === idx ? { ...item, src: e.target.value } : item
                      );
                      setProject({ ...project, images: next });
                    }}
                    isDark={!isLight}
                  />
                  <CustomInputField
                    label="Slide Caption"
                    name={`img-cap-${idx}`}
                    placeholder="DESKTOP WEB EXPERIENCE"
                    value={img.caption || ""}
                    onChange={(e) => {
                      const next = project.images.map((item, i) =>
                        i === idx ? { ...item, caption: e.target.value, alt: e.target.value } : item
                      );
                      setProject({ ...project, images: next });
                    }}
                    isDark={!isLight}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05 // Optional Linked Client Testimonial (Reuses Profile Avatar Upload) */}
      <section className={`p-5 sm:p-6 border space-y-4 ${cardCls}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#ED3327] font-bold block">
              05 // Project Review (Optional)
            </span>
            <p className={`text-[11px] font-mono ${textSub}`}>
              Attach a review for this project and choose whether it shows on Homepage + Case Study or Case Study Only.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-mono">
            <input
              type="checkbox"
              checked={testimonialForm.enabled}
              onChange={(e) =>
                setTestimonialForm((prev) => ({
                  ...prev,
                  enabled: e.target.checked,
                  name: prev.name || project.client || "",
                }))
              }
              className="accent-[#ED3327] w-4 h-4"
            />
            <span className={textHeading}>Include Client Review</span>
          </label>
        </div>

        {testimonialForm.enabled && (
          <div className={`p-4 border space-y-4 ${subCardCls}`}>
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {/* Reusing Profile's exact avatar uploader */}
              <div className="space-y-1.5 shrink-0">
                <StudioFileUpload
                  variant="avatar"
                  value={testimonialForm.image}
                  onChange={(dataUrl) =>
                    setTestimonialForm((prev) => ({ ...prev, image: dataUrl }))
                  }
                  onClear={() => setTestimonialForm((prev) => ({ ...prev, image: "" }))}
                  isDark={!isLight}
                />
                <span className={`block text-[10px] font-mono ${textSub}`}>
                  640 × 640 px (1:1) · Max 2 MB
                </span>
              </div>
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <CustomInputField
                  label="Reviewer Name"
                  name="t-name"
                  placeholder="e.g. Ritik Patel"
                  value={testimonialForm.name}
                  onChange={(e) =>
                    setTestimonialForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  isDark={!isLight}
                />
                <CustomInputField
                  label="Role / Designation"
                  name="t-role"
                  placeholder="e.g. Founder & CEO"
                  value={testimonialForm.role}
                  onChange={(e) =>
                    setTestimonialForm((prev) => ({ ...prev, role: e.target.value }))
                  }
                  isDark={!isLight}
                />
                <CustomInputField
                  label="LinkedIn URL"
                  name="t-linkedin"
                  placeholder="https://linkedin.com/in/..."
                  value={testimonialForm.linkedIn}
                  onChange={(e) =>
                    setTestimonialForm((prev) => ({ ...prev, linkedIn: e.target.value }))
                  }
                  isDark={!isLight}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CustomSelect
                label="Review Placement"
                options={["Homepage & Case Study", "Case Study Only"]}
                value={testimonialForm.showOnHome ? "Homepage & Case Study" : "Case Study Only"}
                onChange={(val) =>
                  setTestimonialForm((prev) => ({
                    ...prev,
                    showOnHome: val === "Homepage & Case Study",
                  }))
                }
                isDark={!isLight}
              />
            </div>

            <CustomInputField
              label="Client Review / Quote"
              name="t-quote"
              multiline
              rows={2}
              placeholder="Gravity Studios delivered an extraordinary business solution..."
              value={testimonialForm.quote}
              onChange={(e) =>
                setTestimonialForm((prev) => ({ ...prev, quote: e.target.value }))
              }
              isDark={!isLight}
            />
          </div>
        )}
      </section>

      {/* Bottom Save Bar (Back on Right) */}
      <div className={`flex items-center justify-end gap-3 pt-4 border-t ${borderSep}`}>
        <Button
          type="submit"
          size="sm"
          variant="white-green"
          shape="square"
          disabled={isPending}
          className={`!px-6 !py-2.5 text-xs font-mono uppercase tracking-wider ${
            isLight
              ? "!border-black hover:!border-emerald-600"
              : "!border-white hover:!border-emerald-500"
          }`}
        >
          <Check className="w-3.5 h-3.5" />
          <span>{isPending ? "SAVING..." : "SAVE SETTINGS"}</span>
        </Button>
        <Button
          href="/admin/projects"
          size="sm"
          variant={isLight ? "outline" : "white"}
          className="!px-5 !py-2.5 text-xs font-mono uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </Button>
      </div>
    </form>
  );
}
