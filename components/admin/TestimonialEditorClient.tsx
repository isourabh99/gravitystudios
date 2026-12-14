"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, ChevronRight, ExternalLink, Save } from "lucide-react";
import { ProjectItem } from "@/lib/cms/types";
import {
  ClientTestimonialRecord,
  saveClientTestimonialAction,
} from "@/app/admin/actions";
import CustomInputField from "@/components/ui/CustomInputField";
import CustomSelect from "@/components/ui/CustomSelect";
import StudioFileUpload from "@/components/ui/StudioFileUpload";
import Button from "@/components/ui/Button";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { useStudioToast } from "@/components/ui/StudioToast";

interface TestimonialEditorClientProps {
  mode: "create" | "edit";
  initialTestimonial?: ClientTestimonialRecord;
  projects: ProjectItem[];
  existingClients: ClientTestimonialRecord[];
  accentColor?: string;
}

export default function TestimonialEditorClient({
  mode,
  initialTestimonial,
  projects,
  existingClients,
  accentColor = "#ED3327",
}: TestimonialEditorClientProps) {
  const router = useRouter();
  const { isLight } = useAdminTheme();
  const { showToast } = useStudioToast();
  const [isPending, startTransition] = useTransition();

  const [form, setForm] = useState<ClientTestimonialRecord>(() => {
    if (initialTestimonial) {
      return {
        id: initialTestimonial.id,
        name: initialTestimonial.name || "",
        role: initialTestimonial.role || "",
        company: initialTestimonial.company || "",
        linkedIn: initialTestimonial.linkedIn || "",
        quote: initialTestimonial.quote || "",
        image: initialTestimonial.image || "",
        projectSlug: initialTestimonial.projectSlug || "",
      };
    }
    return {
      id: "",
      name: "",
      role: "",
      company: "",
      linkedIn: "",
      quote: "",
      image: "",
      projectSlug: "",
    };
  });

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-[#1C1C20] text-white";
  const borderSep = isLight ? "border-neutral-200" : "border-neutral-800";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";

  const NONE_PROJECT = "None (No Linked Project)";
  const CREATE_PROJECT = "+ Create New Project";

  const getProjectLabel = (p: ProjectItem) => {
    const otherClient = existingClients.find(
      (c) => c.id !== form.id && c.projectSlug === p.slug
    );
    return otherClient
      ? `${p.title} (Already linked to ${otherClient.name})`
      : `${p.title} (${p.slug})`;
  };

  const projectOptions = [
    NONE_PROJECT,
    ...projects.map(getProjectLabel),
    CREATE_PROJECT,
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.quote.trim()) {
      showToast({ type: "error", message: "Client Name and Testimonial Quote are required." });
      return;
    }

    startTransition(async () => {
      const res = await saveClientTestimonialAction(form);
      if (res.success && res.data) {
        showToast({ type: "success", message: `Testimonial for "${res.data.name}" saved!` });
        router.push("/admin/projects/testimonials");
        router.refresh();
      } else {
        showToast({ type: "error", message: res.error || "Failed to save testimonial." });
      }
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-16">
      {/* Top Header (Back on Right) */}
      <div className={`flex flex-nowrap items-center justify-between gap-2 pb-4 border-b ${borderSep}`}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className={`flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider shrink-0 ${textSub}`}>
            <span>Testimonials</span>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span className={`font-bold ${textHeading}`}>
              {mode === "create" ? "New" : "Edit"}
            </span>
            <span className="hidden md:inline text-neutral-500 ml-1">(/#clients)</span>
          </div>
          <span className={`h-3.5 w-px hidden sm:inline-block shrink-0 ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />
          <h1 className={`text-sm sm:text-base font-bold font-mg12-bold tracking-tight truncate ${textHeading}`}>
            <ScrambleText text={form.name || "New Client Testimonial"} hoverColor={accentColor} />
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
            href="/admin/projects/testimonials"
            size="sm"
            variant={isLight ? "outline" : "white"}
            title="Back to Testimonials"
            className="!px-2.5 sm:!px-3.5 !py-2 text-[11px] whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
            <span className="hidden sm:inline">Back</span>
          </Button>
        </div>
      </div>

      {/* Form Card */}
      <section className={`p-5 sm:p-6 border space-y-6 ${cardCls}`}>
        <span className="text-xs font-mono uppercase tracking-widest text-[#ED3327] font-bold block">
          01 // Client Profile &amp; Review
        </span>

        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="space-y-1.5 shrink-0">
            <StudioFileUpload
              variant="avatar"
              value={form.image}
              onChange={(dataUrl) => setForm((prev) => ({ ...prev, image: dataUrl }))}
              onClear={() => setForm((prev) => ({ ...prev, image: "" }))}
              isDark={!isLight}
            />
            <span className={`block text-[10px] font-mono ${textSub}`}>
              640 × 640 px (1:1) · Max 2 MB
            </span>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CustomInputField
              label="Client Name"
              name="name"
              required
              placeholder="e.g. Ritik Patel"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="Role / Designation"
              name="role"
              placeholder="e.g. Founder & CEO"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="Company"
              name="company"
              placeholder="e.g. Gravity Travels"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="LinkedIn URL"
              name="linkedIn"
              optional
              placeholder="https://linkedin.com/in/..."
              value={form.linkedIn || ""}
              onChange={(e) => setForm({ ...form, linkedIn: e.target.value })}
              isDark={!isLight}
            />
          </div>
        </div>

        <CustomSelect
          label="Linked Project (1-to-1 Case Study)"
          placeholder={NONE_PROJECT}
          options={projectOptions}
          value={(() => {
            const matched = projects.find((p) => p.slug === form.projectSlug);
            return matched ? getProjectLabel(matched) : NONE_PROJECT;
          })()}
          onChange={(val) => {
            if (val === CREATE_PROJECT) {
              router.push("/admin/projects/new");
              return;
            }
            if (val === NONE_PROJECT) {
              setForm((prev) => ({ ...prev, projectSlug: "" }));
              return;
            }
            const matched = projects.find((p) => getProjectLabel(p) === val);
            if (matched) {
              const otherClient = existingClients.find(
                (c) => c.id !== form.id && c.projectSlug === matched.slug
              );
              if (otherClient) {
                showToast({
                  type: "warning",
                  message: `Linked project moved from "${otherClient.name}" to maintain 1-to-1 linking.`,
                });
              }
              setForm((prev) => ({
                ...prev,
                projectSlug: matched.slug,
                company: prev.company.trim() ? prev.company : matched.client || "",
              }));
            }
          }}
          isDark={!isLight}
        />

        <CustomInputField
          label="Testimonial Quote"
          name="quote"
          required
          multiline
          rows={4}
          placeholder="Gravity Studios delivered an extraordinary business solution for our platform..."
          value={form.quote}
          onChange={(e) => setForm({ ...form, quote: e.target.value })}
          isDark={!isLight}
        />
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
          href="/admin/projects/testimonials"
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
