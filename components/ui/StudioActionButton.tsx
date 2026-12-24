"use client";

import React from "react";
import Link from "next/link";

export type StudioActionType =
  | "edit"
  | "view"
  | "delete"
  | "add"
  | "menu"
  | "close"
  | "refresh";

export interface StudioActionButtonProps {
  action: StudioActionType;
  onClick?: (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  href?: string;
  target?: string;
  rel?: string;
  isDark?: boolean;
  size?: "sm" | "md" | "lg";
  bordered?: boolean;
  loading?: boolean;
  disabled?: boolean;
  label?: string;
  title?: string;
  ariaLabel?: string;
  className?: string;
}

function ActionSvg({
  action,
  loading,
  isDark,
  size = "md",
}: {
  action: StudioActionType;
  loading?: boolean;
  isDark: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const colorCls =
    action === "delete"
      ? isDark
        ? "text-neutral-300 group-hover/action:text-white group-active/action:text-white"
        : "text-neutral-800 group-hover/action:text-white group-active/action:text-white"
      : action === "view"
        ? isDark
          ? "text-white group-hover/action:text-white group-active/action:text-white"
          : "text-neutral-900 group-hover/action:text-white group-active/action:text-white"
        : isDark
          ? "text-white group-hover/action:text-black group-active/action:text-black"
          : "text-neutral-900 group-hover/action:text-black group-active/action:text-black";

  let animCls = "transition-colors duration-200 ease-out";
  if (action === "close" || action === "add") {
    animCls = "transition-transform duration-300 ease-out group-hover/action:rotate-90 group-active/action:rotate-90";
  } else if (action === "refresh") {
    animCls = loading
      ? "animate-spin"
      : "transition-transform duration-500 ease-out group-hover/action:rotate-180 group-active/action:rotate-180";
  } else if (action === "menu") {
    animCls = "transition-transform duration-300 ease-out group-hover/action:scale-110 group-active/action:scale-110";
  }

  const iconSizeCls =
    size === "lg" && (action === "close" || action === "menu") ? "w-6 h-6" : "w-4 h-4";

  const commonProps = {
    className: `relative z-10 ${iconSizeCls} shrink-0 ${animCls} ${colorCls}`,
    fill: "none",
    viewBox: "0 0 24 24",
    stroke: "currentColor",
    strokeWidth: 1.9,
  };

  switch (action) {
    case "close":
      return (
        <svg {...commonProps}>
          <path strokeLinecap="square" strokeLinejoin="miter" d="M6 18L18 6M6 6l12 12" />
        </svg>
      );
    case "menu":
      return (
        <svg {...commonProps}>
          <path strokeLinecap="square" strokeLinejoin="miter" d="M4 7h16M4 12h12M4 17h16" />
        </svg>
      );
    case "add":
      return (
        <svg {...commonProps}>
          <path strokeLinecap="square" strokeLinejoin="miter" d="M12 5v14M5 12h14" />
        </svg>
      );
    case "refresh":
      return (
        <svg {...commonProps}>
          <path
            strokeLinecap="square"
            strokeLinejoin="miter"
            d="M21 12a9 9 0 1 1-2.64-6.36M21 4v5h-5"
          />
        </svg>
      );
    case "edit":
      return (
        <svg {...commonProps}>
          <path
            strokeLinecap="square"
            strokeLinejoin="miter"
            d="M16.5 3.5l4 4L7 21H3v-4L16.5 3.5zM13.5 6.5l4 4"
          />
        </svg>
      );
    case "view":
      return (
        <svg {...commonProps}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12s-3.75 6.75-9.75 6.75S2.25 12 2.25 12z"
          />
          <circle cx="12" cy="12" r="2.75" />
        </svg>
      );
    case "delete":
      return (
        <svg {...commonProps}>
          <path
            strokeLinecap="square"
            strokeLinejoin="miter"
            d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"
          />
        </svg>
      );
  }
}

export default function StudioActionButton({
  action,
  onClick,
  href,
  target,
  rel,
  isDark = false,
  size = "sm",
  bordered = true,
  loading = false,
  disabled = false,
  label,
  title,
  ariaLabel,
  className = "",
}: StudioActionButtonProps) {
  const sizeCls = label
    ? size === "lg"
      ? "h-[46px] px-4 text-xs"
      : size === "md"
        ? "h-10 px-3.5 text-xs"
        : "h-9 px-3 text-[11px]"
    : size === "lg"
      ? "w-[46px] h-[46px]"
      : size === "md"
        ? "w-10 h-10"
        : "w-9 h-9";

  const surfaceCls = bordered
    ? isDark
      ? "bg-[#0D0D10] border border-neutral-800"
      : "bg-white border border-neutral-300"
    : "bg-transparent border-0";

  const circleFillCls =
    action === "delete"
      ? "bg-[#ED3327]"
      : action === "edit"
        ? "bg-amber-400"
        : action === "view"
          ? "bg-blue-600"
          : isDark
            ? "bg-white"
            : "bg-neutral-200";

  const labelColorCls =
    action === "delete"
      ? isDark
        ? "text-neutral-300 group-hover/action:text-white"
        : "text-neutral-800 group-hover/action:text-white"
      : action === "view"
        ? isDark
          ? "text-white group-hover/action:text-white"
          : "text-neutral-900 group-hover/action:text-white"
        : isDark
          ? "text-white group-hover/action:text-black"
          : "text-neutral-900 group-hover/action:text-black";

  const baseCls = `group/action relative inline-flex items-center justify-center gap-2 rounded-none overflow-hidden cursor-pointer focus:outline-none transition-colors duration-200 select-none shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${sizeCls} ${surfaceCls} ${className}`;

  const content = (
    <>
      <span
        className={`absolute w-2.5 h-2.5 rounded-full scale-0 group-hover/action:scale-[6.5] group-active/action:scale-[6.5] transition-transform duration-500 ease-out origin-center pointer-events-none ${circleFillCls}`}
        aria-hidden="true"
      />
      <ActionSvg action={action} loading={loading} isDark={isDark} size={size} />
      {label && (
        <span
          className={`relative z-10 font-mono uppercase tracking-wider font-semibold transition-colors duration-300 ${labelColorCls}`}
        >
          {label}
        </span>
      )}
    </>
  );

  if (href) {
    if (target === "_blank") {
      return (
        <a
          href={href}
          target={target}
          rel={rel || "noopener noreferrer"}
          onClick={onClick}
          title={title}
          aria-label={ariaLabel || title || action}
          className={baseCls}
        >
          {content}
        </a>
      );
    }
    return (
      <Link
        href={href}
        onClick={onClick}
        title={title}
        aria-label={ariaLabel || title || action}
        className={baseCls}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel || title || action}
      className={baseCls}
    >
      {content}
    </button>
  );
}
