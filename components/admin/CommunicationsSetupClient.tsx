"use client";

import React, { useState } from "react";
import { Mail } from "lucide-react";
import { CommunicationSettings } from "@/lib/cms/types";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import { CommunicationSetupPanel } from "@/components/admin/InquiriesWorkspacePanels";
import ScrambleText from "@/components/ui/ScrambleText";

interface CommunicationsSetupClientProps {
  initialSettings: CommunicationSettings;
  accentColor?: string;
}

export default function CommunicationsSetupClient({
  initialSettings,
  accentColor = "#ED3327",
}: CommunicationsSetupClientProps) {
  const { isLight } = useAdminTheme();
  const isDark = !isLight;
  const [settings, setSettings] = useState<CommunicationSettings>(initialSettings);

  return (
    <div className="space-y-6 select-none">
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b ${
          isLight ? "border-neutral-200" : "border-neutral-800"
        }`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-blue-500 mb-1">
            <Mail className="w-3.5 h-3.5" />
            <span>GLOBAL API: /api/inquiries/settings</span>
          </div>
          <h1
            className={`text-xl sm:text-2xl font-bold font-mg12-bold tracking-tight ${
              isLight ? "text-neutral-950" : "text-white"
            }`}
          >
            <ScrambleText text="Mail (SMTP) & WhatsApp Cloud API Setup" hoverColor={accentColor} />
          </h1>
          <p className={`text-xs font-mono mt-1 ${isLight ? "text-neutral-500" : "text-neutral-400"}`}>
            Configure outbound SMTP for lead replies & OTP resets, plus Meta WhatsApp Cloud API.
          </p>
        </div>
      </div>

      <CommunicationSetupPanel
        initialSettings={settings}
        onSaved={setSettings}
        isDark={isDark}
      />
    </div>
  );
}
