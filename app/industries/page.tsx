import React from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import ShutterImage from "@/components/ui/ShutterImage";
import CtaButton from "@/components/ui/CtaButton";
import { getPageBySlug, getIndustriesList } from "@/lib/cms/store";

export const revalidate = 3600;

export const metadata = {
  title: "Industries & Sectors | Gravity Studios",
  description: "Specialized 3D WebGL websites and spatial technical narratives engineered for robotics, aerospace, semiconductors, and deeptech infrastructure.",
};

export default async function IndustriesPage() {
  const accentColor = "#ED3327";
  const [industriesPage, globalIndustries] = await Promise.all([
    getPageBySlug("industries").catch(() => null),
    getIndustriesList().catch(() => []),
  ]);
  const heroSection = (industriesPage as any)?.sections?.find((s: any) => s.id === "industries-hero") || {};
  const publishedGlobal = globalIndustries.filter((i) => i.published !== false);
  const industries: any[] = publishedGlobal.map((i) => ({
    id: i.id,
    name: i.title,
    category: i.category,
    tagline: i.tagline,
    description: i.description,
    image: i.imageUrl,
    deliverables: i.deliverables,
    technologies: i.technologies,
  }));

  return (
    <main className="min-h-screen bg-[#F4F4F0] text-neutral-900 flex flex-col font-sans selection:bg-[#ED3327] selection:text-white select-none">
      <Navbar />

      {/* Hero Header */}
      <section className="pt-32 sm:pt-44 pb-20 px-6 sm:px-12 border-b border-neutral-300 relative overflow-hidden bg-[#EFEFEA]">
        <div className="max-w-8xl mx-auto w-full space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-none bg-black/5 border border-black/10 text-xs font-mono tracking-widest text-neutral-600 uppercase">
            <Sparkles className="w-3.5 h-3.5" style={{ color: accentColor }} />
            <span>{heroSection.badge || "SECTORS"}</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold font-mg12-bold tracking-tight text-neutral-950 leading-[1.05] max-w-5xl">
            {heroSection.headline || "Industries"}
          </h1>

          {heroSection.description && (
            <p className="max-w-2xl text-base sm:text-lg text-neutral-700 font-sans leading-relaxed">
              {heroSection.description}
            </p>
          )}
        </div>
      </section>

      {/* Industry Showcase Grid */}
      <section className="py-20 sm:py-32 px-6 sm:px-12">
        <div className="max-w-8xl mx-auto w-full space-y-24">
          {industries.length === 0 ? (
            <div className="py-16 text-center border border-neutral-300 bg-white">
              <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">
                No industry sectors configured yet. Add via CMS API.
              </p>
            </div>
          ) : (
            industries.map((ind, idx) => {
              const isEven = idx % 2 === 1;

              return (
                <div
                  key={ind.num || idx}
                  className={`grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center ${
                    isEven ? "lg:flex-row-reverse" : ""
                  }`}
                >
                  {/* Media Column */}
                  <div className={`lg:col-span-7 ${isEven ? "lg:order-2" : "lg:order-1"}`}>
                    <div className="relative group rounded-none overflow-hidden shadow-2xl bg-black border border-neutral-300">
                      <ShutterImage
                        src={ind.image}
                        alt={ind.name}
                        aspectRatio="aspect-[16/10]"
                        slatCount={7}
                        chamfered={true}
                        badge={
                          ind.client ? (
                            <div className="absolute top-4 left-4 z-30">
                              <span
                                className="px-3 py-1 text-white font-mono text-[10px] font-bold tracking-widest uppercase flex items-center gap-1.5 shadow-md rounded-none"
                                style={{ backgroundColor: accentColor }}
                              >
                                <span>{ind.client}</span>
                                <ArrowUpRight className="w-3 h-3" />
                              </span>
                            </div>
                          ) : undefined
                        }
                        containerClassName="rounded-none overflow-hidden"
                      />
                    </div>
                  </div>

                  {/* Text Description Column */}
                  <div className={`lg:col-span-5 space-y-6 ${isEven ? "lg:order-1" : "lg:order-2"}`}>
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-none bg-black text-white font-mono text-xs font-bold">
                        {ind.num || `0${idx + 1}`}
                      </span>
                      <span className="text-xs font-mono uppercase tracking-wider text-neutral-500 font-semibold">
                        VERTICAL FOCUS
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-4xl font-bold font-mg12-bold text-neutral-950 leading-tight">
                      {ind.name}
                    </h2>

                    {ind.subtitle && (
                      <p className="text-sm font-mono text-neutral-700 font-semibold">
                        {ind.subtitle}
                      </p>
                    )}

                    {ind.desc && (
                      <p className="text-sm sm:text-base text-neutral-600 leading-relaxed font-sans">
                        {ind.desc}
                      </p>
                    )}

                    {Array.isArray(ind.tags) && ind.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {ind.tags.map((tag: string) => (
                          <span
                            key={tag}
                            className="px-3 py-1 rounded-none bg-neutral-200/80 border border-neutral-300 text-xs font-mono text-neutral-800"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-4">
                      <Link href="/contact">
                        <CtaButton
                          variant="outline"
                        shape="square"
                        className="!py-3 !px-5 text-xs font-mono font-bold"
                      >
                        Consult on {ind.name.split(" ")[0]} ↗
                      </CtaButton>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 sm:px-12 bg-black text-white text-center space-y-8">
        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-mg12-bold tracking-tight">
          Have an unconventional engineering challenge?
        </h2>
        <p className="max-w-xl mx-auto text-sm sm:text-base text-neutral-400 font-sans">
          We relish unchartered territory. Schedule an architectural briefing with our creative engineering team.
        </p>
        <div className="flex justify-center pt-2">
          <Link href="/contact">
            <CtaButton
              variant="brand"
              shape="square"
              className="!py-3.5 !px-7 text-xs font-mono font-bold"
            >
              Schedule Architecture Briefing ↗
            </CtaButton>
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
