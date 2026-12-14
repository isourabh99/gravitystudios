"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  ExternalLink,
  ChevronRight,
  MessageSquareQuote,
  ArrowLeft,
} from "lucide-react";
import { ProjectItem } from "@/lib/cms/types";
import {
  ClientTestimonialRecord,
  deleteClientTestimonialAction,
} from "@/app/admin/actions";
import CustomInputField from "@/components/ui/CustomInputField";
import CustomSelect from "@/components/ui/CustomSelect";
import StudioActionButton from "@/components/ui/StudioActionButton";
import Button from "@/components/ui/Button";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { useConfirm, useStudioToast } from "@/components/ui/StudioToast";

interface TestimonialsManagerClientProps {
  initialTestimonials: ClientTestimonialRecord[];
  projects: ProjectItem[];
}

export default function TestimonialsManagerClient({
  initialTestimonials,
  projects,
}: TestimonialsManagerClientProps) {
  const router = useRouter();
  const { isLight } = useAdminTheme();
  const confirm = useConfirm();
  const { showToast } = useStudioToast();
  const [testimonials, setTestimonials] = useState<ClientTestimonialRecord[]>(initialTestimonials);
  const [searchQuery, setSearchQuery] = useState("");
  const [linkFilter, setLinkFilter] = useState("All Testimonials");
  const [isPending, startTransition] = useTransition();

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-[#1C1C20] text-white";
  const rowHoverCls = isLight ? "hover:bg-neutral-50" : "hover:bg-neutral-900/50";
  const borderSep = isLight ? "border-neutral-200" : "border-neutral-800";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";

  const projectMap = useMemo(() => {
    const map = new Map<string, ProjectItem>();
    for (const p of projects) map.set(p.slug, p);
    return map;
  }, [projects]);

  const linkOptions = ["All Testimonials", "Linked to Case Study", "Review Only (Unlinked)"];

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return testimonials.filter((t) => {
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.company.toLowerCase().includes(q) ||
        t.role.toLowerCase().includes(q) ||
        t.quote.toLowerCase().includes(q);
      const isLinked = Boolean(t.projectSlug && projectMap.has(t.projectSlug));
      const matchesFilter =
        linkFilter === "All Testimonials" ||
        (linkFilter === "Linked to Case Study" && isLinked) ||
        (linkFilter === "Review Only (Unlinked)" && !isLinked);
      return matchesSearch && matchesFilter;
    });
  }, [testimonials, searchQuery, linkFilter, projectMap]);

  const handleDelete = async (item: ClientTestimonialRecord) => {
    const ok = await confirm({
      title: "Delete Testimonial?",
      message: `Remove "${item.name}" from Client Testimonials?`,
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await deleteClientTestimonialAction(item.id);
      if (res.success) {
        setTestimonials((prev) => prev.filter((t) => t.id !== item.id));
        showToast({ type: "success", message: `"${item.name}" deleted.` });
      } else {
        showToast({ type: "error", message: res.error || "Failed to delete testimonial." });
      }
    });
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header */}
      <div className={`flex flex-nowrap items-center justify-between gap-2 pb-4 border-b ${borderSep}`}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className={`flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider shrink-0 ${textSub}`}>
            <span>Projects</span>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span className={`font-bold ${textHeading}`}>Testimonials</span>
            <span className="hidden md:inline text-neutral-500 ml-1">(/#clients)</span>
          </div>
          <span className={`h-3.5 w-px hidden sm:inline-block shrink-0 ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />
          <h1 className={`text-sm sm:text-base font-bold font-mg12-bold tracking-tight truncate ${textHeading}`}>
            <ScrambleText text={`Client Testimonials (${testimonials.length})`} />
          </h1>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Button
            href="/#clients"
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
          <Button
            type="button"
            size="sm"
            variant={isLight ? "outline" : "white"}
            onClick={() => router.push("/admin/projects/testimonials/new")}
            className="!px-2.5 sm:!px-4 !py-2 text-[11px] whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Testimonial</span>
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

      {/* Filters & Search */}
      <div className={`p-4 border grid grid-cols-1 sm:grid-cols-2 gap-3 items-end ${cardCls}`}>
        <CustomInputField
          label="Search Testimonials"
          name="search"
          placeholder="Client name, company, role, quote..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          isDark={!isLight}
        />
        <CustomSelect
          label="Case Study Link"
          options={linkOptions}
          value={linkFilter}
          onChange={setLinkFilter}
          isDark={!isLight}
        />
      </div>

      {/* Testimonials Table */}
      <div className={`border overflow-hidden ${cardCls}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className={`border-b text-[10px] font-mono uppercase tracking-widest ${borderSep} ${textSub}`}
              >
                <th className="py-3 px-4 w-14">#</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Linked Case Study</th>
                <th className="py-3 px-4">Quote</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${borderSep}`}>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <MessageSquareQuote className={`w-8 h-8 ${textSub}`} />
                      <p className={`font-mono text-xs uppercase tracking-widest ${textSub}`}>
                        No client testimonials found.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => {
                  const linkedProj = item.projectSlug ? projectMap.get(item.projectSlug) : undefined;
                  return (
                    <tr key={item.id} className={`transition-colors ${rowHoverCls}`}>
                      <td className="py-3 px-4 font-mono text-xs text-[#ED3327] font-bold">
                        {String(idx + 1).padStart(2, "0")}
                      </td>

                      <td className="py-3 px-4 min-w-[200px]">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 border overflow-hidden shrink-0 ${
                              isLight ? "bg-neutral-100 border-neutral-200" : "bg-neutral-900 border-neutral-800"
                            }`}
                          >
                            {item.image && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover grayscale"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/projects/testimonials/${item.id}`}
                              className={`font-mg12-bold text-sm hover:text-[#ED3327] transition-colors block truncate ${textHeading}`}
                            >
                              {item.name}
                            </Link>
                            <span className={`font-mono text-[10px] block truncate ${textSub}`}>
                              {item.role || "—"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-xs font-sans whitespace-nowrap">
                        {item.company || "—"}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        {linkedProj ? (
                          <Link
                            href={`/admin/projects/${linkedProj.slug}`}
                            className="px-2 py-0.5 text-[10px] font-mono uppercase border border-sky-500/40 text-sky-400 hover:border-[#ED3327] hover:text-[#ED3327] transition-colors inline-block"
                          >
                            {linkedProj.title}
                          </Link>
                        ) : (
                          <span className={`text-[10px] font-mono ${textSub}`}>
                            Review Only (No Case Study)
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <p className={`text-xs truncate ${textSub}`}>{item.quote}</p>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {item.linkedIn && (
                            <a
                              href={item.linkedIn}
                              target="_blank"
                              rel="noreferrer"
                              title="LinkedIn Profile"
                              className={`p-1.5 border transition-colors ${
                                isLight
                                  ? "border-neutral-200 text-neutral-600 hover:border-black hover:text-black"
                                  : "border-neutral-800 text-neutral-400 hover:border-white hover:text-white"
                              }`}
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <StudioActionButton
                            action="edit"
                            label="Edit"
                            size="sm"
                            isDark={!isLight}
                            onClick={() => router.push(`/admin/projects/testimonials/${item.id}`)}
                            title="Edit Testimonial"
                          />
                          <StudioActionButton
                            action="delete"
                            size="sm"
                            isDark={!isLight}
                            disabled={isPending}
                            onClick={() => handleDelete(item)}
                            title="Delete Testimonial"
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
