import type { Metadata } from "next";
import ServicesIndex from "./ServicesIndex";

export const metadata: Metadata = {
  title: "Book, Brand, Web, AI Media and 3D Services | Millennia Works",
  description: "Brand, AI media, publishing, web, marketing, apps, and 3D — every discipline under one studio.",
  openGraph: {
    title: "Book, Brand, Web, AI Media and 3D Services | Millennia Works",
    description: "Brand, AI media, publishing, web, marketing, apps, and 3D — every discipline under one studio.",
    type: "website",
    url: "https://millenniaworks.com/services",
    siteName: "Millennia Works",
  },
  twitter: {
    card: "summary_large_image",
    title: "Book, Brand, Web, AI Media and 3D Services | Millennia Works",
    description: "Brand, AI media, publishing, web, marketing, apps, and 3D — every discipline under one studio.",
  },
};

export default function ServicesPage() {
  return <ServicesIndex />;
}
