import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import { getFooterSettings } from "@/lib/cms/store";
import { DEFAULT_CMS_STORE } from "@/lib/cms/seedData";

export const dynamic = "force-dynamic";

export default async function LegalDocumentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const footer = await getFooterSettings();
  const docs =
    footer.legalLinks && footer.legalLinks.length > 0
      ? footer.legalLinks
      : DEFAULT_CMS_STORE.footer?.legalLinks || [];

  const doc = docs.find((d) => d.slug === slug);
  if (!doc) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#F4F4F0] text-neutral-900 flex flex-col font-sans selection:bg-[#ED3327] selection:text-white">
      <Navbar />

      <section className="flex-1 pt-32 sm:pt-40 pb-20 px-6 sm:px-12">
        <div className="max-w-4xl mx-auto w-full space-y-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-neutral-600 hover:text-[#ED3327] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>

          <div className="space-y-3 pb-6 border-b border-neutral-300">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#ED3327]">
              <ShieldCheck className="w-4 h-4" />
              <span>{doc.label}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-mg12-bold font-bold tracking-tight text-neutral-950">
              {doc.title}
            </h1>
          </div>

          <div className="bg-white border border-neutral-300 p-6 sm:p-10 text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line font-sans">
            {doc.content}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
