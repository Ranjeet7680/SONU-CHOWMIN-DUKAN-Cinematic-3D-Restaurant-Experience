export interface OperatingSchedule {
  timezone: string;
  openHour: number; // 24h format
  openMinute: number;
  closeHour: number; // 24h format
  closeMinute: number;
  /** 0 = Sunday, 1 = Monday, ... 6 = Saturday */
  operatingDays: number[];
  /** ISO YYYY-MM-DD dates in Asia/Kolkata when the shop is closed */
  holidayExceptions: Array<{
    date: string;
    reason: string;
  }>;
}

export const RESTAURANT = {
  name: "SONU CHOWMIN DUKAN",
  shortName: "Sonu Chowmin",
  tagline: "Desi Taste. Legendary Flavour.",
  heroSubtitle: "Fresh from the Wok.",
  heroSupporting:
    "Discover the flavours of Digwadih. Your favourite street food starts at ₹20.",
  phoneDisplay: "+91 90602 71631",
  phoneHref: "tel:+919060271631",
  whatsappNumber: "919060271631",
  whatsappUrl: "https://wa.me/919060271631",
  currency: "INR",
  currencySymbol: "₹",
  hoursDisplay: "4:00 PM – 10:00 PM",
  address: {
    line1: "G/F Nanak Niwas,",
    line2: "Near SBI Digwadih 10 No.,",
    line3: "P.O. Jealgora, Dist. Dhanbad,",
    line4: "Digwadih, Jharkhand – 828110, India.",
    landmark: "Near SBI Digwadih 10 No. (Digwardih, Jealgora)",
    full: "Sonu Chowmin Dukan, G/F Nanak Niwas, Near SBI Digwadih 10 No., P.O. Jealgora, Dist. Dhanbad, Jharkhand – 828110, India.",
  },
  mapsDirectionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(
      "G/F NANAK NIWAS, NEAR SBI DIGWADIH 10 NO., PO JEALGORA, DIST DHANBAD, JHARKHAND 828110"
    ),
  mapsSearchUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      "G/F NANAK NIWAS, NEAR SBI DIGWADIH 10 NO., PO JEALGORA, DIST DHANBAD, JHARKHAND 828110"
    ),
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=" +
    encodeURIComponent(
      "G/F NANAK NIWAS, NEAR SBI DIGWADIH 10 NO., PO JEALGORA, DIST DHANBAD, JHARKHAND 828110"
    ) +
    "&t=&z=16&ie=UTF8&iwloc=&output=embed",
  schedule: {
    timezone: "Asia/Kolkata",
    openHour: 16,
    openMinute: 0,
    closeHour: 22,
    closeMinute: 0,
    operatingDays: [0, 1, 2, 3, 4, 5, 6],
    holidayExceptions: [],
  } satisfies OperatingSchedule,
  footer: {
    copyright: "© 2026 Sonu Chowmin Dukan. All Rights Reserved.",
    credit: "Designed & Developed by Ranjeet Kumar.",
  },
} as const;
