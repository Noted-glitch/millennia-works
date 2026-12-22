"use client";

import { motion } from "framer-motion";
import { useReveal } from "@/lib/motion";
import type { Service } from "@/lib/types";

// Shared service presentation for the homepage and the Services page, so
// the two surfaces cannot drift apart again. Gold line icon, flush
// hairline grid cell, hover fill and lift, no preview panel. David chose
// this treatment for homepage services on 2026-12-20.

// Display copy follows David writing rule. CMS titles and descriptions
// sometimes carry dashes, so clean them at render time while the stored
// records stay untouched.
export function cleanServiceCopy(value?: string) {
  if (!value) return "";
  return value
    .replace(/\s*[\u2014\u2013]\s*/g, ", ")
    .replace(/\s+-\s+/g, ", ")
    .replace(/AI-generated/g, "AI generated")
    .replace(/Full-service/g, "Full service")
    .replace(/full-service/g, "full service")
    .replace(/,\s*,/g, ",")
    .trim();
}

export function serviceDisplayTitle(title: string) {
  return cleanServiceCopy(title).replace(/\s*&\s*/g, " and ");
}

export function ServiceIcon({ title }: { title: string }) {
  const t = title.toLowerCase();
  const path = t.includes("book") || t.includes("publish") ? "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"
    : t.includes("3d") || t.includes("motion") ? "M12 2l9 5v10l-9 5-9-5V7l9-5zM12 12l9-5M12 12v10M12 12L3 7"
    : t.includes("brand") ? "M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5L12 3z"
    : t.includes("web") ? "M3 5h18v14H3zM3 9h18M7 7h.01M10 7h.01"
    : t.includes("ai") || t.includes("media") || t.includes("content") ? "M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"
    : t.includes("app") || t.includes("game") ? "M7 2h10v20H7zM11 18h2"
    : t.includes("market") ? "M3 11l14-6v14L3 13v-2zM7 13v6a2 2 0 0 0 4 0v-4"
    : "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z";
  return (<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-6 h-10 w-10 text-gold transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-[-4deg] group-focus-visible:-translate-y-1.5"><path d={path} /></svg>);
}

export interface ServiceCardData {
  tag: string;
  title: string;
  shortDescription: string;
  slug?: string;
  outcome?: string;
  includes?: string[];
}

export function ServiceCard({
  service,
  index,
  active,
  onActivate,
  detailed = false,
}: {
  service: ServiceCardData;
  index: number;
  active?: boolean;
  onActivate?: () => void;
  detailed?: boolean;
}) {
  const reveal = useReveal();
  const title = serviceDisplayTitle(service.title);
  const body = (
    <>
      <ServiceIcon title={service.title} />
      <p className="text-gold text-xs tracking-widest mb-6 font-[family-name:var(--font-montserrat)]">{service.tag}</p>
      <h3 className="font-[family-name:var(--font-playfair)] text-2xl mb-4 group-hover:text-gold transition-colors">{title}</h3>
      <p className="text-champagne/80 text-sm leading-relaxed mb-4">{cleanServiceCopy(service.outcome || service.shortDescription)}</p>
      {detailed && service.includes && service.includes.length > 0 && (
        <ul className="mb-6 space-y-2">
          {service.includes.map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-champagne/90">
              <span aria-hidden="true" className="mt-3 h-px w-4 shrink-0 bg-gold/60" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
      {service.slug && (
        <p className="mt-auto text-gold text-[10px] tracking-widest uppercase font-[family-name:var(--font-montserrat)] opacity-70 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Explore {"\u2192"}</p>
      )}
    </>
  );
  const className = `santom-card flex h-full flex-col bg-navy p-8 md:p-10 hover:bg-graphite transition-colors group ${service.slug ? "cursor-pointer" : ""} ${active ? "outline outline-1 outline-gold/70" : ""}`;
  if (!service.slug) {
    return (
      <motion.div
        {...reveal.props(index)}
        onMouseEnter={onActivate}
        onFocus={onActivate}
        tabIndex={0}
        className={className}
      >
        {body}
      </motion.div>
    );
  }
  return (
    <motion.a
      href={`/${service.slug}`}
      {...reveal.props(index)}
      onMouseEnter={onActivate}
      onFocus={onActivate}
      className={className}
    >
      {body}
    </motion.a>
  );
}

export type { Service };
