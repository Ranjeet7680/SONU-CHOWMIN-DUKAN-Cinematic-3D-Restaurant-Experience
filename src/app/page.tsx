"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CinematicLoader } from "@/components/CinematicLoader/CinematicLoader";
import { Navbar } from "@/components/Navbar/Navbar";
import { HeroSection } from "@/components/Hero/HeroSection";
import { SpecialShowcase } from "@/components/ScrollExperience/SpecialShowcase";
import { ProductGallery } from "@/components/ProductGallery/ProductGallery";
import { LocationSection } from "@/components/Location/LocationSection";
import { Footer } from "@/components/Footer/Footer";
import { MobileCheckoutBar } from "@/components/Cart/MobileCheckoutBar";
import { FlyToCartPortal } from "@/components/Cart/FlyToCartPortal";
import { MicroInteractions } from "@/components/MicroInteractions";
import { MagneticCursor } from "@/components/MagneticCursor";
import { AnimatedToast } from "@/components/AnimatedToast";

// Code-split heavy below-the-fold WebGL sections and modals to speed up initial paint
const FoodShowcase = dynamic(
  () => import("@/components/FoodShowcase/FoodShowcase").then((m) => m.FoodShowcase),
  { ssr: false, loading: () => <div className="min-h-[100svh] bg-[#03070D]" /> }
);

const SauceSplash = dynamic(
  () => import("@/components/ScrollExperience/SauceSplash").then((m) => m.SauceSplash),
  { ssr: false, loading: () => <div className="min-h-[100svh] bg-[#03070D]" /> }
);

const ScrollExperience = dynamic(
  () =>
    import("@/components/ScrollExperience/ScrollExperience").then(
      (m) => m.ScrollExperience
    ),
  { ssr: false, loading: () => <div className="min-h-[100svh] bg-[#03070D]" /> }
);

const CartDrawer = dynamic(
  () => import("@/components/Cart/CartDrawer").then((m) => m.CartDrawer),
  { ssr: false }
);

const WhatsAppCheckoutModal = dynamic(
  () =>
    import("@/components/Checkout/WhatsAppCheckoutModal").then(
      (m) => m.WhatsAppCheckoutModal
    ),
  { ssr: false }
);

const FoodViewerModal = dynamic(
  () =>
    import("@/components/FoodViewer/FoodViewerModal").then(
      (m) => m.FoodViewerModal
    ),
  { ssr: false }
);

const SonuAssistant = dynamic(
  () => import("@/components/ai/SonuAssistant").then((m) => m.SonuAssistant),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const [introDone, setIntroDone] = useState(false);

  const handleLoaderComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    // Preserve native iOS/Android momentum scrolling on touch devices
    if (prefersReduced || !finePointer) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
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
        <HeroSection enableWebGL={introDone} />
        <FoodShowcase />
        <SauceSplash />
        <ScrollExperience />
        <SpecialShowcase />
        <ProductGallery />
        <LocationSection />
      </main>

      <Footer />

      {/* Lazy-loaded Overlays & Drawers (defer AI orb WebGL until intro finishes) */}
      <FlyToCartPortal />
      <CartDrawer />
      <MobileCheckoutBar />
      <WhatsAppCheckoutModal />
      <FoodViewerModal />
      {introDone && <SonuAssistant />}
    </div>
  );
}
