import Navbar from "@/components/navbar/Navbar";
import Hero from "@/components/hero/Hero";
import ClientsSection from "@/components/sections/ClientsSection";
import HomeServicesSection from "@/components/home/HomeServicesSection";
import HomeNewsSection from "@/components/home/HomeNewsSection";
import Footer from "@/components/footer/Footer";
import { getCMSStore } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export default async function SinglePageHome() {
  const store = await getCMSStore();
  const homePage = store.pages?.home;
  const heroSection = homePage?.sections?.find((s) => s.id === "hero");
  const clientsSection = homePage?.sections?.find((s) => s.id === "clients");
  const servicesSection = homePage?.sections?.find((s) => s.id === "services");
  const newsSection = homePage?.sections?.find((s) => s.id === "news");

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
          initialClients={clientsSection?.clients || []}
          initialProjects={store.projects || []}
        />
      )}
      {servicesSection?.visible !== false && (
        <HomeServicesSection accentColor="#ED3327" />
      )}
      {newsSection?.visible !== false && (
        <HomeNewsSection
          blogs={store.blogs || []}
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
