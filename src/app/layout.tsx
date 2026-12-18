import type { Metadata, Viewport } from "next";
import {
  Playfair_Display,
  Inter,
  Great_Vibes,
} from "next/font/google";
import "./globals.css";
import { RESTAURANT } from "@/data/restaurant";
import { MENU_ITEMS } from "@/data/menu";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#080B10",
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
      streetAddress: "Near PC28+28M, Dhanbad - Sindri Rd, Digwadih",
      addressLocality: "Jorapokhar, Dhanbad",
      addressRegion: "Jharkhand",
      postalCode: "828110",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: RESTAURANT.coordinates.lat,
      longitude: RESTAURANT.coordinates.lng,
    },
    hasMap: RESTAURANT.mapsSearchUrl,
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
      style={{ backgroundColor: "#080B10", color: "#FFF5E1" }}
      className={`${playfair.variable} ${inter.variable} ${greatVibes.variable}`}
    >
      <body
        style={{ backgroundColor: "#080B10", color: "#FFF5E1" }}
        className="film-grain bg-[#080B10] text-[#FFF5E1] antialiased selection:bg-[#D4AF37]/30 selection:text-[#FFD166]"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
