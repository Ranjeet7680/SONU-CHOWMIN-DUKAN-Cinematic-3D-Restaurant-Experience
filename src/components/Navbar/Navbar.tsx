"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ShoppingBag, PhoneCall, Home, UtensilsCrossed, MessageCircle } from "lucide-react";
import { RESTAURANT } from "@/data/restaurant";
import { useCartStore } from "@/store/cartStore";
import { calculateCartCount } from "@/utils/pricing";

const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "experience", label: "Experience" },
  { id: "menu", label: "Menu" },
  { id: "gallery", label: "3D Gallery" },
  { id: "visit-us", label: "Visit Us" },
];

export function Navbar() {
  const items = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const openCheckout = useCartStore((s) => s.openCheckout);
  const cartCount = calculateCartCount(items);

  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");

  useEffect(() => {
    let lastY = window.scrollY;

    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y > 160 && y > lastY + 8) {
        setHidden(true);
      } else if (y < lastY - 8 || y < 120) {
        setHidden(false);
      }
      lastY = y;

      // Active section detection
      for (const link of [...NAV_LINKS].reverse()) {
        const el = document.getElementById(link.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 220) {
            setActiveId(link.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
          hidden ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className={`mx-auto mt-3 flex max-w-7xl items-center justify-between px-4 py-3 transition-colors duration-300 sm:px-6 ${
            scrolled
              ? "border border-[#D4AF37]/25 bg-[#03070D]/90 backdrop-blur-md"
              : "bg-gradient-to-b from-[#080B10]/90 via-[#080B10]/50 to-transparent"
          }`}
        >
          {/* Left: 3D Metallic Crest + Brand */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("home");
            }}
            className="group flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-[#FFD166]"
          >
            <div className="relative h-10 w-10 overflow-hidden rounded-full border border-[#D4AF37]/60 bg-[#061426] transition-transform duration-300 group-hover:rotate-12">
              <Image
                src="/logo/sonu-emblem.jpg"
                alt="Sonu Chowmin Dukan Logo"
                fill
                className="object-cover"
                sizes="40px"
              />
            </div>
            <div className="leading-tight">
              <span className="block font-display text-sm font-semibold tracking-[0.18em] text-[#FFF5DF] sm:text-base">
                SONU CHOWMIN
              </span>
              <span className="block text-[10px] uppercase tracking-[0.28em] text-[#D4AF37]">
                Dukan • Digwadih
              </span>
            </div>
          </a>

          {/* Center: Navigation Links */}
          <ul className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(link.id);
                    }}
                    className={`relative py-1 text-xs font-medium uppercase tracking-[0.2em] transition-colors focus-visible:outline-2 focus-visible:outline-[#FFD166] ${
                      isActive
                        ? "text-[#FFD166]"
                        : "text-[#B8BDC7] hover:text-[#FFF5DF]"
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute right-0 -bottom-0.5 left-0 h-[1.5px] bg-[#D4AF37]"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Right: Cart & Order Now */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-cart-target="navbar"
              onClick={openCart}
              aria-label={`Open shopping cart with ${cartCount} items`}
              className="relative flex h-10 w-10 items-center justify-center border border-[#D4AF37]/35 bg-[#061426]/80 text-[#FFF5DF] transition hover:border-[#FFD166] hover:text-[#FFD166] focus-visible:outline-2 focus-visible:outline-[#FFD166]"
            >
              <ShoppingBag className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D4AF37] px-1 text-[10px] font-bold text-[#03070D]">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (cartCount > 0) {
                  openCheckout();
                } else {
                  scrollToSection("menu");
                }
              }}
              className="hidden items-center gap-2 border border-[#D4AF37] bg-[#D4AF37] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#03070D] transition hover:bg-[#FFD166] focus-visible:outline-2 focus-visible:outline-[#FFD166] sm:inline-flex"
            >
              Order Now
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Bottom Navigation with iOS Safe Area */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#D4AF37]/25 bg-[#080B10]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-4 divide-x divide-[#D4AF37]/15">
          <button
            type="button"
            onClick={() => scrollToSection("home")}
            className="flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium text-[#B8BDC7] hover:text-[#FFD166]"
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection("menu")}
            className="flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium text-[#B8BDC7] hover:text-[#FFD166]"
          >
            <UtensilsCrossed className="h-4 w-4" />
            <span>Menu</span>
          </button>

          <button
            type="button"
            onClick={openCart}
            className="relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium text-[#B8BDC7] hover:text-[#FFD166]"
          >
            <div className="relative">
              <ShoppingBag className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D4AF37] px-1 text-[9px] font-bold text-[#03070D]">
                  {cartCount}
                </span>
              )}
            </div>
            <span>Cart</span>
          </button>

          <a
            href={RESTAURANT.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium text-[#25D366] hover:brightness-110"
          >
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>
        </div>
      </nav>

      {/* Quick call floating desktop badge? Keep subtle and clean inside Hero/Location */}
      <span className="sr-only">
        <PhoneCall />
      </span>
    </>
  );
}
