"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Plus, Save, MessageSquareQuote } from "lucide-react";
import { ClientRecord, ProjectItem } from "@/lib/cms/types";
import {
  ClientTestimonialRecord,
  saveClientAction,
  saveClientTestimonialAction,
  deleteClientTestimonialAction,
  deleteProjectAction,
} from "@/app/admin/actions";
import CustomInputField from "@/components/ui/CustomInputField";
import CustomSelect from "@/components/ui/CustomSelect";
import StudioFileUpload from "@/components/ui/StudioFileUpload";
import StudioActionButton from "@/components/ui/StudioActionButton";
import Button from "@/components/ui/Button";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { useConfirm, useStudioToast } from "@/components/ui/StudioToast";

interface ClientDetailClientProps {
  initialClient: ClientRecord;
  initialProjects: ProjectItem[];
  initialReviews: ClientTestimonialRecord[];
}

export default function ClientDetailClient({
  initialClient,
  initialProjects,
  initialReviews,
}: ClientDetailClientProps) {
  const router = useRouter();
  const { isLight } = useAdminTheme();
  const confirm = useConfirm();
  const { showToast } = useStudioToast();
  const [isPending, startTransition] = useTransition();

  const [client, setClient] = useState<ClientRecord>(initialClient);
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [reviews, setReviews] = useState<ClientTestimonialRecord[]>(initialReviews);

  // Add / Edit Review inline form
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string>("");
  const [reviewQuote, setReviewQuote] = useState("");
  const [reviewProjectSlug, setReviewProjectSlug] = useState("");
  const [reviewShowOnHome, setReviewShowOnHome] = useState(true);

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-[#1C1C20] text-white";
  const subCardCls = isLight
    ? "bg-neutral-50 border-neutral-200"
    : "bg-[#050507] border-neutral-800";
  const borderSep = isLight ? "border-neutral-200" : "border-neutral-800";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client.name.trim()) {
      showToast({ type: "error", message: "Client Name is required." });
      return;
    }
    startTransition(async () => {
      const res = await saveClientAction(client);
      if (res.success && res.data) {
        setClient(res.data);
        showToast({ type: "success", message: `Client "${res.data.name}" updated!` });
        router.refresh();
      } else {
        showToast({ type: "error", message: res.error || "Failed to update client." });
      }
    });
  };

  const projectOptions = projects.map((p) => `${p.title} (${p.slug})`);

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewProjectSlug) {
      showToast({ type: "error", message: "Please select a project for this review." });
      return;
    }
    if (!reviewQuote.trim()) {
      showToast({ type: "error", message: "Review quote is required." });
      return;
    }
    startTransition(async () => {
      const res = await saveClientTestimonialAction({
        id: editingReviewId || undefined,
        clientId: client.id,
        name: client.name,
        role: client.role || "",
        company: client.company || "",
        linkedIn: client.linkedIn || "",
        image: client.avatarUrl || "/favicon.svg",
        quote: reviewQuote.trim(),
        projectSlug: reviewProjectSlug,
        showOnHome: reviewShowOnHome,
      });
      if (res.success && res.data) {
        setReviews((prev) => {
          const exists = prev.some((r) => r.id === res.data!.id);
          return exists
            ? prev.map((r) => (r.id === res.data!.id ? res.data! : r))
            : [...prev, res.data!];
        });
        setShowReviewForm(false);
        setEditingReviewId("");
        setReviewQuote("");
        setReviewProjectSlug("");
        setReviewShowOnHome(true);
        showToast({ type: "success", message: "Project review saved!" });
      } else {
        showToast({ type: "error", message: res.error || "Failed to save review." });
      }
    });
  };

  const handleToggleShowOnHome = (rev: ClientTestimonialRecord) => {
    const nextVal = rev.showOnHome === false;
    startTransition(async () => {
      const res = await saveClientTestimonialAction({
        ...rev,
        showOnHome: nextVal,
      });
      if (res.success && res.data) {
        setReviews((prev) => prev.map((r) => (r.id === rev.id ? res.data! : r)));
        showToast({
          type: "success",
          message: nextVal ? "Now visible on Homepage & Case Study." : "Set to Case Study Only.",
        });
      }
    });
  };

  const handleDeleteReview = async (rev: ClientTestimonialRecord) => {
    const ok = await confirm({
      title: "Delete Review?",
      message: "Remove this client review from Homepage and this client?",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });
    if (!ok) return;
    startTransition(async () => {
      const res = await deleteClientTestimonialAction(rev.id);
      if (res.success) {
        setReviews((prev) => prev.filter((r) => r.id !== rev.id));
        showToast({ type: "success", message: "Review deleted." });
      }
    });
  };

  const handleDeleteProject = async (proj: ProjectItem) => {
    const ok = await confirm({
      title: "Delete Project?",
      message: `Permanently delete "${proj.title}"?`,
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });
    if (!ok) return;
    startTransition(async () => {
      const res = await deleteProjectAction(proj.slug);
      if (res.success) {
        setProjects((prev) => prev.filter((p) => p.slug !== proj.slug));
        showToast({ type: "success", message: `"${proj.title}" deleted.` });
      }
    });
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Compact Header */}
      <div className={`flex flex-nowrap items-center justify-between gap-2 pb-3 border-b ${borderSep}`}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className={`flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider shrink-0 ${textSub}`}>
            <span>Clients</span>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span className={`font-bold ${textHeading} truncate`}>{client.name}</span>
          </div>
          <span className={`h-3.5 w-px hidden sm:inline-block shrink-0 ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />
          <span className={`text-xs font-mono hidden md:inline truncate ${textSub}`}>
            {client.company || "Client Hub"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            href="/admin/global/clients"
            size="sm"
            variant={isLight ? "outline" : "white"}
            className="!px-3 !py-1.5 text-[11px] whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back</span>
          </Button>
        </div>
      </div>

      {/* 1. Client Profile Form */}
      <form onSubmit={handleSaveClient} className={`p-4 sm:p-5 border space-y-4 ${cardCls}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-widest text-[#ED3327] font-bold">
            01 // Client Profile
          </span>
          <Button
            type="submit"
            size="sm"
            variant="white-green"
            shape="square"
            disabled={isPending}
            className={`!px-3.5 !py-1.5 text-[11px] ${
              isLight ? "!border-black hover:!border-emerald-600" : "!border-white hover:!border-emerald-500"
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isPending ? "SAVING..." : "SAVE CLIENT"}</span>
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="space-y-1.5 shrink-0">
            <StudioFileUpload
              variant="avatar"
              value={client.avatarUrl || ""}
              onChange={(dataUrl) => setClient((p) => ({ ...p, avatarUrl: dataUrl }))}
              onClear={() => setClient((p) => ({ ...p, avatarUrl: "" }))}
              isDark={!isLight}
            />
            <span className={`block text-[10px] font-mono ${textSub}`}>
              640 × 640 px (1:1) · Max 2 MB
            </span>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <CustomInputField
              label="Client Name"
              name="name"
              size="sm"
              required
              value={client.name}
              onChange={(e) => setClient({ ...client, name: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="Role"
              name="role"
              size="sm"
              value={client.role || ""}
              onChange={(e) => setClient({ ...client, role: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="Company"
              name="company"
              size="sm"
              value={client.company || ""}
              onChange={(e) => setClient({ ...client, company: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="Location"
              name="location"
              size="sm"
              value={client.location || ""}
              onChange={(e) => setClient({ ...client, location: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="Email"
              name="email"
              size="sm"
              value={client.email || ""}
              onChange={(e) => setClient({ ...client, email: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="LinkedIn URL"
              name="linkedIn"
              size="sm"
              value={client.linkedIn || ""}
              onChange={(e) => setClient({ ...client, linkedIn: e.target.value })}
              isDark={!isLight}
            />
          </div>
        </div>
      </form>

      {/* 2. Client's Projects Table */}
      <section className={`p-4 sm:p-5 border space-y-3 ${cardCls}`}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#ED3327] font-bold block">
              02 // Client Projects ({projects.length})
            </span>
            <p className={`text-[11px] font-mono ${textSub}`}>
              All case studies associated with {client.name}.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant={isLight ? "outline" : "white"}
            onClick={() => router.push(`/admin/projects/new?clientId=${client.id}`)}
            className="!px-3 !py-1.5 text-[11px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Project</span>
          </Button>
        </div>

        <div className={`border overflow-x-auto ${borderSep}`}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[10px] font-mono uppercase tracking-widest ${borderSep} ${textSub}`}>
                <th className="py-2 px-3">#</th>
                <th className="py-2 px-3">Title</th>
                <th className="py-2 px-3 hidden sm:table-cell">Category</th>
                <th className="py-2 px-3 hidden md:table-cell">Year</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${borderSep}`}>
              {projects.length === 0 ? (
                <tr>
                  <td colSpan={5} className={`py-6 text-center text-xs font-mono ${textSub}`}>
                    No projects for this client yet.
                  </td>
                </tr>
              ) : (
                projects.map((p) => (
                  <tr key={p.slug}>
                    <td className="py-2 px-3 font-mono text-xs text-[#ED3327] font-bold">{p.number}</td>
                    <td className="py-2 px-3">
                      <Link
                        href={`/admin/projects/${p.slug}`}
                        className={`font-mg12-bold text-xs sm:text-sm hover:text-[#ED3327] ${textHeading}`}
                      >
                        {p.title}
                      </Link>
                    </td>
                    <td className="py-2 px-3 text-xs font-mono hidden sm:table-cell">{p.category}</td>
                    <td className="py-2 px-3 text-xs font-mono hidden md:table-cell">{p.year}</td>
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {p.liveUrl && (
                          <StudioActionButton
                            action="view"
                            href={p.liveUrl}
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
                          onClick={() => router.push(`/admin/projects/${p.slug}`)}
                          title="Edit Project"
                        />
                        <StudioActionButton
                          action="delete"
                          size="sm"
                          isDark={!isLight}
                          onClick={() => handleDeleteProject(p)}
                          title="Delete Project"
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Project-Wise Reviews */}
      <section className={`p-4 sm:p-5 border space-y-3 ${cardCls}`}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#ED3327] font-bold block">
              03 // Project-Wise Reviews ({reviews.length})
            </span>
            <p className={`text-[11px] font-mono ${textSub}`}>
              Manage reviews per project. Toggle whether each review appears on Homepage + Case Study or Case Study Only.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant={isLight ? "outline" : "white"}
            disabled={projects.length === 0}
            onClick={() => {
              setEditingReviewId("");
              setReviewQuote("");
              setReviewProjectSlug(projects[0]?.slug || "");
              setReviewShowOnHome(true);
              setShowReviewForm((prev) => !prev);
            }}
            className="!px-3 !py-1.5 text-[11px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Project Review</span>
          </Button>
        </div>

        {showReviewForm && (
          <form onSubmit={handleSaveReview} className={`p-4 border space-y-3 ${subCardCls}`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CustomSelect
                label="Project"
                size="sm"
                placeholder="Select Project"
                options={projectOptions}
                value={(() => {
                  const matched = projects.find((p) => p.slug === reviewProjectSlug);
                  return matched ? `${matched.title} (${matched.slug})` : "";
                })()}
                onChange={(val) => {
                  const matched = projects.find((p) => `${p.title} (${p.slug})` === val);
                  if (matched) setReviewProjectSlug(matched.slug);
                }}
                isDark={!isLight}
              />
              <CustomSelect
                label="Display Placement"
                size="sm"
                options={["Homepage & Case Study", "Case Study Only"]}
                value={reviewShowOnHome ? "Homepage & Case Study" : "Case Study Only"}
                onChange={(val) => setReviewShowOnHome(val === "Homepage & Case Study")}
                isDark={!isLight}
              />
            </div>
            <CustomInputField
              label="Review Quote"
              name="rev-quote"
              multiline
              rows={3}
              required
              placeholder="Write the client's review..."
              value={reviewQuote}
              onChange={(e) => setReviewQuote(e.target.value)}
              isDark={!isLight}
            />
            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowReviewForm(false)}
                className="!px-3 !py-1.5 text-[11px]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                variant="white-green"
                shape="square"
                disabled={isPending}
                className={`!px-4 !py-1.5 text-[11px] ${
                  isLight ? "!border-black hover:!border-emerald-600" : "!border-white hover:!border-emerald-500"
                }`}
              >
                Save Review
              </Button>
            </div>
          </form>
        )}

        <div className={`border overflow-x-auto ${borderSep}`}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-[10px] font-mono uppercase tracking-widest ${borderSep} ${textSub}`}>
                <th className="py-2 px-3">Project</th>
                <th className="py-2 px-3">Review Quote</th>
                <th className="py-2 px-3 hidden sm:table-cell">Visibility</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${borderSep}`}>
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan={4} className={`py-6 text-center text-xs font-mono ${textSub}`}>
                    <MessageSquareQuote className="w-5 h-5 mx-auto mb-1 opacity-60" />
                    No project reviews added for this client yet.
                  </td>
                </tr>
              ) : (
                reviews.map((rev) => {
                  const linked = projects.find((p) => p.slug === rev.projectSlug);
                  const isHome = rev.showOnHome !== false;
                  return (
                    <tr key={rev.id}>
                      <td className="py-2.5 px-3 text-xs font-mono whitespace-nowrap">
                        {linked ? (
                          <Link
                            href={`/admin/projects/${linked.slug}`}
                            className="px-2 py-0.5 text-[10px] border border-sky-500/40 text-sky-400 hover:border-[#ED3327] hover:text-[#ED3327]"
                          >
                            {linked.title}
                          </Link>
                        ) : (
                          <span className={textSub}>—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-xs">{rev.quote}</td>
                      <td className="py-2.5 px-3 text-xs font-mono whitespace-nowrap hidden sm:table-cell">
                        <button
                          type="button"
                          onClick={() => handleToggleShowOnHome(rev)}
                          disabled={isPending}
                          className={`px-2 py-0.5 text-[10px] uppercase border cursor-pointer transition-colors ${
                            isHome
                              ? "border-emerald-500/40 text-emerald-500 hover:bg-emerald-500/10"
                              : "border-neutral-500/40 text-neutral-400 hover:bg-neutral-500/10"
                          }`}
                        >
                          {isHome ? "Homepage & Case Study" : "Case Study Only"}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <StudioActionButton
                            action="edit"
                            size="sm"
                            isDark={!isLight}
                            onClick={() => {
                              setEditingReviewId(rev.id);
                              setReviewQuote(rev.quote);
                              setReviewProjectSlug(rev.projectSlug || "");
                              setReviewShowOnHome(rev.showOnHome !== false);
                              setShowReviewForm(true);
                            }}
                            title="Edit Review"
                          />
                          <StudioActionButton
                            action="delete"
                            size="sm"
                            isDark={!isLight}
                            onClick={() => handleDeleteReview(rev)}
                            title="Delete Review"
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
      </section>
    </div>
  );
}
