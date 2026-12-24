import React from "react";
import Navbar from "@/components/navbar/Navbar";
import HorizontalServicesShowcase from "@/components/services/HorizontalServicesShowcase";
import CurvedPerspectiveSlider from "@/components/services/CurvedPerspectiveSlider";
import Footer from "@/components/footer/Footer";
import { getServicesList, getIndustriesList } from "@/lib/cms/store";
import type { ConveyorServiceItem } from "@/data/servicesShowcaseData";
import type { IndustryDetailData } from "@/components/services/IndustryDetailDrawer";

export const revalidate = 3600;

export default async function ServicesPage() {
  const [globalServices, globalIndustries] = await Promise.all([
    getServicesList().catch(() => []),
    getIndustriesList().catch(() => []),
  ]);
  const published = globalServices.filter((s) => s.published !== false);
  const publishedIndustries = globalIndustries.filter((i) => i.published !== false);

  const mappedIndustries: IndustryDetailData[] = publishedIndustries.map((ind, idx) => ({
    id: ind.id,
    num: ind.number || String(idx + 1).padStart(2, "0"),
    title: ind.title,
    category: ind.category,
    imageUrl: ind.imageUrl,
    accentColor: ind.accentColor || "#ED3327",
    link: ind.link || "/industries",
    alt: ind.imageAlt || ind.title,
    tagline: ind.tagline || ind.description,
    description: ind.description,
    overview: ind.overview || ind.description,
    approach: {
      challenge: ind.challenge || "",
      solution: ind.solution || "",
    },
    results: ind.results || [],
    deliverables: ind.deliverables || [],
    metadata: {
      domain: ind.domain || ind.category,
      location: ind.location || "Global",
      year: ind.year || "2026",
      type: ind.sectorType || "Enterprise",
    },
    technologies: ind.technologies || [],
  }));

  const mappedItems: ConveyorServiceItem[] = published.map((s, idx) => ({
    id: s.id,
    isTop: idx % 2 === 0,
    number: s.number || String(idx + 1).padStart(2, "0"),
    title: s.title,
    subtitle: s.subtitle || s.category,
    tagline: s.tagline || s.description,
    description: s.description,
    category: s.category,
    imageUrl: s.imageUrl,
    imageAlt: s.imageAlt || s.title,
    tags: s.technologies || [],
    hudBadge: s.subtitle || s.category,
    telemetry: {
      label: "PERFORMANCE",
      value: "60 FPS",
    },
    serviceDetails: {
      id: s.id,
      num: s.number || String(idx + 1).padStart(2, "0"),
      title: s.title,
      subtitle: s.subtitle || s.category,
      category: s.category,
      imageUrl: s.imageUrl,
      accentColor: s.accentColor || "#ED3327",
      alt: s.imageAlt || s.title,
      tagline: s.tagline || s.description,
      overview: s.overview || s.description,
      approach: {
        challenge: s.challenge || "",
        solution: s.solution || "",
      },
      results: s.results || [],
      deliverables: s.deliverables || [],
      metadata: {
        domain: s.domain || s.category,
        timeline: s.timeline || "4–8 Weeks",
        year: s.year || "2026",
        type: s.serviceType || "Digital Product",
      },
      technologies: s.technologies || [],
    },
  }));

  return (
    <main className="min-h-screen bg-[#F4F4F0] text-neutral-900 flex flex-col font-sans selection:bg-[#ED3327] selection:text-white">
      <Navbar />
      <HorizontalServicesShowcase items={mappedItems} />
      <CurvedPerspectiveSlider industries={mappedIndustries} />
      <Footer />
    </main>
  );
}
