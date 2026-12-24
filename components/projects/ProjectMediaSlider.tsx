"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Project, ProjectMediaItem } from "@/data/projectsData";
import ProjectMediaCard from "@/components/projects/ProjectMediaCard";

export interface ProjectMediaSliderProps {
  project: Project;
  isHovered: boolean;
  className?: string;
}

export default function ProjectMediaSlider({
  project,
  isHovered,
  className = "",
}: ProjectMediaSliderProps) {
  const mediaList = useMemo<ProjectMediaItem[]>(() => {
    const raw = [project?.video, ...(Array.isArray(project?.images) ? project.images : [])];
    return raw.filter((m): m is ProjectMediaItem => Boolean(m && (m.src || m.poster)));
  }, [project?.video, project?.images]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-slide every 2 seconds (2000ms); pause on hover without resetting slide
  useEffect(() => {
    if (!isHovered) {
      setActiveIndex(0);
      return;
    }
    if (isPaused || mediaList.length <= 1) {
      return;
    }

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % mediaList.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [isHovered, isPaused, mediaList.length]);

  const safeIndex = mediaList.length > 0 ? activeIndex % mediaList.length : 0;
  const currentMedia = mediaList[safeIndex];

  if (!currentMedia) {
    return (
      <div
        className={`relative w-full aspect-16/10 overflow-hidden bg-neutral-900 border border-neutral-800 rounded-none shadow-2xl select-none flex items-center justify-center ${className}`}
      >
        <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
          Loading media...
        </span>
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={`relative w-full aspect-16/10 overflow-hidden bg-neutral-900 border border-neutral-800 rounded-none shadow-2xl select-none ${className}`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentMedia.id || "slide"}-${safeIndex}`}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full"
        >
          <ProjectMediaCard
            media={currentMedia}
            projectId={project.number}
            projectSlug={project.slug}
            className="w-full h-full border-none rounded-none"
          />
        </motion.div>
      </AnimatePresence>

      {/* Top Right: Progress Indicators (Auto 2s Slide Pagination) */}
      <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5 px-2 py-1 bg-black/80 backdrop-blur-md rounded-none border border-white/10">
        <span className="font-mono text-[9px] text-neutral-300 mr-1 select-none">
          {String(safeIndex + 1).padStart(2, "0")}/{String(mediaList.length).padStart(2, "0")}
        </span>
        {mediaList.map((m, idx) => (
          <button
            key={`${m.id || "slide"}-${idx}`}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-1 cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              idx === safeIndex
                ? "w-4 bg-[#ED3327]"
                : "w-1.5 bg-white/30 hover:bg-white/60"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
