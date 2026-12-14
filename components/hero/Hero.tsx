"use client";

import React from "react";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "framer-motion";
import CopyrightBar from "@/components/ui/CopyrightBar";
import CtaButton from "@/components/ui/CtaButton";
import { useUniversalLoader } from "@/components/loader/UniversalLoaderWrapper";

const Robot3DCanvas = dynamic(() => import("@/components/hero/Robot3DCanvas"), {
  ssr: false,
});

export default function Hero({
  badge = "",
  headline = "",
  subheadline = "",
  ctaText = "",
  ctaLink = "/projects",
}: {
  badge?: string;
  headline?: string;
  subheadline?: string;
  ctaText?: string;
  ctaLink?: string;
}) {
  const { scrollY } = useScroll();
  const { isLoading } = useUniversalLoader();

  // Text translation & fade out on scroll
  const titleY = useTransform(scrollY, [0, 250], [0, -60]);
  const titleOpacity = useTransform(scrollY, [0, 220], [1, 0]);

  // Bottom metadata fade out on scroll
  const metaOpacity = useTransform(scrollY, [0, 80], [1, 0]);
  const metaY = useTransform(scrollY, [0, 80], [0, 15]);
  const pointerEvents = useTransform(scrollY, (y) => (y > 60 ? "none" : "auto"));

  const ctaVisible = !isLoading;

  return (
    <section
      data-theme="dark"
      className="relative w-full h-[100dvh] sm:min-h-[700px] bg-black text-neutral-100 flex flex-col justify-between px-6 sm:px-12 pt-20 sm:pt-28 pb-5 sm:pb-8 select-none overflow-hidden"
    >
      {/* Light Ambient Red Atmosphere behind Robot (GPU composited) */}
      <div className="absolute right-0 top-1/4 bottom-0 w-full sm:w-[65%] pointer-events-none z-0 overflow-hidden opacity-80 transform-gpu">
        <div className="absolute -right-20 top-10 w-[600px] h-[600px] rounded-full bg-red-700/15 blur-[120px] transform-gpu" />
        <div className="absolute right-40 bottom-10 w-[450px] h-[450px] rounded-full bg-red-900/20 blur-[100px] transform-gpu" />
      </div>

      {/* Interactive 3D AI Robot Assistant with Cursor Tracking & Scroll Camera Zoom */}
      <Robot3DCanvas />

      {/* Main Content Overlay Container */}
      <div className="max-w-8xl mx-auto w-full flex-1 flex flex-col justify-between relative z-20 pointer-events-none">
        {/* Hero Sequence: Bottom-aligned on mobile with breathing room above CopyrightBar, centered on desktop */}
        <div className="flex-1 flex flex-col items-start justify-end sm:justify-center max-w-2xl lg:max-w-3xl pb-14 sm:pb-0 sm:my-auto pointer-events-auto">
          <motion.div
            style={{ y: titleY, opacity: titleOpacity }}
            className="space-y-4"
          >
            {/* 1. Primary Text */}
            {badge && (
              <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.2em] text-neutral-400">
                {badge}
              </p>
            )}

            {/* 2. Secondary Text (Hero Headline) */}
            <h1 className="font-mg12-regular text-xl sm:text-3xl lg:text-4xl xl:text-5xl font-normal tracking-tight text-white leading-[1.2]">
              {headline}
            </h1>

            {/* 3. Narrative */}
            {subheadline && (
              <p className="text-xs sm:text-sm lg:text-base text-neutral-400 max-w-xl leading-relaxed">
                {subheadline}
              </p>
            )}

            {/* 4. Global Studio CtaButton (matches Start a project ↗ style) */}
            {ctaText && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={ctaVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="pt-2"
              >
                <CtaButton
                  href={ctaLink || "/projects"}
                  variant="outline"
                  shape="square"
                  size="sm"
                  className="!px-5 !py-2.5 !text-[11px] !font-mono !tracking-wider border !border-neutral-700 !bg-neutral-900/90 !text-white hover:!border-[#ED3327]"
                >
                  <span>{ctaText}</span>
                  <span className="text-[#ED3327] font-bold">↗</span>
                </CtaButton>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Bottom Copyright & UTC Bar */}
        <div className="pointer-events-auto pb-1.5 sm:pb-0">
          <CopyrightBar variant="hero" style={{ opacity: metaOpacity, y: metaY, pointerEvents }} />
        </div>
      </div>
    </section>
  );
}
