"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, User, ImagePlus, Eye, Camera, Trash2, X, Film } from "lucide-react";
import { useConfirm } from "@/components/ui/StudioToast";

export interface StudioFileUploadProps {
  value?: string;
  onChange: (dataUrl: string) => void;
  onClear?: () => void;
  variant?: "avatar" | "dropzone";
  label?: string;
  hint?: string;
  recommendedDimensions?: string;
  maxSizeLabel?: string;
  previewAspect?: "16/10" | "16/9" | "square" | "none";
  mediaType?: "image" | "video";
  accept?: string;
  isDark?: boolean;
  className?: string;
}

/**
 * Reusable Animated Studio File & Social-Style Avatar Upload Component
 * Supports View Photo (Lightbox), Change Photo, Remove Photo, and Web-Matched Dimension Previews.
 */
export default function StudioFileUpload({
  value = "",
  onChange,
  onClear,
  variant = "avatar",
  label = "Upload File",
  hint = "PNG, JPG, WEBP",
  recommendedDimensions,
  maxSizeLabel,
  previewAspect = "none",
  mediaType = "image",
  accept = "image/*",
  isDark = true,
  className = "",
}: StudioFileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const confirm = useConfirm();

  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [actualDims, setActualDims] = useState<string | null>(null);

  useEffect(() => {
    setActualDims(null);
  }, [value]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const readFile = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    readFile(file);
  };

  const handleAvatarClick = () => {
    if (value) {
      setMenuOpen((prev) => !prev);
    } else {
      inputRef.current?.click();
    }
  };

  const handleRemovePhoto = async () => {
    setMenuOpen(false);
    const ok = await confirm({
      title: "Remove Profile Photo",
      message: "Are you sure you want to remove your profile photo?",
      confirmLabel: "Remove Photo",
      cancelLabel: "Keep Photo",
    });
    if (ok && onClear) {
      onClear();
    }
  };

  const cornerColor = isDragging
    ? "border-[#ED3327]"
    : isHovered
    ? isDark
      ? "border-white"
      : "border-black"
    : isDark
    ? "border-neutral-700"
    : "border-neutral-400";

  if (variant === "avatar") {
    return (
      <div ref={menuRef} className={`relative inline-block ${className}`}>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={(e) => {
            readFile(e.target.files?.[0]);
            e.target.value = "";
          }}
          className="hidden"
        />

        <motion.div
          onClick={handleAvatarClick}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          whileTap={{ scale: 0.97 }}
          className={`relative w-24 h-24 border cursor-pointer overflow-hidden flex items-center justify-center transition-colors select-none ${
            isDragging
              ? "border-[#ED3327] bg-[#ED3327]/10"
              : isDark
              ? "bg-[#050507] border-neutral-800 hover:border-neutral-600"
              : "bg-neutral-100 border-neutral-300 hover:border-neutral-500"
          }`}
          title={value ? "Click for photo options" : "Click or drag & drop photo"}
        >
          {/* Animated Corner Brackets */}
          <span className={`absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 transition-colors pointer-events-none z-20 ${cornerColor}`} />
          <span className={`absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 transition-colors pointer-events-none z-20 ${cornerColor}`} />
          <span className={`absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 transition-colors pointer-events-none z-20 ${cornerColor}`} />
          <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 transition-colors pointer-events-none z-20 ${cornerColor}`} />

          <AnimatePresence mode="wait">
            {value ? (
              <motion.img
                key={value.slice(0, 48)}
                src={value}
                alt="Profile avatar"
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="w-full h-full object-cover"
              />
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center gap-1.5 text-neutral-500"
              >
                <motion.div
                  animate={isHovered || isDragging ? { y: -2, scale: 1.06 } : { y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 350, damping: 20 }}
                >
                  <User className="w-7 h-7" />
                </motion.div>
                <span className="text-[9px] font-mono uppercase tracking-widest">
                  ADD PHOTO
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom-Right Social Camera Badge */}
          <div
            className={`absolute bottom-1 right-1 w-6 h-6 border flex items-center justify-center z-20 transition-colors ${
              isDark
                ? "bg-black/90 border-neutral-700 text-white"
                : "bg-white/95 border-neutral-300 text-neutral-900"
            }`}
          >
            <Camera className="w-3 h-3 text-[#ED3327]" />
          </div>

          {/* Hover Overlay */}
          <motion.div
            initial={false}
            animate={{ opacity: isHovered || isDragging ? 1 : 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/65 backdrop-blur-[1px] flex flex-col items-center justify-center gap-1 text-white z-10 pointer-events-none"
          >
            <Upload className="w-4 h-4 text-[#ED3327]" />
            <span className="text-[9px] font-mono uppercase tracking-wider font-bold">
              {value ? "OPTIONS" : "UPLOAD"}
            </span>
          </motion.div>
        </motion.div>

        {/* Social-Media Style 3-Option Popover Menu */}
        <AnimatePresence>
          {menuOpen && value && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.14 }}
              className={`absolute left-0 top-full mt-2 w-48 border rounded-none shadow-2xl z-50 divide-y ${
                isDark
                  ? "bg-[#09090C] border-neutral-800 divide-neutral-800 text-white"
                  : "bg-white border-neutral-300 divide-neutral-200 text-neutral-900"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setLightboxOpen(true);
                }}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-mono text-left transition-colors cursor-pointer ${
                  isDark ? "hover:bg-neutral-900" : "hover:bg-neutral-100"
                }`}
              >
                <Eye className="w-3.5 h-3.5 text-blue-500" />
                <span>View Photo</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  inputRef.current?.click();
                }}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-mono text-left transition-colors cursor-pointer ${
                  isDark ? "hover:bg-neutral-900" : "hover:bg-neutral-100"
                }`}
              >
                <Camera className="w-3.5 h-3.5 text-emerald-500" />
                <span>Change Photo</span>
              </button>

              {onClear && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-mono text-left text-rose-500 transition-colors cursor-pointer ${
                    isDark ? "hover:bg-rose-950/30" : "hover:bg-rose-50"
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Photo</span>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* View Photo Lightbox Modal */}
        <AnimatePresence>
          {lightboxOpen && value && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxOpen(false)}
              className="fixed inset-0 z-[130] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                onClick={(e) => e.stopPropagation()}
                className={`relative max-w-md w-full border p-2 ${
                  isDark ? "bg-[#09090C] border-neutral-800" : "bg-white border-neutral-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close photo preview"
                  className="absolute top-4 right-4 z-10 w-8 h-8 bg-black/80 text-white border border-neutral-700 flex items-center justify-center hover:bg-[#ED3327] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={value}
                  alt="Profile photo preview"
                  className="w-full max-h-[70vh] object-contain"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Reusable Dropzone Variant with Optional Web-Matched Dimension Preview
  const aspectCls =
    previewAspect === "16/10"
      ? "aspect-[16/10]"
      : previewAspect === "16/9"
      ? "aspect-video"
      : previewAspect === "square"
      ? "aspect-square max-w-[240px]"
      : "";

  const metaLine = [
    recommendedDimensions ? `Recommended: ${recommendedDimensions}` : null,
    maxSizeLabel ? maxSizeLabel : null,
    actualDims ? `Actual: ${actualDims}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className={`space-y-2 ${className}`}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(e) => {
          readFile(e.target.files?.[0]);
          e.target.value = "";
        }}
        className="hidden"
      />

      {previewAspect !== "none" && value && (
        <div
          className={`relative w-full overflow-hidden border ${aspectCls} ${
            isDark ? "border-neutral-800 bg-black" : "border-neutral-300 bg-neutral-100"
          }`}
        >
          {mediaType === "video" ? (
            <video
              src={value}
              controls
              muted
              playsInline
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                if (v.videoWidth && v.videoHeight) {
                  setActualDims(`${v.videoWidth} × ${v.videoHeight} px`);
                }
              }}
              className="w-full h-full object-cover"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={label}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth && img.naturalHeight) {
                  setActualDims(`${img.naturalWidth} × ${img.naturalHeight} px`);
                }
              }}
              className="w-full h-full object-cover"
            />
          )}
          {actualDims && (
            <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/80 text-white text-[10px] font-mono border border-neutral-700">
              {actualDims}
            </span>
          )}
          {onClear && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              title="Remove media"
              className="absolute top-2 right-2 w-7 h-7 bg-black/80 text-white border border-neutral-700 flex items-center justify-center hover:bg-[#ED3327] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <motion.div
        onClick={() => inputRef.current?.click()}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        whileTap={{ scale: 0.99 }}
        className={`relative border border-dashed p-3.5 cursor-pointer flex items-center justify-between gap-3 transition-colors ${
          isDragging
            ? "border-[#ED3327] bg-[#ED3327]/10"
            : isDark
            ? "border-neutral-800 bg-[#0D0D10] hover:border-neutral-600"
            : "border-neutral-300 bg-white hover:border-neutral-500"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 border flex items-center justify-center shrink-0 overflow-hidden ${
              isDark ? "border-neutral-800 bg-black" : "border-neutral-300 bg-neutral-50"
            }`}
          >
            {value && mediaType === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt="Preview" className="w-full h-full object-cover" />
            ) : mediaType === "video" ? (
              <Film className="w-4 h-4 text-[#ED3327]" />
            ) : (
              <ImagePlus className="w-4 h-4 text-[#ED3327]" />
            )}
          </div>
          <div className="min-w-0">
            <div className={`text-xs font-mono font-bold truncate ${isDark ? "text-white" : "text-neutral-900"}`}>
              {label}
            </div>
            <div className="text-[10px] font-mono text-neutral-500 truncate">
              {metaLine || hint}
            </div>
          </div>
        </div>
        <span className="text-[10px] font-mono uppercase tracking-wider text-[#ED3327] shrink-0">
          {value ? "REPLACE" : "BROWSE"}
        </span>
      </motion.div>
    </div>
  );
}
