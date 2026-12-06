"use client";

import React, { useState } from "react";
import { Monitor, Smartphone } from "lucide-react";

interface ResponsivePreviewProps {
  title?: string;
  renderDesktop: () => React.ReactNode;
  renderMobile: () => React.ReactNode;
  defaultMode?: "desktop" | "mobile";
}

/**
 * Reusable Desktop / Mobile Preview Switcher (Icon-Only without borders)
 * Keeps Desktop and Mobile previews cleanly separated.
 */
export default function ResponsivePreview({
  title = "LIVE PREVIEW",
  renderDesktop,
  renderMobile,
  defaultMode = "desktop",
}: ResponsivePreviewProps) {
  const [mode, setMode] = useState<"desktop" | "mobile">(defaultMode);

  return (
    <div className="p-4 bg-white border border-neutral-200 space-y-3">
      <div className="flex items-center justify-between pb-2.5 border-b border-neutral-200">
        <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-600 font-bold flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-emerald-500 animate-pulse" />
          <span>{title}</span>
        </span>

        {/* Icon-Only Desktop / Mobile Switcher */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("desktop")}
            title="Desktop Preview"
            aria-label="Desktop Preview"
            className={`p-1 transition-colors cursor-pointer ${
              mode === "desktop"
                ? "text-[#ED3327]"
                : "text-neutral-400 hover:text-neutral-900"
            }`}
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMode("mobile")}
            title="Mobile Preview"
            aria-label="Mobile Preview"
            className={`p-1 transition-colors cursor-pointer ${
              mode === "mobile"
                ? "text-[#ED3327]"
                : "text-neutral-400 hover:text-neutral-900"
            }`}
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>
      </div>

      {mode === "desktop" ? (
        <div className="border border-neutral-300 overflow-hidden">{renderDesktop()}</div>
      ) : (
        <div className="border-2 border-neutral-800 overflow-hidden max-w-[360px] w-full mx-auto">
          {renderMobile()}
        </div>
      )}
    </div>
  );
}
