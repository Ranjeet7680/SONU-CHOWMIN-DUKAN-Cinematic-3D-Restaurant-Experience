"use client";

import { useCallback, useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CinematicLoader } from "@/components/CinematicLoader/CinematicLoader";
import { Navbar } from "@/components/Navbar/Navbar";
import { HeroSection } from "@/components/Hero/HeroSection";
import { FoodShowcase } from "@/components/FoodShowcase/FoodShowcase";
import { SauceSplash } from "@/components/ScrollExperience/SauceSplash";
import { ScrollExperience } from "@/components/ScrollExperience/ScrollExperience";
import { SpecialShowcase } from "@/components/ScrollExperience/SpecialShowcase";
import { ProductGallery } from "@/components/ProductGallery/ProductGallery";
import { LocationSection } from "@/components/Location/LocationSection";
import { Footer } from "@/components/Footer/Footer";
import { CartDrawer } from "@/components/Cart/CartDrawer";
import { MobileCheckoutBar } from "@/components/Cart/MobileCheckoutBar";
import { WhatsAppCheckoutModal } from "@/components/Checkout/WhatsAppCheckoutModal";
import { FoodViewerModal } from "@/components/FoodViewer/FoodViewerModal";
import { MicroInteractions } from "@/components/MicroInteractions";
import { MagneticCursor } from "@/components/MagneticCursor";
import { AnimatedToast } from "@/components/AnimatedToast";
import { SonuAssistant } from "@/components/ai/SonuAssistant";

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const [introDone, setIntroDone] = useState(false);

  const handleLoaderComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.25,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#03070D] text-[#FFF5DF]">
      {!introDone && <CinematicLoader onComplete={handleLoaderComplete} />}

      <MicroInteractions />
      <MagneticCursor />
      <AnimatedToast />
      <Navbar />

      <main id="main-content">
        <HeroSection />
        <FoodShowcase />
        <SauceSplash />
        <ScrollExperience />
        <SpecialShowcase />
        <ProductGallery />
        <LocationSection />
      </main>

      <Footer />

      {/* Overlays & Drawers */}
      <CartDrawer />
      <MobileCheckoutBar />
      <WhatsAppCheckoutModal />
      <FoodViewerModal />
      <SonuAssistant />
    </div>
  );
}
