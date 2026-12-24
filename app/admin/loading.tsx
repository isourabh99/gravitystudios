import React from "react";

export default function AdminLoadingSkeleton() {
  return (
    <div className="space-y-5 pb-10 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-500/20">
        <div className="flex items-center gap-3">
          <div className="h-3 w-24 bg-neutral-500/20" />
          <div className="h-5 w-40 bg-neutral-500/25" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-24 bg-neutral-500/20" />
          <div className="h-8 w-28 bg-neutral-500/25" />
        </div>
      </div>

      {/* Search / Filter Bar Skeleton */}
      <div className="p-4 border border-neutral-500/20 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="h-10 md:col-span-2 bg-neutral-500/15" />
        <div className="h-10 bg-neutral-500/15" />
      </div>

      {/* Table Rows Skeleton */}
      <div className="border border-neutral-500/20 divide-y divide-neutral-500/15">
        <div className="h-10 bg-neutral-500/10" />
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="p-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="h-4 w-6 bg-neutral-500/20 shrink-0" />
              <div className="w-12 h-8 bg-neutral-500/20 shrink-0" />
              <div className="space-y-1.5 flex-1 max-w-xs">
                <div className="h-3.5 w-3/4 bg-neutral-500/25" />
                <div className="h-2.5 w-1/2 bg-neutral-500/15" />
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-9 h-9 bg-neutral-500/15" />
              <div className="w-9 h-9 bg-neutral-500/15" />
              <div className="w-9 h-9 bg-neutral-500/15" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
