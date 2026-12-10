"use client";

import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import StudioActionButton from "@/components/ui/StudioActionButton";
import Button from "@/components/ui/Button";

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

export interface StudioConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning";
}

interface StudioToastContextValue {
  showToast: (toast: StudioToastInput) => void;
  dismissToast: (id: string) => void;
  confirm: (options: StudioConfirmOptions) => Promise<boolean>;
}

const StudioToastContext = createContext<StudioToastContextValue>({
  showToast: () => {},
  dismissToast: () => {},
  confirm: async () => false,
});

export function useStudioToast() {
  return useContext(StudioToastContext);
}

export function useConfirm() {
  return useContext(StudioToastContext).confirm;
}

function AnimatedToastIcon({ type }: { type: StudioToastType }) {
  if (type === "success") {
    return (
      <div className="relative w-7 h-7 flex items-center justify-center shrink-0">
        <motion.span
          initial={{ scale: 0.6, opacity: 0.7 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.85, ease: "easeOut" }}
          className="absolute inset-0 bg-emerald-500/30"
        />
        <div className="w-7 h-7 border border-emerald-500/50 bg-emerald-500/15 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-emerald-500" fill="none">
            <motion.circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeWidth="1.75"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            />
            <motion.path
              d="M8.5 12.5l2.5 2.5 4.8-5.2"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
              strokeLinejoin="miter"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.28, delay: 0.18, ease: "easeOut" }}
            />
          </svg>
        </div>
      </div>
    );
  }

  if (type === "error") {
    return (
      <motion.div
        initial={{ x: 0 }}
        animate={{ x: [0, -4, 4, -3, 3, 0] }}
        transition={{ duration: 0.42, ease: "easeInOut" }}
        className="relative w-7 h-7 flex items-center justify-center shrink-0"
      >
        <motion.span
          initial={{ scale: 0.7, opacity: 0.7 }}
          animate={{ scale: 1.45, opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute inset-0 bg-[#ED3327]/35"
        />
        <div className="w-7 h-7 border border-[#ED3327]/60 bg-[#ED3327]/15 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#ED3327]" fill="none">
            <motion.path
              d="M15 9l-6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            />
            <motion.path
              d="M9 9l6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.22, delay: 0.14, ease: "easeOut" }}
            />
          </svg>
        </div>
      </motion.div>
    );
  }

  if (type === "warning") {
    return (
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: [0.8, 1.08, 1] }}
        transition={{ duration: 0.35 }}
        className="w-7 h-7 border border-amber-500/50 bg-amber-500/15 flex items-center justify-center shrink-0"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 text-amber-500" fill="none">
          <motion.path
            d="M12 4L3 20h18L12 4z"
            stroke="currentColor"
            strokeWidth="1.75"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4 }}
          />
          <path d="M12 10v4" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
          <circle cx="12" cy="17" r="1" fill="currentColor" />
        </svg>
      </motion.div>
    );
  }

  return (
    <div className="w-7 h-7 border border-blue-500/50 bg-blue-500/15 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-blue-500" fill="none">
        <motion.circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth="1.75"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.35 }}
        />
        <path d="M12 11v5" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
        <circle cx="12" cy="8" r="1" fill="currentColor" />
      </svg>
    </div>
  );
}

const TYPE_CONFIG: Record<
  StudioToastType,
  {
    label: string;
    accent: string;
    borderDark: string;
    borderLight: string;
    textCls: string;
  }
> = {
  success: {
    label: "SUCCESS",
    accent: "bg-emerald-500",
    borderDark: "border-emerald-500/40",
    borderLight: "border-emerald-600/40",
    textCls: "text-emerald-500",
  },
  error: {
    label: "ERROR",
    accent: "bg-[#ED3327]",
    borderDark: "border-[#ED3327]/50",
    borderLight: "border-[#ED3327]/50",
    textCls: "text-[#ED3327]",
  },
  warning: {
    label: "WARNING",
    accent: "bg-amber-500",
    borderDark: "border-amber-500/40",
    borderLight: "border-amber-600/40",
    textCls: "text-amber-500",
  },
  info: {
    label: "INFO",
    accent: "bg-blue-500",
    borderDark: "border-blue-500/40",
    borderLight: "border-blue-600/40",
    textCls: "text-blue-500",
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
  const [confirmState, setConfirmState] = useState<StudioConfirmOptions | null>(null);
  const confirmResolverRef = useRef<((value: boolean) => void) | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type, message, title, duration = 4200 }: StudioToastInput) => {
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

  const confirm = useCallback((options: StudioConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      confirmResolverRef.current = resolve;
      setConfirmState(options);
    });
  }, []);

  const resolveConfirm = (result: boolean) => {
    setConfirmState(null);
    confirmResolverRef.current?.(result);
    confirmResolverRef.current = null;
  };

  return (
    <StudioToastContext.Provider value={{ showToast, dismissToast, confirm }}>
      {children}

      {/* Global Sharp-Edged Confirmation Modal */}
      <AnimatePresence>
        {confirmState && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => resolveConfirm(false)}
            className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 select-none"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md border rounded-none shadow-2xl overflow-hidden ${
                isDark
                  ? "bg-[#09090C] border-neutral-800 text-white"
                  : "bg-white border-neutral-300 text-neutral-900"
              }`}
            >
              <div className="h-1 w-full bg-[#ED3327]" />
              <div className="p-6 space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 border border-[#ED3327]/50 bg-[#ED3327]/15 flex items-center justify-center shrink-0 text-[#ED3327]">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#ED3327] block">
                      CONFIRMATION REQUIRED
                    </span>
                    <h3 className="text-base font-bold tracking-tight">
                      {confirmState.title || "Confirm Delete Action"}
                    </h3>
                    <p
                      className={`text-xs font-mono leading-relaxed pt-1 ${
                        isDark ? "text-neutral-400" : "text-neutral-600"
                      }`}
                    >
                      {confirmState.message}
                    </p>
                  </div>
                </div>

                <div
                  className={`flex items-center justify-end gap-3 pt-4 border-t ${
                    isDark ? "border-neutral-800" : "border-neutral-200"
                  }`}
                >
                  <Button
                    type="button"
                    variant="outline"
                    shape="square"
                    onClick={() => resolveConfirm(false)}
                    className="!py-2 !px-4 text-xs font-mono uppercase"
                  >
                    {confirmState.cancelLabel || "Cancel"}
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    shape="square"
                    onClick={() => resolveConfirm(true)}
                    className="!py-2 !px-5 text-xs font-mono uppercase font-bold"
                  >
                    {confirmState.confirmLabel || "Confirm Delete"}
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Animated Sharp-Edged Studio Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 w-[calc(100vw-2.5rem)] max-w-sm pointer-events-none select-none"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => {
            const cfg = TYPE_CONFIG[toast.type];
            const durSec = (toast.duration || 4200) / 1000;

            return (
              <motion.div
                key={toast.id}
                layout
                role="status"
                initial={{ opacity: 0, y: 20, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.94 }}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                className={`pointer-events-auto relative overflow-hidden rounded-none border shadow-2xl ${
                  isDark
                    ? `bg-[#09090C]/95 backdrop-blur-md text-white ${cfg.borderDark}`
                    : `bg-white/95 backdrop-blur-md text-neutral-900 ${cfg.borderLight}`
                }`}
              >
                {/* Left Sharp Accent Strip */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${cfg.accent}`} />

                <div className="pl-3.5 pr-2 py-3 flex items-start gap-3">
                  <AnimatedToastIcon type={toast.type} />

                  <div className="flex-1 min-w-0 space-y-0.5 pt-0.5">
                    <span
                      className={`text-[10px] font-mono font-bold tracking-widest uppercase block ${cfg.textCls}`}
                    >
                      {toast.title || cfg.label}
                    </span>
                    <p
                      className={`text-xs font-mono leading-snug break-words ${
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

                {/* Animated Countdown Progress Bar */}
                {(toast.duration ?? 4200) > 0 && (
                  <motion.div
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: durSec, ease: "linear" }}
                    style={{ transformOrigin: "left" }}
                    className={`h-[2px] w-full ${cfg.accent} opacity-80`}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </StudioToastContext.Provider>
  );
}
