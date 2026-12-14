"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, ChevronRight, Save } from "lucide-react";
import { saveClientAction } from "@/app/admin/actions";
import CustomInputField from "@/components/ui/CustomInputField";
import StudioFileUpload from "@/components/ui/StudioFileUpload";
import Button from "@/components/ui/Button";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { useStudioToast } from "@/components/ui/StudioToast";

export default function ClientEditorClient() {
  const router = useRouter();
  const { isLight } = useAdminTheme();
  const { showToast } = useStudioToast();
  const [isPending, startTransition] = useTransition();

  const [form, setForm] = useState({
    name: "",
    role: "",
    company: "",
    email: "",
    phone: "",
    location: "",
    linkedIn: "",
    avatarUrl: "",
  });

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900 shadow-sm"
    : "bg-[#09090C] border-[#1C1C20] text-white";
  const borderSep = isLight ? "border-neutral-200" : "border-neutral-800";
  const textHeading = isLight ? "text-neutral-900" : "text-white";
  const textSub = isLight ? "text-neutral-500" : "text-neutral-400";

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast({ type: "error", message: "Client Name is required." });
      return;
    }

    startTransition(async () => {
      const res = await saveClientAction(form);
      if (res.success && res.data) {
        showToast({ type: "success", message: `Client "${res.data.name}" created!` });
        router.push(`/admin/global/clients/${res.data.id}`);
        router.refresh();
      } else {
        showToast({ type: "error", message: res.error || "Failed to create client." });
      }
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 pb-12">
      {/* Compact Header (Back on Right) */}
      <div className={`flex flex-nowrap items-center justify-between gap-2 pb-3 border-b ${borderSep}`}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className={`flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider shrink-0 ${textSub}`}>
            <span>Clients</span>
            <ChevronRight className="w-3 h-3 text-neutral-500" />
            <span className={`font-bold ${textHeading}`}>New</span>
          </div>
          <span className={`h-3.5 w-px hidden sm:inline-block shrink-0 ${isLight ? "bg-neutral-300" : "bg-neutral-800"}`} />
          <h1 className={`text-sm sm:text-base font-bold font-mg12-bold tracking-tight truncate ${textHeading}`}>
            <ScrambleText text={form.name || "New Client"} />
          </h1>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Button
            type="submit"
            size="sm"
            variant="white-green"
            shape="square"
            disabled={isPending}
            className={`!px-3 !py-1.5 text-[11px] whitespace-nowrap ${
              isLight ? "!border-black hover:!border-emerald-600" : "!border-white hover:!border-emerald-500"
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isPending ? "SAVING..." : "SAVE CLIENT"}</span>
          </Button>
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

      <section className={`p-5 border space-y-5 ${cardCls}`}>
        <span className="text-xs font-mono uppercase tracking-widest text-[#ED3327] font-bold block">
          01 // Client Details
        </span>

        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="space-y-1.5 shrink-0">
            <StudioFileUpload
              variant="avatar"
              value={form.avatarUrl}
              onChange={(dataUrl) => setForm((p) => ({ ...p, avatarUrl: dataUrl }))}
              onClear={() => setForm((p) => ({ ...p, avatarUrl: "" }))}
              isDark={!isLight}
            />
            <span className={`block text-[10px] font-mono ${textSub}`}>
              640 × 640 px (1:1) · Max 2 MB
            </span>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
              label="Email"
              name="email"
              type="email"
              optional
              placeholder="e.g. ritik@gravitytravels.in"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="Phone"
              name="phone"
              optional
              placeholder="e.g. +91 98765 43210"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="Location"
              name="location"
              optional
              placeholder="e.g. Bengaluru, India"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="LinkedIn URL"
              name="linkedIn"
              optional
              placeholder="https://linkedin.com/in/..."
              value={form.linkedIn}
              onChange={(e) => setForm({ ...form, linkedIn: e.target.value })}
              isDark={!isLight}
            />
          </div>
        </div>
      </section>

      <div className={`flex items-center justify-end gap-3 pt-3 border-t ${borderSep}`}>
        <Button
          type="submit"
          size="sm"
          variant="white-green"
          shape="square"
          disabled={isPending}
          className={`!px-5 !py-2 text-xs font-mono uppercase tracking-wider ${
            isLight ? "!border-black hover:!border-emerald-600" : "!border-white hover:!border-emerald-500"
          }`}
        >
          <Check className="w-3.5 h-3.5" />
          <span>{isPending ? "SAVING..." : "SAVE CLIENT"}</span>
        </Button>
        <Button
          href="/admin/global/clients"
          size="sm"
          variant={isLight ? "outline" : "white"}
          className="!px-4 !py-2 text-xs font-mono uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </Button>
      </div>
    </form>
  );
}
