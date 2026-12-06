"use client";

import React, { useState, useTransition } from "react";
import { Save, Check, PanelBottom, ArrowLeft } from "lucide-react";
import { FooterSettings } from "@/lib/cms/types";
import { updateFooterAction } from "@/app/admin/actions";
import Button from "@/components/ui/Button";
import CustomInputField from "@/components/ui/CustomInputField";
import ScrambleText from "@/components/ui/ScrambleText";
import ResponsivePreview from "@/components/admin/ResponsivePreview";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";

interface FooterEditorClientProps {
  initialFooter: FooterSettings;
  accentColor?: string;
}

export default function FooterEditorClient({
  initialFooter,
  accentColor = "#ED3327",
}: FooterEditorClientProps) {
  const { isLight } = useAdminTheme();
  const [footer, setFooter] = useState<FooterSettings>(initialFooter);
  const [toast, setToast] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const wrapCls = isLight
    ? "bg-[#F9F9F7] border-neutral-200 text-neutral-900"
    : "bg-[#060608] border-neutral-800 text-neutral-100";
  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900"
    : "bg-[#09090C] border-neutral-800 text-white";
  const borderCls = isLight ? "border-neutral-200" : "border-neutral-800";
  const headingCls = isLight ? "text-neutral-950" : "text-white";
  const mutedCls = isLight ? "text-neutral-500" : "text-neutral-400";

  const handleSave = () => {
    setToast(null);
    startTransition(async () => {
      const res = await updateFooterAction(footer);
      if (res.success) {
        setToast("Global Footer saved to MongoDB & synced with live website!");
        setTimeout(() => setToast(null), 4000);
      } else {
        setToast(`Error: ${res.error}`);
      }
    });
  };

  return (
    <div className={`space-y-8 select-none p-6 sm:p-8 border ${wrapCls}`}>
      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b ${borderCls}`}>
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-blue-500 mb-1">
            <PanelBottom className="w-3.5 h-3.5" />
            <span>GLOBAL API: /api/global/footer</span>
          </div>
          <h1 className={`text-xl sm:text-2xl font-bold font-mg12-bold tracking-tight ${headingCls}`}>
            <ScrambleText text="Global Footer & Contact Details" hoverColor={accentColor} />
          </h1>
          <p className={`text-xs font-mono mt-1 ${mutedCls}`}>
            Configure site-wide footer tagline, direct contact links, social profiles, and copyright bar
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Button
            href="/admin"
            variant="brand"
            shape="square"
            className="!py-2.5 !px-5 text-xs font-mono font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK</span>
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            variant="white-green"
            shape="square"
            className="!py-2.5 !px-6 text-xs font-mono font-bold"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isPending ? "SAVING..." : "SAVE FOOTER"}</span>
          </Button>
        </div>
      </div>

      {toast && (
        <div className="p-4 border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-mono flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{toast}</span>
          </div>
          <Button type="button" size="sm" variant="ghost" onClick={() => setToast(null)}>
            ✕
          </Button>
        </div>
      )}

      {/* RESPONSIVE LIVE PREVIEW (DESKTOP + MOBILE) */}
      <ResponsivePreview
        title="LIVE PREVIEW — GLOBAL FOOTER"
        renderDesktop={() => (
          <div className="bg-[#F4F4F0] text-neutral-900 p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-neutral-300 pb-4">
              <div>
                <div className="font-mg12-bold text-lg">{footer.tagline}</div>
                <div className="text-xs font-mono text-neutral-600 mt-1">
                  {footer.email} · {footer.phone}
                </div>
              </div>
              <div className="flex gap-4 text-xs font-mono text-neutral-700">
                <span>LinkedIn ↗</span>
                <span>GitHub ↗</span>
                <span>Twitter ↗</span>
              </div>
            </div>
            <div className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
              {footer.copyrightText}
            </div>
          </div>
        )}
        renderMobile={() => (
          <div className="bg-[#F4F4F0] text-neutral-900 p-4 space-y-3">
            <div className="font-mg12-bold text-base">{footer.tagline}</div>
            <div className="text-[11px] font-mono text-neutral-600 space-y-1">
              <div>{footer.email}</div>
              <div>{footer.phone}</div>
            </div>
            <div className="flex gap-3 text-[11px] font-mono text-neutral-700 border-t border-neutral-300 pt-2">
              <span>LinkedIn ↗</span>
              <span>GitHub ↗</span>
            </div>
            <div className="text-[9px] font-mono text-neutral-500 uppercase">
              {footer.copyrightText}
            </div>
          </div>
        )}
      />

      {/* FORM MATCHING FOOTER LAYOUT USING CustomInputField */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`p-6 border space-y-4 ${cardCls}`}>
          <h3 className={`text-xs font-mono font-bold uppercase tracking-wider pb-3 border-b ${borderCls} ${headingCls}`}>
            Brand Tagline & Direct Contacts
          </h3>
          <CustomInputField
            label="Footer Tagline"
            name="tagline"
            value={footer.tagline}
            onChange={(e) => setFooter({ ...footer, tagline: e.target.value })}
            isDark={!isLight}
          />
          <CustomInputField
            label="Direct Email"
            name="email"
            value={footer.email}
            onChange={(e) => setFooter({ ...footer, email: e.target.value })}
            isDark={!isLight}
          />
          <CustomInputField
            label="WhatsApp / Phone"
            name="phone"
            value={footer.phone}
            onChange={(e) => setFooter({ ...footer, phone: e.target.value })}
            isDark={!isLight}
          />
        </div>

        <div className={`p-6 border space-y-4 ${cardCls}`}>
          <h3 className={`text-xs font-mono font-bold uppercase tracking-wider pb-3 border-b ${borderCls} ${headingCls}`}>
            Social Links & Copyright Bar
          </h3>
          <CustomInputField
            label="LinkedIn URL"
            name="linkedinUrl"
            value={footer.linkedinUrl}
            onChange={(e) => setFooter({ ...footer, linkedinUrl: e.target.value })}
            isDark={!isLight}
          />
          <CustomInputField
            label="GitHub URL"
            name="githubUrl"
            value={footer.githubUrl}
            onChange={(e) => setFooter({ ...footer, githubUrl: e.target.value })}
            isDark={!isLight}
          />
          <CustomInputField
            label="Copyright Text"
            name="copyrightText"
            value={footer.copyrightText}
            onChange={(e) => setFooter({ ...footer, copyrightText: e.target.value })}
            isDark={!isLight}
          />
        </div>
      </div>
    </div>
  );
}
