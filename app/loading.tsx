import React from "react";

export default function WebsiteLoadingSkeleton() {
  return (
    <div className="min-h-screen w-full bg-black text-white flex flex-col justify-between px-6 sm:px-12 py-8 select-none">
      {/* Top Bar Skeleton */}
      <div className="max-w-8xl mx-auto w-full flex items-center justify-between">
        <div className="h-6 w-36 bg-neutral-900 animate-pulse" />
        <div className="h-6 w-8 bg-neutral-900 animate-pulse" />
      </div>

      {/* Center Content Skeleton */}
      <div className="max-w-8xl mx-auto w-full space-y-6 my-auto py-16">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-[#ED3327] animate-pulse" />
          <div className="h-3 w-32 bg-neutral-900 animate-pulse" />
        </div>
        <div className="h-12 sm:h-16 w-3/4 max-w-2xl bg-neutral-900 animate-pulse" />
        <div className="h-4 w-2/3 max-w-xl bg-neutral-900/80 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aspect-[16/10] bg-neutral-900/70 border border-neutral-800/60 animate-pulse" />
          ))}
        </div>
      </div>

      {/* Bottom Bar Skeleton */}
      <div className="max-w-8xl mx-auto w-full flex items-center justify-between border-t border-neutral-900 pt-6">
        <div className="h-3 w-40 bg-neutral-900 animate-pulse" />
        <div className="h-3 w-24 bg-neutral-900 animate-pulse" />
      </div>
    </div>
  );
}
