"use client";

import React, { useEffect, useState } from "react";
import GravityLogo from "@/components/logo/GravityLogo";
import CopyrightBar from "@/components/ui/CopyrightBar";
import ScrambleText from "@/components/ui/ScrambleText";
import Link from "next/link";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { useCMS } from "@/components/providers/CMSProvider";

export default function Footer() {
  const lenis = useSmoothScroll();
  const { footer, navbar, footerProjects } = useCMS();
  const [latestProjects, setLatestProjects] = useState<{ name: string; href: string }[]>(
    footerProjects
  );

  useEffect(() => {
    if (footerProjects.length > 0) {
      setLatestProjects(footerProjects);
      return;
    }
    fetch("/api/cms/projects?summary=1")
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.projects)) {
          setLatestProjects(
            data.projects.slice(0, 4).map((p: any) => ({
              name: p.title || p.name || p.slug,
              href: `/projects/${p.slug}`,
            }))
          );
        }
      })
      .catch(() => {});
  }, [footerProjects]);

  const navLinks = (navbar?.columns || []).flatMap((col) =>
    col.visible !== false ? col.links || [] : []
  );

  const socialLinks = [
    footer.linkedinUrl ? { name: "LinkedIn", href: footer.linkedinUrl } : null,
    footer.githubUrl ? { name: "GitHub", href: footer.githubUrl } : null,
    footer.twitterUrl ? { name: "Twitter", href: footer.twitterUrl } : null,
    footer.instagramUrl ? { name: "Instagram", href: footer.instagramUrl } : null,
  ].filter(Boolean) as { name: string; href: string }[];

  const legalLinks =
    footer.legalLinks && footer.legalLinks.length > 0
      ? footer.legalLinks
      : [
          { slug: "legal-notice", label: "Legal notice" },
          { slug: "privacy-policy", label: "Privacy policy" },
          { slug: "terms-and-conditions", label: "Terms & conditions" },
        ];

  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.2 });
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer data-theme="light" className="relative bg-[#F4F4F0] text-neutral-900 px-6 sm:px-12 py-6 sm:py-8 select-none min-h-screen flex flex-col justify-between border-t border-neutral-300 overflow-visible">
      <div className="max-w-8xl mx-auto w-full flex-1 flex flex-col justify-between">

        {/* Top Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-6 border-b border-neutral-300">
          <div className="lg:col-span-8">
            <h2 className="font-mg12-regular text-4xl sm:text-6xl lg:text-[6.5rem] xl:text-[7.2rem] leading-none text-neutral-900 tracking-tight">
              {footer.headline || "GET IN TOUCH."}
            </h2>
          </div>

          <div className="lg:col-span-4 pt-2">
            {footer.tagline && (
              <p className="text-sm sm:text-[15px] font-mg12-regular font-light text-neutral-600 leading-relaxed max-w-md">
                {footer.tagline}
              </p>
            )}
          </div>
        </div>

        {/* Middle 4-Column Content Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 py-4 sm:py-6 text-sm sm:text-[15px] font-mg12-regular font-light">

          {/* Column 1: Vertical Social Links */}
          <div className="lg:col-span-3 flex flex-col border-t border-neutral-300">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="group w-full py-2.5 sm:py-3 border-b border-neutral-300 flex items-center justify-between text-neutral-800 cursor-pointer"
              >
                <ScrambleText text={social.name} hoverColor="#ED3327" />
                <span className="text-sm transition-colors duration-200 group-hover:text-[#ED3327]">
                  ↗
                </span>
              </a>
            ))}
          </div>

          {/* Column 2: Navigation & Latest Projects */}
          <div className="lg:col-span-3 space-y-6">
            <div className="space-y-2">
              <span className="block text-[13px] sm:text-sm font-mg12-regular font-light tracking-[0.2em] text-neutral-600 uppercase select-none">
                {footer.navTitle || "NAVIGATION"}
              </span>
              <div className="space-y-1.5 flex flex-col items-start">
                {navLinks.map((item) => (
                  <Link key={item.name + item.href} href={item.href} className="block">
                    <ScrambleText text={item.name} hoverColor="#ED3327" />
                  </Link>
                ))}
              </div>
            </div>

            {latestProjects.length > 0 && (
              <div className="space-y-2">
                <span className="block text-[13px] sm:text-sm font-mg12-regular font-light tracking-[0.2em] text-neutral-600 uppercase select-none">
                  {footer.projectsTitle || "LATEST PROJECTS"}
                </span>
                <div className="space-y-1.5 flex flex-col items-start">
                  {latestProjects.map((proj) => (
                    <Link key={proj.href} href={proj.href} className="block cursor-pointer">
                      <ScrambleText text={proj.name} hoverColor="#ED3327" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Column 3: Contact */}
          <div className="lg:col-span-3 space-y-2">
            <span className="block text-[13px] sm:text-sm font-mg12-regular font-light tracking-[0.2em] text-neutral-600 uppercase select-none">
              {footer.contactTitle || "CONTACT"}
            </span>
            <div className="space-y-2 text-neutral-800">
              {footer.email && (
                <a href={`mailto:${footer.email}`} className="block">
                  <ScrambleText text={footer.email} hoverColor="#ED3327" />
                </a>
              )}
              {footer.phone && (
                <a
                  href={`tel:${footer.phone.replace(/\s+/g, "")}`}
                  className="block font-mono text-sm sm:text-[14px] text-neutral-600 hover:text-[#ED3327] transition-colors"
                >
                  <ScrambleText text={footer.phone} hoverColor="#ED3327" />
                </a>
              )}
            </div>
          </div>

          {/* Column 4: Legal with ScrambleText hover */}
          <div className="lg:col-span-3 space-y-2">
            <span className="block text-[13px] sm:text-sm font-mg12-regular font-light tracking-[0.2em] text-neutral-600 uppercase select-none">
              {footer.legalTitle || "LEGAL"}
            </span>
            <div className="space-y-1.5 flex flex-col items-start">
              {legalLinks.map((legal) => (
                <Link key={legal.slug} href={`/legal/${legal.slug}`} className="block cursor-pointer">
                  <ScrambleText text={legal.label} hoverColor="#ED3327" />
                </Link>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Footer Section: Logo + CopyrightBar */}
        <div className="pt-4 border-t border-neutral-300 space-y-4 mt-8 lg:mt-0">
          <div className="flex items-center justify-between">
            <GravityLogo showLink={true} isDark={true} textSize="text-xl sm:text-2xl" />

            {/* Circular Back To Top Button on right of Logo (above CopyrightBar) */}
            <button
              type="button"
              onClick={scrollToTop}
              className="group relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black text-white hover:bg-[#ED3327] flex items-center justify-center transition-colors duration-300 cursor-pointer overflow-hidden shadow-sm select-none shrink-0"
              aria-label="Back to top"
            >
              <div className="relative w-4 h-4 overflow-hidden flex items-center justify-center">
                {/* Primary arrow sliding up out of view on hover */}
                <span className="inline-flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full group-hover:opacity-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                </span>
                {/* Duplicate arrow sliding up into view from bottom on hover */}
                <span className="absolute inset-0 inline-flex items-center justify-center translate-y-full opacity-0 transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0 group-hover:opacity-100">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                </span>
              </div>
            </button>
          </div>

          <div className="pt-2">
            <CopyrightBar variant="footer" copyrightText={footer.copyrightText} />
          </div>
        </div>

      </div>
    </footer>
  );
}
