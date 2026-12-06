"use client";

import React, { useState } from "react";
import { LayoutGrid, List } from "lucide-react";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render: (row: T, index: number) => React.ReactNode;
  className?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  keyExtractor: (row: T, index: number) => string;
  renderGridCard?: (row: T, index: number) => React.ReactNode;
  title?: string;
  subtitle?: string;
  emptyMessage?: string;
  headerActions?: React.ReactNode;
  defaultView?: "table" | "grid";
  isLight?: boolean;
}

/**
 * Reusable Grid + Table Component
 * Default view is Grid; icon-only switcher (Grid first, Table second) without borders.
 */
export default function DataTable<T>({
  data,
  columns,
  keyExtractor,
  renderGridCard,
  title,
  subtitle,
  emptyMessage = "No records found.",
  headerActions,
  defaultView = "grid",
  isLight = true,
}: DataTableProps<T>) {
  const [viewMode, setViewMode] = useState<"table" | "grid">(
    renderGridCard ? defaultView : "table"
  );

  const surfaceCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900"
    : "bg-[#09090B] border-neutral-800 text-white";
  const borderCls = isLight ? "border-neutral-200" : "border-neutral-800";
  const headBg = isLight ? "bg-neutral-50 text-neutral-500" : "bg-neutral-950 text-neutral-400";
  const rowHover = isLight ? "hover:bg-neutral-50/80" : "hover:bg-neutral-900/50";

  return (
    <div className={`border rounded-none overflow-hidden ${surfaceCls}`}>
      {/* Toolbar */}
      {(title || renderGridCard || headerActions) && (
        <div
          className={`p-4 border-b ${borderCls} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
        >
          <div>
            {title && (
              <h3 className="text-sm font-bold font-mg12-bold tracking-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs font-mono text-neutral-500 mt-0.5">{subtitle}</p>
            )}
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {renderGridCard && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  title="Grid View"
                  aria-label="Grid View"
                  className={`p-1.5 transition-colors cursor-pointer ${
                    viewMode === "grid"
                      ? "text-[#ED3327]"
                      : "text-neutral-400 hover:text-neutral-900"
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  title="Table View"
                  aria-label="Table View"
                  className={`p-1.5 transition-colors cursor-pointer ${
                    viewMode === "table"
                      ? "text-[#ED3327]"
                      : "text-neutral-400 hover:text-neutral-900"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            )}
            {headerActions}
          </div>
        </div>
      )}

      {/* Body */}
      {data.length === 0 ? (
        <div className="p-12 text-center font-mono text-xs text-neutral-500">
          {emptyMessage}
        </div>
      ) : viewMode === "grid" && renderGridCard ? (
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((row, idx) => (
            <div key={keyExtractor(row, idx)}>{renderGridCard(row, idx)}</div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className={`border-b ${borderCls} ${headBg} font-mono text-[10px] uppercase tracking-widest`}
              >
                {columns.map((col) => (
                  <th key={col.key} className={`px-4 py-3 font-semibold ${col.className || ""}`}>
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${isLight ? "divide-neutral-200" : "divide-neutral-800"}`}>
              {data.map((row, idx) => (
                <tr key={keyExtractor(row, idx)} className={`transition-colors ${rowHover}`}>
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-3.5 text-xs font-mono align-middle ${col.className || ""}`}>
                      {col.render(row, idx)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
