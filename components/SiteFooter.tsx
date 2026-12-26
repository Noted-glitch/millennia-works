"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useSettings } from "@/lib/settings-context";
import { useReveal } from "@/lib/motion";

const SOCIALS = [
  { label: "Instagram", url: "https://www.instagram.com/millenniaworks_" },
  { label: "LinkedIn", url: "https://www.linkedin.com/company/millennia-works/" },
  { label: "Behance", url: "https://www.behance.net/millenniaworks" },
  { label: "YouTube", url: "https://www.youtube.com/@themillenniaworks" },
  { label: "Pinterest", url: "https://www.pinterest.com/millenniaworks/" },
  { label: "TikTok", url: "https://www.tiktok.com/@millenniaworks_" },
];

export function SiteFooter({ quoteHref = "/contact", compactCta = false, hideCta = false }: { quoteHref?: string; compactCta?: boolean; hideCta?: boolean } = {}) {
  const { settings } = useSettings();
  const socials = SOCIALS.map((s) => settings.socialLinks.find((x) => x.label.toLowerCase() === s.label.toLowerCase()) || s);
  const reveal = useReveal();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gold/10">
      {/* CTA strip. Hidden on the contact page, where it would link back to itself. */}
      {!hideCta && (
      <motion.div {...reveal.props()} className={`${compactCta ? "py-16 md:py-24" : "py-26 md:py-42"} px-6 text-center border-b border-gold/10`}>
        <p className="text-xs tracking-[0.2em] uppercase text-gold mb-6 font-[family-name:var(--font-montserrat)]">Ready to begin?</p>
        <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-10">
          Let&apos;s build something<br />
          <span className="text-gold italic">worth remembering.</span>
        </h2>
        <a href={quoteHref} className="btn btn-primary">
          Request a quote
        </a>
      </motion.div>
      )}

      {/* Sign-off — the closing moment (§7.4) */}
      <motion.div {...reveal.props()} className={`${compactCta ? "py-14 md:py-20" : "py-24 md:py-36"} px-6 text-center`}>
        <div className="w-12 h-px bg-gold/60 mx-auto mb-10" />
        <p className="font-[family-name:var(--font-playfair)] text-4xl md:text-6xl lg:text-7xl font-normal leading-[1.05]">
          From Idea to <span className="text-gold italic">Empire.</span>
        </p>
      </motion.div>

      {/* Bottom bar */}
      <div className="py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start gap-3">
            <a href="/" className="inline-flex" aria-label="Millennia Works home">
              <Image
                src="/brand/logo-icon-gold.png"
                alt="Millennia Works"
                width={80}
                height={80}
                className="h-14 w-auto"
              />
            </a>
            <p className="text-champagne/90 text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)]">{settings.tagline}</p>
            <p className="text-champagne text-[13px]">Based in Lagos. Working with clients in the United States, the United Kingdom, Canada and Australia.</p>
            <nav aria-label="Services" className="flex flex-wrap justify-center md:justify-start gap-x-4 gap-y-2 text-[13px] text-champagne">
              <Link href="/publishing-books" className="hover:text-gold">Publishing and Books</Link>
              <Link href="/brand-creative" className="hover:text-gold">Brand and Creative</Link>
              <Link href="/web-app-development" className="hover:text-gold">Web and App Development</Link>
              <Link href="/ai-content-media" className="hover:text-gold">AI Content and Media</Link>
              <Link href="/digital-marketing" className="hover:text-gold">Digital Marketing</Link>
              <Link href="/apps-games" className="hover:text-gold">Apps and Games</Link>
              <Link href="/3d-motion" className="hover:text-gold">3D and Motion</Link>
              <Link href="/work" className="hover:text-gold">Work</Link>
              <Link href="/contact" className="hover:text-gold">Contact</Link>
            </nav>
          </div>

          {socials.length > 0 && (
            <div className="flex flex-wrap justify-center items-center gap-x-5 gap-y-3 text-[13px] tracking-widest uppercase font-[family-name:var(--font-montserrat)] text-champagne/90">
              {socials.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="link-underline hover:text-gold transition-colors">{s.label}</a>
              ))}
            </div>
          )}

          <p className="text-champagne/90 text-xs">© {year} Millennia Works. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
