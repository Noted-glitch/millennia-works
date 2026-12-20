import { PROJECT_CATEGORIES, type SiteSettings } from "@/lib/types";

export const DEFAULT_SETTINGS: SiteSettings = {
  contactEmail: "david@millenniaworks.com",
  tagline: "From Idea To Empire",

  heroEyebrow: "Millennia Works",
  heroTitleLine1: "From Idea",
  heroTitleLine2: "To Empire.",
  heroSubtitle: "Millennia Works helps authors, founders and product brands look established and sell with confidence, from book covers and interiors to brand identity, websites, AI media and 3D product animation.",
  heroCtaPrimaryLabel: "Request a quote",
  heroCtaSecondaryLabel: "See recent work",

  heroMediaType: "color",
  heroVideoUrl: "",
  heroVideoPoster: "",
  heroImageUrl: "",
  heroOverlayOpacity: 60,

  aboutEyebrow: "Who we are",
  aboutTitle: "A team of specialists.",
  aboutBody: "Millennia Works is built from experts across design, publishing, AI, and technology — each bringing years of their own craft, now working under one name. When you work with Millennia Works, you get all of it: the right specialist for every part of the job, coordinated as one.",

  contactCtaHeadline: "Let's build something that lasts.",
  contactCtaSubhead: "Tell us what you're building. One team, ready for every part of it.",
  contactCtaButtonLabel: "Send inquiry",
  responseTimePromise: "We respond within 24 hours.",
  whatsappNumber: "",
  bookingLink: "",

  metaTitle: "Book Cover Design, Brand and 3D Product Animation | Millennia Works",
  metaDescription: "Book cover design, interior formatting, brand identity, websites, AI media and 3D product animation from one studio.",
  ogImageUrl: "",

  announcementBar: {
    enabled: false,
    text: "",
    linkLabel: "",
    linkUrl: "",
  },

  servicesEnabled: Object.fromEntries(PROJECT_CATEGORIES.map((c) => [c, true])),

  socialLinks: [
    { label: "Instagram", url: "https://www.instagram.com/millenniaworks_" },
    { label: "LinkedIn", url: "https://www.linkedin.com/company/millennia-works/" },
    { label: "Behance", url: "https://www.behance.net/millenniaworks" },
    { label: "YouTube", url: "https://www.youtube.com/@themillenniaworks" },
    { label: "Pinterest", url: "https://www.pinterest.com/millenniaworks/" },
    { label: "TikTok", url: "https://www.tiktok.com/@millenniaworks_" },
  ],
};
