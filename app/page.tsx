import Navbar from "@/components/navbar/Navbar";
import Hero from "@/components/hero/Hero";
import ClientsSection from "@/components/sections/ClientsSection";
import HomeServicesSection from "@/components/home/HomeServicesSection";
import HomeNewsSection from "@/components/home/HomeNewsSection";
import Footer from "@/components/footer/Footer";
import { getCMSStore } from "@/lib/cms/store";

export default async function SinglePageHome() {
  const store = await getCMSStore();
  const homePage = store.pages?.home;
  const heroSection = homePage?.sections?.find((s) => s.id === "hero");

  return (
    <div className="min-h-screen bg-black text-neutral-100 flex flex-col relative overflow-x-clip font-sans selection:bg-white selection:text-black scroll-smooth">
      <Navbar />
      <Hero headline={heroSection?.headline || ""} />
      <ClientsSection />
      {/* 3D Interactive Services Showcase */}
      <HomeServicesSection accentColor="#ED3327" />
      {/* Editorial Blogs & Dispatches from MongoDB CMS */}
      <HomeNewsSection blogs={store.blogs || []} accentColor="#ED3327" />
      <Footer />
    </div>
  );
}
