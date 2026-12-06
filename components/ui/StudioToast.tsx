"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";
import StudioActionButton from "@/components/ui/StudioActionButton";

export type StudioToastType = "success" | "error" | "warning" | "info";

export interface StudioToastInput {
  type: StudioToastType;
  message: string;
  title?: string;
  duration?: number;
}

interface StudioToastItem extends StudioToastInput {
  id: string;
}

interface StudioToastContextValue {
  showToast: (toast: StudioToastInput) => void;
  dismissToast: (id: string) => void;
}

const StudioToastContext = createContext<StudioToastContextValue>({
  showToast: () => {},
  dismissToast: () => {},
});

export function useStudioToast() {
  return useContext(StudioToastContext);
}

const TYPE_CONFIG: Record<
  StudioToastType,
  {
    label: string;
    accent: string;
    borderDark: string;
    borderLight: string;
    iconCls: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  success: {
    label: "SUCCESS",
    accent: "bg-emerald-500",
    borderDark: "border-emerald-500/40",
    borderLight: "border-emerald-600/40",
    iconCls: "text-emerald-500",
    Icon: CheckCircle2,
  },
  error: {
    label: "ERROR",
    accent: "bg-[#ED3327]",
    borderDark: "border-[#ED3327]/50",
    borderLight: "border-[#ED3327]/50",
    iconCls: "text-[#ED3327]",
    Icon: XCircle,
  },
  warning: {
    label: "WARNING",
    accent: "bg-amber-500",
    borderDark: "border-amber-500/40",
    borderLight: "border-amber-600/40",
    iconCls: "text-amber-500",
    Icon: AlertTriangle,
  },
  info: {
    label: "INFO",
    accent: "bg-blue-500",
    borderDark: "border-blue-500/40",
    borderLight: "border-blue-600/40",
    iconCls: "text-blue-500",
    Icon: Info,
  },
};

export function StudioToastProvider({
  children,
  isDark = true,
}: {
  children: React.ReactNode;
  isDark?: boolean;
}) {
  const [toasts, setToasts] = useState<StudioToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type, message, title, duration = 4000 }: StudioToastInput) => {
      if (!message) return;
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message, title, duration }]);
      if (duration > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, duration);
      }
    },
    []
  );

  return (
    <StudioToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      {/* Floating Sharp-Edged Studio Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 w-[calc(100vw-2.5rem)] max-w-sm pointer-events-none select-none"
        >
          {toasts.map((toast) => {
            const cfg = TYPE_CONFIG[toast.type];
            const Icon = cfg.Icon;

            return (
              <div
                key={toast.id}
                role="status"
                className={`pointer-events-auto relative overflow-hidden rounded-none border shadow-2xl transition-all duration-200 ${
                  isDark
                    ? `bg-[#09090C] text-white ${cfg.borderDark}`
                    : `bg-white text-neutral-900 ${cfg.borderLight}`
                }`}
              >
                {/* Left Sharp Accent Strip */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${cfg.accent}`} />

                <div className="pl-4 pr-2 py-3 flex items-start gap-3">
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${cfg.iconCls}`} />

                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-mono font-bold tracking-widest uppercase ${cfg.iconCls}`}
                      >
                        {toast.title || cfg.label}
                      </span>
                    </div>
                    <p
                      className={`text-xs font-mono leading-relaxed break-words ${
                        isDark ? "text-neutral-200" : "text-neutral-700"
                      }`}
                    >
                      {toast.message}
                    </p>
                  </div>

                  <StudioActionButton
                    action="close"
                    size="sm"
                    bordered={false}
                    isDark={isDark}
                    onClick={() => dismissToast(toast.id)}
                    title="Dismiss"
                    ariaLabel="Dismiss notification"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </StudioToastContext.Provider>
  );
}
