import type { Metadata, Viewport } from "next";
import {
  Bodoni_Moda,
  Cormorant_Garamond,
  Playfair_Display,
  Manrope,
  Great_Vibes,
} from "next/font/google";
import "./globals.css";
import { RESTAURANT } from "@/data/restaurant";
import { MENU_ITEMS } from "@/data/menu";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#03070D",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://sonuchowmindukan.vercel.app"),
  title: "Sonu Chowmin Dukan | Chowmin & Rolls in Digwadih, Dhanbad",
  description:
    "Explore Veg Chowmin, Chicken Chowmin, Egg Rolls, Chicken Chilli and Manchurian at Sonu Chowmin Dukan, Digwadih, Dhanbad. Order through WhatsApp.",
  keywords: [
    "Sonu Chowmin Dukan",
    "Chowmin Digwadih",
    "Egg Roll Digwadih",
    "Chicken Chilli Dhanbad",
    "Manchurian Jealgora",
    "Street food Dhanbad",
    "Nanak Niwas SBI Digwadih 10 No",
  ],
  openGraph: {
    title: "Sonu Chowmin Dukan | Chowmin & Rolls in Digwadih, Dhanbad",
    description:
      "Desi Taste. Legendary Flavour. Fresh from the Wok starting at ₹20 in Digwadih, Dhanbad.",
    type: "website",
    locale: "en_IN",
    siteName: RESTAURANT.name,
    images: [
      {
        url: "/images/veg-chowmin.jpg",
        width: 1024,
        height: 1024,
        alt: "Sonu Chowmin Dukan signature wok chowmin",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sonu Chowmin Dukan | Chowmin & Rolls in Digwadih, Dhanbad",
    description:
      "Explore Veg Chowmin, Chicken Chowmin, Egg Rolls, Chicken Chilli and Manchurian at Sonu Chowmin Dukan.",
    images: ["/images/veg-chowmin.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const restaurantJsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: RESTAURANT.name,
    slogan: RESTAURANT.tagline,
    telephone: RESTAURANT.phoneDisplay,
    servesCuisine: ["Indian-Chinese", "Street Food", "Chowmin", "Rolls"],
    priceRange: "₹20 - ₹100",
    address: {
      "@type": "PostalAddress",
      streetAddress: "G/F Nanak Niwas, Near SBI Digwadih 10 No., P.O. Jealgora",
      addressLocality: "Dhanbad",
      addressRegion: "Jharkhand",
      postalCode: "828110",
      addressCountry: "IN",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "16:00",
        closes: "22:00",
      },
    ],
    hasMenu: {
      "@type": "Menu",
      hasMenuItem: MENU_ITEMS.map((item) => ({
        "@type": "MenuItem",
        name: item.name,
        description: item.description,
        offers: item.portionOptions.map((p) => ({
          "@type": "Offer",
          name: p.label,
          price: p.price,
          priceCurrency: "INR",
        })),
      })),
    },
  };

  return (
    <html
      lang="en"
      className={`${bodoni.variable} ${cormorant.variable} ${playfair.variable} ${manrope.variable} ${greatVibes.variable}`}
    >
      <body className="film-grain bg-[#03070D] text-[#FFF5DF] antialiased selection:bg-[#D4AF37]/30 selection:text-[#FFD166]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
