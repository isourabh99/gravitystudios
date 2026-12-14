"use client";

import React, { useState } from "react";
import { Monitor, Smartphone, Braces } from "lucide-react";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";

interface ResponsivePreviewProps {
  title?: string;
  renderDesktop: () => React.ReactNode;
  renderMobile: () => React.ReactNode;
  renderApi?: () => React.ReactNode;
  defaultMode?: "desktop" | "mobile" | "api";
  mode?: "desktop" | "mobile" | "api";
  hideHeader?: boolean;
}

/**
 * Reusable Desktop / Mobile / Postman API Preview Switcher
 */
export default function ResponsivePreview({
  title = "LIVE PREVIEW",
  renderDesktop,
  renderMobile,
  renderApi,
  defaultMode = "desktop",
  mode: controlledMode,
  hideHeader = false,
}: ResponsivePreviewProps) {
  const [internalMode, setInternalMode] = useState<"desktop" | "mobile" | "api">(defaultMode);
  const mode = controlledMode ?? internalMode;
  const setMode = setInternalMode;
  const { isLight } = useAdminTheme();

  return (
    <div
      className={`p-4 border space-y-3 transition-colors ${
        isLight
          ? "bg-white border-neutral-200 text-neutral-900"
          : "bg-[#09090C] border-neutral-800 text-white"
      }`}
    >
      {!hideHeader && (
        <div
          className={`flex items-center justify-between pb-2.5 border-b ${
            isLight ? "border-neutral-200" : "border-neutral-800"
          }`}
        >
          <span
            className={`text-[11px] font-mono uppercase tracking-widest font-bold flex items-center gap-2 ${
              isLight ? "text-emerald-600" : "text-emerald-400"
            }`}
          >
            <span className="w-1.5 h-1.5 bg-emerald-500 animate-pulse" />
            <span>{mode === "api" ? "POSTMAN API PREVIEW" : title}</span>
          </span>

          {/* Icon-Only Desktop / Mobile / API Switcher */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode("desktop")}
              title="Desktop Preview"
              aria-label="Desktop Preview"
              className={`p-1 transition-colors cursor-pointer ${
                mode === "desktop"
                  ? "text-[#ED3327]"
                  : isLight
                  ? "text-neutral-400 hover:text-neutral-900"
                  : "text-neutral-500 hover:text-white"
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
                  : isLight
                  ? "text-neutral-400 hover:text-neutral-900"
                  : "text-neutral-500 hover:text-white"
              }`}
            >
              <Smartphone className="w-4 h-4" />
            </button>
            {renderApi && (
              <button
                type="button"
                onClick={() => setMode("api")}
                title="Postman API Endpoint & JSON Body"
                aria-label="Postman API Preview"
                className={`p-1 transition-colors cursor-pointer ${
                  mode === "api"
                    ? "text-[#ED3327]"
                    : isLight
                    ? "text-neutral-400 hover:text-neutral-900"
                    : "text-neutral-500 hover:text-white"
                }`}
              >
                <Braces className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {mode === "desktop" ? (
        <div
          className={`border overflow-hidden ${
            isLight ? "border-neutral-300" : "border-neutral-800"
          }`}
        >
          {renderDesktop()}
        </div>
      ) : mode === "mobile" ? (
        <div
          className={`border overflow-hidden max-w-[250px] w-full mx-auto ${isLight ? "border-neutral-300" : "border-neutral-800"
            }`}
        >
          {renderMobile()}
        </div>
      ) : (
        <div
          className={`border overflow-hidden ${
            isLight ? "border-neutral-300" : "border-neutral-800"
          }`}
        >
          {renderApi?.()}
        </div>
      )}
    </div>
  );
}
