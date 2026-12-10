"use client";

import React, { useState, useTransition } from "react";
import { Save, PanelBottom, ArrowLeft, ArrowUp } from "lucide-react";
import { FooterSettings } from "@/lib/cms/types";
import { updateFooterAction } from "@/app/admin/actions";
import Button from "@/components/ui/Button";
import CustomInputField from "@/components/ui/CustomInputField";
import ScrambleText from "@/components/ui/ScrambleText";
import GravityLogo from "@/components/logo/GravityLogo";
import ResponsivePreview from "@/components/admin/ResponsivePreview";
import { useStudioToast } from "@/components/ui/StudioToast";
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
  const { showToast } = useStudioToast();
  const [footer, setFooter] = useState<FooterSettings>(initialFooter);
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
    startTransition(async () => {
      const res = await updateFooterAction(footer);
      if (res.success) {
        showToast({
          type: "success",
          title: "FOOTER SAVED",
          message: "Global Footer saved to MongoDB & synced with live website!",
        });
      } else {
        showToast({
          type: "error",
          title: "SAVE FAILED",
          message: res.error || "Failed to save footer.",
        });
      }
    });
  };

  const previewSocials = [
    footer.linkedinUrl ? "LinkedIn" : null,
    footer.githubUrl ? "GitHub" : null,
    footer.twitterUrl ? "Twitter" : null,
    footer.instagramUrl ? "Instagram" : null,
  ].filter(Boolean) as string[];

  const previewLegal =
    footer.legalLinks && footer.legalLinks.length > 0
      ? footer.legalLinks
      : [
          { slug: "legal-notice", label: "Legal notice" },
          { slug: "privacy-policy", label: "Privacy policy" },
          { slug: "terms-and-conditions", label: "Terms & conditions" },
        ];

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

      {/* RESPONSIVE LIVE PREVIEW (EXACT DESKTOP + MOBILE FOOTER) */}
      <ResponsivePreview
        title="LIVE PREVIEW — GLOBAL FOOTER"
        renderDesktop={() => (
          <div className="bg-[#F4F4F0] text-neutral-900 px-8 py-6 space-y-6">
            {/* Top Header Row */}
            <div className="grid grid-cols-12 gap-6 items-start pb-5 border-b border-neutral-300">
              <div className="col-span-8">
                <h2 className="font-mg12-regular text-5xl leading-none text-neutral-900 tracking-tight">
                  {footer.headline || "GET IN TOUCH."}
                </h2>
              </div>
              <div className="col-span-4 pt-1">
                <p className="text-xs font-mg12-regular text-neutral-600 leading-relaxed">
                  {footer.tagline}
                </p>
              </div>
            </div>

            {/* Middle 4-Column Grid */}
            <div className="grid grid-cols-12 gap-6 text-xs font-mg12-regular">
              {/* Col 1: Socials */}
              <div className="col-span-3 border-t border-neutral-300">
                {previewSocials.map((s) => (
                  <div
                    key={s}
                    className="py-2 border-b border-neutral-300 flex items-center justify-between text-neutral-800"
                  >
                    <span>{s}</span>
                    <span>↗</span>
                  </div>
                ))}
              </div>

              {/* Col 2: Navigation & Latest Projects */}
              <div className="col-span-3 space-y-4">
                <div className="space-y-1">
                  <span className="block text-[10px] tracking-[0.2em] text-neutral-500 uppercase">
                    {footer.navTitle || "NAVIGATION"}
                  </span>
                  <div className="space-y-0.5 text-neutral-800">
                    <div>Projects</div>
                    <div>Studio</div>
                    <div>Services</div>
                    <div>Contact</div>
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="block text-[10px] tracking-[0.2em] text-neutral-500 uppercase">
                    {footer.projectsTitle || "LATEST PROJECTS"}
                  </span>
                  <div className="text-neutral-700">Aether Spatial Flagship</div>
                </div>
              </div>

              {/* Col 3: Contact */}
              <div className="col-span-3 space-y-1.5">
                <span className="block text-[10px] tracking-[0.2em] text-neutral-500 uppercase">
                  {footer.contactTitle || "CONTACT"}
                </span>
                <div className="text-neutral-800 break-all">{footer.email}</div>
                <div className="font-mono text-[11px] text-neutral-600">{footer.phone}</div>
              </div>

              {/* Col 4: Legal */}
              <div className="col-span-3 space-y-1.5">
                <span className="block text-[10px] tracking-[0.2em] text-neutral-500 uppercase">
                  {footer.legalTitle || "LEGAL"}
                </span>
                <div className="space-y-0.5 text-neutral-800">
                  {previewLegal.map((l) => (
                    <div key={l.slug}>{l.label}</div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Logo + Back to Top + Copyright */}
            <div className="pt-4 border-t border-neutral-300 space-y-3">
              <div className="flex items-center justify-between">
                <GravityLogo showLink={false} isDark={true} textSize="text-lg" />
                <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center">
                  <ArrowUp className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="text-center text-[10px] text-neutral-500 tracking-wide">
                {footer.copyrightText}
              </div>
            </div>
          </div>
        )}
        renderMobile={() => (
          <div className="bg-[#F4F4F0] text-neutral-900 p-4 space-y-4">
            <div className="border-b border-neutral-300 pb-3 space-y-1.5">
              <div className="font-mg12-regular text-2xl leading-none">
                {footer.headline || "GET IN TOUCH."}
              </div>
              <p className="text-[11px] text-neutral-600">{footer.tagline}</p>
            </div>
            <div className="border-t border-neutral-300 text-xs">
              {previewSocials.map((s) => (
                <div key={s} className="py-1.5 border-b border-neutral-300 flex justify-between">
                  <span>{s}</span>
                  <span>↗</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 text-[11px]">
              <div>
                <div className="text-[9px] tracking-widest text-neutral-500 uppercase mb-1">
                  {footer.contactTitle || "CONTACT"}
                </div>
                <div className="truncate">{footer.email}</div>
                <div className="text-neutral-600">{footer.phone}</div>
              </div>
              <div>
                <div className="text-[9px] tracking-widest text-neutral-500 uppercase mb-1">
                  {footer.legalTitle || "LEGAL"}
                </div>
                {previewLegal.map((l) => (
                  <div key={l.slug}>{l.label}</div>
                ))}
              </div>
            </div>
            <div className="pt-2 border-t border-neutral-300 flex items-center justify-between">
              <GravityLogo showLink={false} isDark={true} textSize="text-sm" />
              <div className="w-7 h-7 rounded-full bg-black text-white flex items-center justify-center">
                <ArrowUp className="w-3 h-3" />
              </div>
            </div>
            <div className="text-center text-[9px] font-mono text-neutral-500 uppercase">
              {footer.copyrightText}
            </div>
          </div>
        )}
      />

      {/* FORM MATCHING FOOTER LAYOUT USING CustomInputField */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`p-6 border space-y-4 ${cardCls}`}>
          <h3 className={`text-xs font-mono font-bold uppercase tracking-wider pb-3 border-b ${borderCls} ${headingCls}`}>
            Headline, Tagline & Section Headings
          </h3>
          <CustomInputField
            label="Main Footer Headline"
            name="headline"
            value={footer.headline || ""}
            onChange={(e) => setFooter({ ...footer, headline: e.target.value })}
            placeholder="GET IN TOUCH."
            isDark={!isLight}
          />
          <CustomInputField
            label="Footer Tagline"
            name="tagline"
            value={footer.tagline}
            onChange={(e) => setFooter({ ...footer, tagline: e.target.value })}
            isDark={!isLight}
          />
          <div className="grid grid-cols-2 gap-3">
            <CustomInputField
              label="Nav Column Title"
              name="navTitle"
              value={footer.navTitle || ""}
              onChange={(e) => setFooter({ ...footer, navTitle: e.target.value })}
              placeholder="NAVIGATION"
              isDark={!isLight}
            />
            <CustomInputField
              label="Projects Column Title"
              name="projectsTitle"
              value={footer.projectsTitle || ""}
              onChange={(e) => setFooter({ ...footer, projectsTitle: e.target.value })}
              placeholder="LATEST PROJECTS"
              isDark={!isLight}
            />
            <CustomInputField
              label="Contact Column Title"
              name="contactTitle"
              value={footer.contactTitle || ""}
              onChange={(e) => setFooter({ ...footer, contactTitle: e.target.value })}
              placeholder="CONTACT"
              isDark={!isLight}
            />
            <CustomInputField
              label="Legal Column Title"
              name="legalTitle"
              value={footer.legalTitle || ""}
              onChange={(e) => setFooter({ ...footer, legalTitle: e.target.value })}
              placeholder="LEGAL"
              isDark={!isLight}
            />
          </div>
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
            label="Twitter / X URL"
            name="twitterUrl"
            value={footer.twitterUrl || ""}
            onChange={(e) => setFooter({ ...footer, twitterUrl: e.target.value })}
            isDark={!isLight}
          />
          <CustomInputField
            label="Instagram URL"
            name="instagramUrl"
            value={footer.instagramUrl || ""}
            onChange={(e) => setFooter({ ...footer, instagramUrl: e.target.value })}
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

      {/* Legal Notice, Privacy Policy & Terms & Conditions Editor */}
      <div className={`p-6 border space-y-5 ${cardCls}`}>
        <div className={`pb-3 border-b ${borderCls}`}>
          <h3 className={`text-xs font-mono font-bold uppercase tracking-wider ${headingCls}`}>
            Legal Pages (Legal Notice · Privacy Policy · Terms & Conditions)
          </h3>
          <p className={`text-xs font-mono mt-1 ${mutedCls}`}>
            Each entry powers a live route at <code>/legal/&lt;slug&gt;</code> linked from the website footer.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {(footer.legalLinks || []).map((doc, idx) => (
            <div key={doc.slug} className={`p-4 border space-y-3 ${borderCls}`}>
              <div className="text-[11px] font-mono text-[#ED3327] uppercase tracking-wider">
                /legal/{doc.slug}
              </div>
              <CustomInputField
                label="Footer Link Label"
                name={`legal-label-${idx}`}
                value={doc.label}
                onChange={(e) => {
                  const next = [...(footer.legalLinks || [])];
                  next[idx] = { ...doc, label: e.target.value };
                  setFooter({ ...footer, legalLinks: next });
                }}
                isDark={!isLight}
              />
              <CustomInputField
                label="Page Heading"
                name={`legal-title-${idx}`}
                value={doc.title}
                onChange={(e) => {
                  const next = [...(footer.legalLinks || [])];
                  next[idx] = { ...doc, title: e.target.value };
                  setFooter({ ...footer, legalLinks: next });
                }}
                isDark={!isLight}
              />
              <CustomInputField
                label="Document Content"
                name={`legal-content-${idx}`}
                multiline
                rows={5}
                value={doc.content}
                onChange={(e) => {
                  const next = [...(footer.legalLinks || [])];
                  next[idx] = { ...doc, content: e.target.value };
                  setFooter({ ...footer, legalLinks: next });
                }}
                isDark={!isLight}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
