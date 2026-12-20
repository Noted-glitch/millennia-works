import type { Metadata } from "next";
import WorkIndex from "./WorkIndex";

export const metadata: Metadata = {
  title: "Selected Work, Books, Brand, AI Media and 3D | Millennia Works",
  description: "Selected book design, brand, AI media and 3D product animation work from Millennia Works.",
  openGraph: {
    title: "Selected Work, Books, Brand, AI Media and 3D | Millennia Works",
    description: "Brand, digital, and creative projects built for ambitious founders.",
    type: "website",
    url: "https://millenniaworks.com/work",
    siteName: "Millennia Works",
  },
  twitter: {
    card: "summary_large_image",
    title: "Selected Work, Books, Brand, AI Media and 3D | Millennia Works",
    description: "Brand, digital, and creative projects built for ambitious founders.",
  },
};

export default function WorkPage() {
  return <WorkIndex />;
}
