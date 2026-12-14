"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FolderGit2,
  Plus,
  GripVertical,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import { ProjectItem } from "@/lib/cms/types";
import {
  deleteProjectAction,
  reorderProjectsAction,
} from "@/app/admin/actions";
import CustomInputField from "@/components/ui/CustomInputField";
import CustomSelect from "@/components/ui/CustomSelect";
import StudioActionButton from "@/components/ui/StudioActionButton";
import Button from "@/components/ui/Button";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { useConfirm, useStudioToast } from "@/components/ui/StudioToast";

interface ProjectManagerClientProps {
  initialProjects: ProjectItem[];
  initialTestimonials?: any[];
  accentColor?: string;
  isDark?: boolean;
}

export default function ProjectManagerClient({
  initialProjects,
  initialTestimonials = [],
}: ProjectManagerClientProps) {
  const router = useRouter();
  const { isLight } = useAdminTheme();
  const confirm = useConfirm();
  const { showToast } = useStudioToast();
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [industryFilter, setIndustryFilter] = useState("All Industries");
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dropTargetIdx, setDropTargetIdx] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-[#1C1C20] text-white";
  const rowHoverCls = isLight ? "hover:bg-neutral-50" : "hover:bg-neutral-900/50";
  const borderSep = isLight ? "border-neutral-200" : "border-neutral-800";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";

  const linkedSlugs = useMemo(
    () => new Set(initialTestimonials.map((t) => t.projectSlug).filter(Boolean)),
    [initialTestimonials]
  );

  const categoryOptions = useMemo(() => {
    const cats = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ["All Categories", ...cats];
  }, [projects]);

  const industryOptions = useMemo(() => {
    const inds = Array.from(new Set(projects.map((p) => p.industry).filter(Boolean) as string[]));
    return ["All Industries", ...inds];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return projects.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.industry || "").toLowerCase().includes(q);
      const matchesCategory =
        categoryFilter === "All Categories" || p.category === categoryFilter;
      const matchesIndustry =
        industryFilter === "All Industries" || p.industry === industryFilter;
      return matchesSearch && matchesCategory && matchesIndustry;
    });
  }, [projects, searchQuery, categoryFilter, industryFilter]);

  const isFiltering =
    Boolean(searchQuery.trim()) ||
    categoryFilter !== "All Categories" ||
    industryFilter !== "All Industries";

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIdx(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dropTargetIdx !== index) setDropTargetIdx(index);
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === targetIndex) {
      setDraggedIdx(null);
      setDropTargetIdx(null);
      return;
    }

    const updated = [...projects];
    const [draggedItem] = updated.splice(draggedIdx, 1);
    updated.splice(targetIndex, 0, draggedItem);

    const orderedSlugs = updated.map((p) => p.slug);
    const reIndexed = updated.map((p, idx) => ({
      ...p,
      orderIndex: idx,
      number: String(idx + 1).padStart(2, "0"),
    }));

    setProjects(reIndexed);
    setDraggedIdx(null);
    setDropTargetIdx(null);

    startTransition(async () => {
      const res = await reorderProjectsAction(orderedSlugs);
      if (res.success && res.data) {
        setProjects(res.data);
        showToast({ type: "success", message: "Project order updated." });
      } else {
        showToast({ type: "error", message: res.error || "Failed to reorder projects." });
      }
    });
  };

  const handleDelete = async (project: ProjectItem) => {
    const ok = await confirm({
      title: "Delete Case Study?",
      message: `Permanently delete "${project.title}" from the portfolio catalog?`,
      confirmLabel: "Delete Project",
      cancelLabel: "Cancel",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await deleteProjectAction(project.slug);
      if (res.success) {
        setProjects((prev) => prev.filter((p) => p.slug !== project.slug));
        showToast({ type: "success", message: `"${project.title}" deleted.` });
      } else {
        showToast({ type: "error", message: res.error || "Failed to delete project." });
      }
    });
  };

  return (
    <div className="space-y-4 pb-10">
      {/* Compact Header */}
      <div className={`flex flex-nowrap items-center justify-between gap-2 pb-3 border-b ${borderSep}`}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className={`flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider shrink-0 ${textSub}`}>
            <span>Admin</span>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span className={`font-bold ${textHeading}`}>Projects</span>
            <span className="hidden md:inline text-neutral-500 ml-1">(/projects)</span>
          </div>
          <span className={`h-3.5 w-px hidden sm:inline-block shrink-0 ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />
          <h1 className={`text-sm sm:text-base font-bold font-mg12-bold tracking-tight truncate ${textHeading}`}>
            <ScrambleText text={`Projects & Case Studies (${projects.length})`} />
          </h1>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Button
            href="/projects"
            target="_blank"
            rel="noopener noreferrer"
            size="sm"
            variant={isLight ? "outline" : "white"}
            title="Live View"
            className="!px-2.5 sm:!px-3.5 !py-1.5 text-[11px] whitespace-nowrap"
          >
            <span className="hidden sm:inline">Live View</span>
            <ExternalLink className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={isLight ? "outline" : "white"}
            onClick={() => router.push("/admin/projects/new")}
            className="!px-2.5 sm:!px-3.5 !py-1.5 text-[11px] whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add New Case Study</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      {/* Compact Aligned Filter Bar */}
      <div className={`p-3 border grid grid-cols-1 sm:grid-cols-3 gap-3 items-start ${cardCls}`}>
        <CustomInputField
          label="Search Projects"
          name="search"
          size="sm"
          placeholder="Title, client, slug, industry..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          isDark={!isLight}
        />
        <CustomSelect
          label="Category"
          size="sm"
          options={categoryOptions}
          value={categoryFilter}
          onChange={setCategoryFilter}
          isDark={!isLight}
        />
        <CustomSelect
          label="Industry"
          size="sm"
          options={industryOptions}
          value={industryFilter}
          onChange={setIndustryFilter}
          isDark={!isLight}
        />
      </div>

      {/* Responsive Projects Table */}
      <div className={`border overflow-hidden ${cardCls}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className={`border-b text-[10px] font-mono uppercase tracking-widest ${borderSep} ${textSub}`}
              >
                <th className="py-2.5 px-3 w-12">#</th>
                <th className="py-2.5 px-3">Case Study</th>
                <th className="py-2.5 px-3 hidden sm:table-cell">Client</th>
                <th className="py-2.5 px-3 hidden md:table-cell">Category / Industry</th>
                <th className="py-2.5 px-3 hidden lg:table-cell">Location / Year</th>
                <th className="py-2.5 px-3 hidden md:table-cell">Review</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${borderSep}`}>
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <FolderGit2 className={`w-7 h-7 ${textSub}`} />
                      <p className={`font-mono text-xs uppercase tracking-widest ${textSub}`}>
                        No case studies found.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project, idx) => {
                  const thumb = project.images?.[0]?.src || project.video?.poster || "";
                  const hasReview = linkedSlugs.has(project.slug);
                  return (
                    <tr
                      key={project.slug}
                      draggable={!isFiltering}
                      onDragStart={(e) => handleDragStart(e, idx)}
                      onDragOver={(e) => handleDragOver(e, idx)}
                      onDrop={(e) => handleDrop(e, idx)}
                      onDragEnd={() => {
                        setDraggedIdx(null);
                        setDropTargetIdx(null);
                      }}
                      className={`transition-colors ${rowHoverCls} ${
                        dropTargetIdx === idx ? "outline-1 outline-[#ED3327]" : ""
                      }`}
                    >
                      <td className="py-2.5 px-3 font-mono text-xs whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {!isFiltering && (
                            <GripVertical className={`w-3.5 h-3.5 cursor-grab ${textSub}`} />
                          )}
                          <span className="text-[#ED3327] font-bold">{project.number}</span>
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-12 h-8 border overflow-hidden shrink-0 ${
                              isLight ? "bg-neutral-100 border-neutral-200" : "bg-neutral-900 border-neutral-800"
                            }`}
                          >
                            {thumb && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={thumb}
                                alt={project.title}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/projects/${project.slug}`}
                              className={`font-mg12-bold text-xs sm:text-sm hover:text-[#ED3327] transition-colors block truncate ${textHeading}`}
                            >
                              {project.title}
                            </Link>
                            <span className={`font-mono text-[10px] block truncate ${textSub}`}>
                              {project.client ? `${project.client} · ` : ""}/projects/{project.slug}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 text-xs font-sans whitespace-nowrap hidden sm:table-cell">
                        {project.client || "—"}
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap hidden md:table-cell">
                        <div className="text-xs font-mono">{project.category || "—"}</div>
                        {project.industry && (
                          <div className={`text-[10px] font-mono ${textSub}`}>{project.industry}</div>
                        )}
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap hidden lg:table-cell">
                        <div className="text-xs font-mono">{project.location || "—"}</div>
                        <div className={`text-[10px] font-mono ${textSub}`}>{project.year || "—"}</div>
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap hidden md:table-cell">
                        {hasReview ? (
                          <span className="px-2 py-0.5 text-[10px] font-mono uppercase border border-sky-500/40 text-sky-400">
                            Review Linked
                          </span>
                        ) : (
                          <span className={`text-[10px] font-mono ${textSub}`}>—</span>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {project.liveUrl && (
                            <StudioActionButton
                              action="view"
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              size="sm"
                              isDark={!isLight}
                              title="Visit Live Site"
                            />
                          )}
                          <StudioActionButton
                            action="edit"
                            size="sm"
                            isDark={!isLight}
                            onClick={() => router.push(`/admin/projects/${project.slug}`)}
                            title="Edit Case Study"
                          />
                          <StudioActionButton
                            action="delete"
                            size="sm"
                            isDark={!isLight}
                            disabled={isPending}
                            onClick={() => handleDelete(project)}
                            title="Delete Case Study"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
