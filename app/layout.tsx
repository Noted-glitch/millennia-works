import type { Metadata } from "next";
import { Playfair_Display, Montserrat, Inter } from "next/font/google";
import { SettingsProvider } from "@/lib/settings-context";
import { getSettingsServer } from "@/lib/server/settings";
import { CustomCursor } from "@/components/CustomCursor";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettingsServer();
  const ogImages = [{ url: settings.ogImageUrl || "/brand/og-fallback.png" }];
  return {
    metadataBase: new URL("https://millenniaworks.com"),
    title: "Book Cover Design, Brand and 3D Product Animation | Millennia Works",
    description: "Millennia Works helps authors, founders and product brands with book cover design, interior formatting, brand identity, websites, AI media and 3D product animation.",
    other: { "p:domain_verify": "93f8e300d2125bc856514e2ff0f03fd0" },
    keywords: [
      "creative agency",
      "digital agency",
      "AI content",
      "brand design",
      "web development",
      "Lagos",
      "Nigeria",
    ],
    openGraph: {
      title: "Book Cover Design, Brand and 3D Product Animation | Millennia Works",
      description: "Book design, brand, web, AI media and 3D product animation from one studio.",
      url: "https://millenniaworks.com",
      siteName: "Millennia Works",
      type: "website",
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: "Book Cover Design, Brand and 3D Product Animation | Millennia Works",
      description: "Book design, brand, web, AI media and 3D product animation from one studio.",
      images: ogImages,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSettingsServer();

  const sameAs = Array.from(new Set([
    "https://www.instagram.com/millenniaworks_",
    "https://www.linkedin.com/company/millennia-works/",
    "https://www.behance.net/millenniaworks",
    "https://www.youtube.com/@themillenniaworks",
    "https://www.pinterest.com/millenniaworks/",
    "https://www.tiktok.com/@millenniaworks_",
    ...settings.socialLinks.map((l) => l.url).filter(Boolean),
  ]));

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Millennia Works",
    url: "https://millenniaworks.com",
    logo: {
      "@type": "ImageObject",
      url: "https://millenniaworks.com/brand/logo-icon-gold.png",
    },
    description: settings.metaDescription || settings.tagline,
    slogan: settings.tagline,
    ...(settings.contactEmail && { email: settings.contactEmail }),
    ...(sameAs.length > 0 && { sameAs }),
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Millennia Works",
    url: "https://millenniaworks.com",
    description: settings.metaDescription || settings.tagline,
  };

  return (
    <html lang="en">
      <body
        className={`${playfair.variable} ${montserrat.variable} ${inter.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationSchema, websiteSchema]).replace(/</g, "\\u003c"),
          }}
        />
        <SettingsProvider>{children}</SettingsProvider>
        <CustomCursor />
        <Analytics />
      </body>
    </html>
  );
}