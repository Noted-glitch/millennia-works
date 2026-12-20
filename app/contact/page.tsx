import type { Metadata } from "next";
import { ContactContent } from "./ContactContent";

export const metadata: Metadata = {
  title: "Request a Quote | Millennia Works",
  description: "Request a quote for book cover design, interior formatting, brand identity, websites, AI media or 3D product animation.",
  openGraph: {
    title: "Request a Quote | Millennia Works",
    description: "Tell Millennia Works what you are building and get one clear quote.",
    type: "website",
    url: "https://millenniaworks.com/contact",
    siteName: "Millennia Works",
  },
};

export default function ContactPage() {
  return <ContactContent />;
}
