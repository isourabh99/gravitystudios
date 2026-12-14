"use client";

import React, { useState, useRef, useEffect } from "react";

export interface CustomSelectProps {
  label: string;
  options: string[];
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  isDark?: boolean;
  size?: "sm" | "md";
  menuPlacement?: "bottom" | "top";
}

export default function CustomSelect({
  label,
  options,
  value,
  onChange,
  placeholder = "Select...",
  className = "",
  isDark = false,
  size = "md",
  menuPlacement = "bottom",
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const labelColor = isDark ? "text-neutral-300" : "text-neutral-800";
  const buttonBase = isDark
    ? "bg-[#0D0D10] border-neutral-800 text-neutral-100 focus:border-neutral-500"
    : "bg-white border-neutral-300 text-neutral-900 focus:border-black";
  const menuBase = isDark
    ? "bg-[#121216] border-neutral-800 text-neutral-200"
    : "bg-white border-neutral-300 text-neutral-900";

  return (
    <div className={`${label ? "space-y-2 " : ""}relative ${className}`} ref={dropdownRef}>
      {label && (
        <div className="flex items-center justify-between min-h-[18px] select-none">
          <label className={`block text-[11px] sm:text-xs font-mono tracking-wider uppercase leading-none ${labelColor}`}>
            {label}
          </label>
        </div>
      )}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`group w-full border ${
          size === "sm" ? "h-9 px-3 text-xs" : "h-[46px] px-4 text-sm"
        } flex items-center justify-between gap-2 font-mg12-regular rounded-none focus:outline-none transition-all duration-200 select-none text-left cursor-pointer ${buttonBase}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className={`truncate ${!value ? (isDark ? "text-neutral-600" : "text-neutral-400") : ""}`}>
          {value || placeholder}
        </span>
        {/* Animated Double Arrow Indicator */}
        <span
          className={`text-neutral-500 text-[11px] select-none transition-transform duration-200 shrink-0 ${
            isOpen ? "rotate-180 text-[#ED3327]" : "group-hover:translate-y-0.5"
          }`}
        >
          ⇅
        </span>
      </button>

      <ul
        role="listbox"
        aria-hidden={!isOpen}
        className={`absolute left-0 right-0 ${
          menuPlacement === "top"
            ? "bottom-full mb-1 origin-bottom"
            : "top-full mt-1 origin-top"
        } border shadow-xl z-50 py-1 rounded-none max-h-60 overflow-auto transition-all duration-200 ${menuBase} ${
          isOpen
            ? "opacity-100 scale-y-100 translate-y-0 pointer-events-auto"
            : menuPlacement === "top"
            ? "opacity-0 scale-y-95 translate-y-1 pointer-events-none"
            : "opacity-0 scale-y-95 -translate-y-1 pointer-events-none"
        }`}
      >
        {options.map((opt) => {
          const isSelected = opt === value;
          return (
            <li
              key={opt}
              role="option"
              aria-selected={isSelected}
              onClick={() => {
                onChange(opt);
                setIsOpen(false);
              }}
              className={`${
                size === "sm" ? "px-3 py-2 text-xs hover:pl-4" : "px-4 py-2.5 text-sm hover:pl-5"
              } font-mg12-regular cursor-pointer transition-all duration-150 flex items-center justify-between ${
                isSelected
                  ? isDark
                    ? "bg-neutral-800 text-white font-medium"
                    : "bg-neutral-100 text-black font-medium"
                  : isDark
                  ? "text-neutral-300 hover:bg-neutral-800/60 hover:text-white"
                  : "text-neutral-700 hover:bg-neutral-50 hover:text-black"
              }`}
            >
              <span className="truncate">{opt}</span>
              {isSelected && <span className="text-[11px] text-[#ED3327] shrink-0">✓</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
