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
    line1: "Near PC28+28M, Dhanbad - Sindri Rd,",
    line2: "Digwadih, Jorapokhar,",
    line3: "G/F Nanak Niwas, Near SBI Digwadih 10 No.,",
    line4: "Jharkhand – 828110, India.",
    landmark: "Near PC28+28M, Dhanbad - Sindri Rd, Digwadih",
    full: "Sonu Chowmin Dukan, Near PC28+28M, Dhanbad - Sindri Rd, Digwadih, Jorapokhar, Jharkhand 828110",
  },
  mapsDirectionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(
      "PC28+28M, Dhanbad - Sindri Rd, Digwadih, Jorapokhar, Jharkhand 828110"
    ),
  mapsSearchUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      "PC28+28M, Dhanbad - Sindri Rd, Digwadih, Jorapokhar, Jharkhand 828110"
    ),
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=" +
    encodeURIComponent(
      "PC28+28M, Dhanbad - Sindri Rd, Digwadih, Jorapokhar, Jharkhand 828110"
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
