import type { Metadata } from "next";
import { getServiceBySlugServer } from "@/lib/server/services";
import { getSettingsServer } from "@/lib/server/settings";
import { ServiceContent } from "./ServiceContent";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [service, settings] = await Promise.all([
    getServiceBySlugServer(slug),
    getSettingsServer(),
  ]);

  if (!service && slug === "publishing-books") {
    return {
      title: "Book Cover Design and Interior Formatting | Millennia Works",
      description: "Book cover design, interior formatting and workbook design for indie authors, small publishers, coaches and consultants. Packages start at $450.",
    };
  }
  if (!service && slug === "3d-motion") {
    return {
      title: "3D Product Animation and Renders | Millennia Works",
      description: "3D product animation and renders for product brands, made for social, ads and launch pages. Projects start at $695.",
    };
  }
  if (!service) {
    return {
      title: `Service not found | Millennia Works`,
      description: settings.metaDescription,
      robots: { index: false, follow: true },
    };
  }

  const ogImage = service.coverImageUrl || settings.ogImageUrl;
  const images = ogImage ? [{ url: ogImage }] : [];

  const seoTitle = slug === "publishing-books"
    ? "Book Cover Design and Interior Formatting | Millennia Works"
    : slug === "3d-motion"
      ? "3D Product Animation and Renders | Millennia Works"
      : `${service.title} | Millennia Works`;
  const seoDescription = slug === "publishing-books"
    ? "Book cover design, interior formatting and workbook design for indie authors, small publishers, coaches and consultants. Packages start at $450."
    : slug === "3d-motion"
      ? "3D product animation and renders for product brands, made for social, ads and launch pages. Projects start at $695."
      : service.longDescription;
  return {
    title: seoTitle,
    description: seoDescription,
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      type: "website",
      url: `https://millenniaworks.com/${service.slug}`,
      siteName: "Millennia Works",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
      images,
    },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ServiceContent slug={slug} />;
}
