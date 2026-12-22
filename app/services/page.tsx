import type { Metadata } from "next";
import ServicesIndex from "./ServicesIndex";

export const metadata: Metadata = {
  title: "Publishing, Brand, Web, AI, Marketing, Apps, Games and 3D Services | Millennia Works",
  description: "Publishing, brand, web, AI media, marketing, apps, games and 3D. Every discipline under one studio, with one point of contact.",
  openGraph: {
    title: "Publishing, Brand, Web, AI, Marketing, Apps, Games and 3D Services | Millennia Works",
    description: "Publishing, brand, web, AI media, marketing, apps, games and 3D. Every discipline under one studio, with one point of contact.",
    type: "website",
    url: "https://millenniaworks.com/services",
    siteName: "Millennia Works",
  },
  twitter: {
    card: "summary_large_image",
    title: "Publishing, Brand, Web, AI, Marketing, Apps, Games and 3D Services | Millennia Works",
    description: "Publishing, brand, web, AI media, marketing, apps, games and 3D. Every discipline under one studio, with one point of contact.",
  },
};

export default function ServicesPage() {
  return <ServicesIndex />;
}
