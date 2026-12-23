import Navbar from "@/components/navbar/Navbar";
import Hero from "@/components/hero/Hero";
import ClientsSection from "@/components/sections/ClientsSection";
import HomeServicesSection from "@/components/home/HomeServicesSection";
import HomeNewsSection from "@/components/home/HomeNewsSection";
import Footer from "@/components/footer/Footer";
import {
  getPageBySlug,
  getProjectsSummary,
  getBlogPosts,
  getClients,
  enrichTestimonialsWithClients,
} from "@/lib/cms/store";
import type { PageContentSection } from "@/lib/cms/types";

export const revalidate = 3600;

export default async function SinglePageHome() {
  const [homePage, projects, blogs, clientsList] = await Promise.all([
    getPageBySlug("home"),
    getProjectsSummary().catch(() => []),
    getBlogPosts().catch(() => []),
    getClients().catch(() => []),
  ]);
  const sections: PageContentSection[] = homePage?.sections || [];
  const heroSection = sections.find((s) => s.id === "hero");
  const clientsSection = sections.find((s) => s.id === "clients");
  const enrichedClients: any[] = enrichTestimonialsWithClients(
    clientsSection?.clients || [],
    clientsList
  );
  const servicesSection = sections.find((s) => s.id === "services");
  const newsSection = sections.find((s) => s.id === "news");

  return (
    <div className="min-h-screen bg-black text-neutral-100 flex flex-col relative overflow-x-clip font-sans selection:bg-white selection:text-black scroll-smooth">
      <Navbar />
      {heroSection?.visible !== false && (
        <Hero
          badge={heroSection?.badge}
          headline={heroSection?.headline || ""}
          subheadline={heroSection?.subheadline}
          ctaText={heroSection?.ctaText}
          ctaLink={heroSection?.ctaLink}
        />
      )}
      {clientsSection?.visible !== false && (
        <ClientsSection
          badge={clientsSection?.badge}
          headline={clientsSection?.headline}
          subheadline={clientsSection?.subheadline}
          ctaText={clientsSection?.ctaText}
          ctaLink={clientsSection?.ctaLink}
          cta2Text={clientsSection?.cta2Text}
          cta2Link={clientsSection?.cta2Link}
          initialClients={enrichedClients}
          initialProjects={projects as any[]}
        />
      )}
      {servicesSection?.visible !== false && (
        <HomeServicesSection
          accentColor="#ED3327"
          initialServices={(servicesSection as any)?.items || (servicesSection as any)?.services || []}
        />
      )}
      {newsSection?.visible !== false && (
        <HomeNewsSection
          blogs={blogs}
          badge={newsSection?.badge}
          headline={newsSection?.headline}
          subheadline={newsSection?.subheadline}
          ctaText={newsSection?.ctaText}
          ctaLink={newsSection?.ctaLink}
          accentColor="#ED3327"
        />
      )}
      <Footer />
    </div>
  );
}
