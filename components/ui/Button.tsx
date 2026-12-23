"use client";

import React from "react";
import Link from "next/link";

export interface ButtonProps {
  children: React.ReactNode;
  variant?:
    | "brand"
    | "outline"
    | "outline-white"
    | "ghost"
    | "white"
    | "white-green"
    | "dark"
    | "success"
    | "danger"
    | "info"
    | "warning";
  shape?: "square" | "pill" | "rounded";
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  target?: string;
  rel?: string;
  title?: string;
}

/**
 * Global Studio Button
 * Clean 1px border matching variant color, 0-to-100% bottom-to-top shutter fill,
 * and rolling slot text animation on hover.
 */
export default function Button({
  children,
  variant = "brand",
  shape = "square",
  size = "md",
  href,
  className = "",
  onClick,
  type = "button",
  disabled = false,
  target,
  rel,
  title,
}: ButtonProps) {
  const shapeClasses = shape === "pill" ? "rounded-full" : "rounded-none";

  const sizeClasses =
    size === "sm"
      ? "px-3.5 py-2 text-[11px]"
      : size === "lg"
        ? "px-9 py-4 text-xs sm:text-[13px]"
        : "px-6 py-3 text-xs";

  const baseClasses = `group relative inline-flex items-center justify-center font-mono tracking-widest uppercase font-semibold select-none cursor-pointer overflow-hidden transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${shapeClasses} ${sizeClasses} ${className}`;

  // Variant surface, matching border, and shutter fill colors
  let containerColors = "bg-black text-white border border-black hover:border-[#ED3327]";
  let shutterFillColor = "bg-[#ED3327]";
  let hoverTextColor = "group-hover:text-white";

  if (variant === "outline") {
    containerColors = "bg-white text-black border border-black hover:border-black";
    shutterFillColor = "bg-black";
    hoverTextColor = "group-hover:text-white";
  } else if (variant === "outline-white") {
    containerColors = "bg-transparent text-white border border-white hover:border-white";
    shutterFillColor = "bg-white";
    hoverTextColor = "group-hover:text-black";
  } else if (variant === "white") {
    containerColors = "bg-white text-black border border-white hover:border-[#ED3327]";
    shutterFillColor = "bg-[#ED3327]";
    hoverTextColor = "group-hover:text-white";
  } else if (variant === "dark") {
    containerColors = "bg-[#0D0D10] text-white border border-neutral-700 hover:border-[#ED3327]";
    shutterFillColor = "bg-[#ED3327]";
    hoverTextColor = "group-hover:text-white";
  } else if (variant === "white-green") {
    containerColors = "bg-white text-black border border-neutral-300 hover:border-emerald-600";
    shutterFillColor = "bg-emerald-600";
    hoverTextColor = "group-hover:text-white";
  } else if (variant === "success") {
    containerColors = "bg-emerald-600 text-white border border-emerald-600 hover:border-emerald-700";
    shutterFillColor = "bg-emerald-700";
    hoverTextColor = "group-hover:text-white";
  } else if (variant === "danger") {
    containerColors = "bg-[#ED3327] text-white border border-[#ED3327] hover:border-rose-700";
    shutterFillColor = "bg-rose-700";
    hoverTextColor = "group-hover:text-white";
  } else if (variant === "info") {
    containerColors = "bg-blue-600 text-white border border-blue-600 hover:border-blue-700";
    shutterFillColor = "bg-blue-700";
    hoverTextColor = "group-hover:text-white";
  } else if (variant === "warning") {
    containerColors = "bg-amber-500 text-black border border-amber-500 hover:border-amber-600";
    shutterFillColor = "bg-amber-600";
    hoverTextColor = "group-hover:text-white";
  } else if (variant === "ghost") {
    containerColors = "bg-transparent text-neutral-700 border border-transparent hover:border-transparent";
    shutterFillColor = "bg-black/5";
    hoverTextColor = "group-hover:text-black";
  }

  const buttonInner = (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${shutterFillColor} translate-y-[105%] opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] z-0`}
      />

      <span
        className={`relative z-10 inline-flex items-center justify-center overflow-hidden h-[1.35em] leading-none transition-colors duration-300 ${hoverTextColor}`}
      >
        <span className="inline-flex items-center gap-2 transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-[150%] group-hover:opacity-0">
          {children}
        </span>
        <span className="absolute inset-0 inline-flex items-center justify-center gap-2 translate-y-[150%] opacity-0 transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0 group-hover:opacity-100">
          {children}
        </span>
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        onClick={onClick}
        target={target}
        rel={rel}
        title={title}
        className={`${baseClasses} ${containerColors}`}
      >
        {buttonInner}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`${baseClasses} ${containerColors}`}
    >
      {buttonInner}
    </button>
  );
}
