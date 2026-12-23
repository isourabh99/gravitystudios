"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import ShutterImage from "@/components/ui/ShutterImage";
import CtaButton from "@/components/ui/CtaButton";
import ScrambleText from "@/components/ui/ScrambleText";

interface ServiceShowcaseItem {
  id: string;
  number: string;
  total: string;
  title: string;
  description: string;
  image: string;
  ctaText: string;
  ctaHref: string;
  tagline: string;
}

export default function HomeServicesSection({
  accentColor = "#ED3327",
  initialServices = [],
}: {
  accentColor?: string;
  initialServices?: ServiceShowcaseItem[];
}) {
  const [servicesList, setServicesList] = useState<ServiceShowcaseItem[]>(initialServices);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (initialServices.length > 0) return;
    fetch("/api/pages/home/services")
      .then((res) => res.json())
      .then((res) => {
        const items = res?.data?.items || res?.data?.services;
        if (Array.isArray(items) && items.length > 0) {
          setServicesList(items);
          setCurrentIndex(0);
        }
      })
      .catch(() => {});
  }, [initialServices.length]);

  if (servicesList.length === 0) {
    return (
      <section
        data-theme="light"
        className="relative w-full py-20 px-6 sm:px-12 bg-[#F7F7F5] text-neutral-900 border-t border-neutral-300"
      >
        <div className="max-w-8xl mx-auto w-full text-center py-12">
          <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">
            No services configured yet. Add services via CMS API.
          </p>
        </div>
      </section>
    );
  }

  const currentService = servicesList[currentIndex] || servicesList[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : servicesList.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < servicesList.length - 1 ? prev + 1 : 0));
  };

  return (
    <section
      data-theme="light"
      className="relative w-full py-24 sm:py-32 px-6 sm:px-12 bg-[#F7F7F5] text-neutral-900 overflow-hidden select-none"
    >
      {/* 3D Contour Wave Lines & Dotted Grid Background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40 z-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 50% 50%, rgba(0,0,0,0.04) 1px, transparent 1px),
            linear-gradient(to right, rgba(0,0,0,0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0,0,0,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "32px 32px, 96px 96px, 96px 96px",
        }}
      />

      <div className="max-w-8xl mx-auto w-full relative z-10">
        {/* Layout Grid: Left Counter | Center 3D Showcase | Right Copy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: SERVICE 02 / 05 Counter & Controls */}
          <div className="lg:col-span-2 flex flex-col justify-between h-full space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs text-neutral-600 tracking-wider">
              <span className="uppercase text-[11px] font-semibold text-neutral-500">SERVICE</span>
              <span className="text-xl sm:text-2xl font-bold font-mono text-neutral-950">
                {currentService.number}
              </span>
              <span className="text-xs text-neutral-400">/ {currentService.total}</span>
            </div>

            {/* Stepper Navigation */}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous Service"
                className="w-9 h-9 rounded-none border border-neutral-300 bg-white hover:bg-neutral-100 flex items-center justify-center transition-colors cursor-pointer shadow-xs text-neutral-700 hover:text-black"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next Service"
                className="w-9 h-9 rounded-none border border-neutral-300 bg-white hover:bg-neutral-100 flex items-center justify-center transition-colors cursor-pointer shadow-xs text-neutral-700 hover:text-black"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center Column: Chamfered Card with 3D Tilt & Pinned Badge */}
          <div className="lg:col-span-6 relative">
            <ShutterImage
              src={currentService.image}
              alt={currentService.title}
              aspectRatio="aspect-[16/11]"
              chamfered={true}
              interactive3D={true}
              badge={
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#ED3327] text-white text-[11px] font-mono font-bold tracking-wider uppercase shadow-md hover:bg-[#d62c20] transition-colors"
                >
                  <span>VIEW SERVICES</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              }
              containerClassName="shadow-2xl ring-1 ring-black/5"
            />
          </div>

          {/* Right Column: Title, Narrative Description, & Action Button */}
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-neutral-500 font-semibold block">
                {currentService.tagline}
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold font-mg12-bold tracking-tight text-neutral-950 leading-tight">
                <ScrambleText text={currentService.title} hoverColor={accentColor} />
              </h2>
              <p className="text-sm sm:text-base font-mg12-regular text-neutral-600 leading-relaxed">
                {currentService.description}
              </p>
            </div>

            <div className="pt-2">
              <Link href={currentService.ctaHref}>
                <CtaButton
                  variant="brand"
                  shape="square"
                  className="!py-3.5 !px-7 text-xs font-mono font-bold bg-black text-white hover:bg-[#ED3327] hover:text-white border-black"
                >
                  {currentService.ctaText} ↗
                </CtaButton>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

