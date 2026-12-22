"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { getAllServices } from "@/lib/services";
import { getAllProjects } from "@/lib/portfolio";
import { getAllTestimonials } from "@/lib/testimonials";
import { slugify } from "@/lib/slug";
import { useSettings } from "@/lib/settings-context";
import { useReveal } from "@/lib/motion";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { GhostWord } from "@/components/GhostWord";
import { ProjectMedia } from "@/components/ProjectMedia";
import { ServiceCard, cleanServiceCopy, serviceDisplayTitle } from "@/components/ServiceCard";
import type { Service, Project, Testimonial } from "@/lib/types";

// Balanced depth for every discipline, so no card carries three times
// the copy of its neighbours and each one names a clear outcome plus
// what is included. Prices are only stated where David has set an
// anchor. Everything else is quoted by scope.
const SERVICE_DEPTH: Record<string, { outcome: string; includes: string[] }> = {
  "publishing-books": {
    outcome: "Manuscripts become shelf ready books readers trust, from first reader report to release files.",
    includes: ["Beta reading, proofreading and editing", "Cover, interior and workbook design", "KDP and IngramSpark publishing support"],
  },
  "brand-creative": {
    outcome: "A recognisable identity that earns trust on sight, across packaging, print and screen.",
    includes: ["Logo and visual identity system", "Brand guidelines and launch graphics", "Social and campaign design"],
  },
  "web-app-development": {
    outcome: "Fast, clear websites and web apps you own, built to turn visits into enquiries.",
    includes: ["Website design and build", "Web apps and client portals", "Care, speed and search foundations"],
  },
  "ai-content-media": {
    outcome: "Consistent AI imagery and media with human direction, made for campaigns at scale.",
    includes: ["AI personas and product imagery", "Social content and ad creative", "Short form video and motion cuts"],
  },
  "digital-marketing": {
    outcome: "Attention turned into enquiries, with content and campaigns pulling in one direction.",
    includes: ["Content and social planning", "Launch and campaign support", "Clear reporting on what worked"],
  },
  "apps-games": {
    outcome: "Interactive products shaped from first concept to a launch people can actually use.",
    includes: ["App and game concept design", "Interface design and prototyping", "Build support through launch"],
  },
  "3d-motion": {
    outcome: "Product films and renders that show scale, texture and detail before a camera can.",
    includes: ["3D product animation from $695", "Renders for listings and launch pages", "Social and ad cuts in every size"],
  },
};

const PROCESS = [
  { title: "Brief", body: "You share the goal, the audience and the deadline in plain words." },
  { title: "Design", body: "You review clear directions early, before detail locks in." },
  { title: "Production", body: "Specialists build the work together, with one point of contact." },
  { title: "Launch", body: "You receive organised files ready for shelf, site, social and ads." },
];

function isConceptProject(project: Project) {
  const text = `${project.id} ${project.slug || ""} ${project.title} ${project.client || ""}`.toLowerCase();
  return text.includes("concept");
}

function normaliseCategory(value?: string) {
  return (value || "").toLowerCase().replace(/&/g, "and").replace(/\s+/g, " ").trim();
}

// Selected client work across disciplines. Client work leads, one strong
// piece per discipline first, then the next client pieces by order.
// Concept samples only fill gaps and stay clearly labelled.
function selectProofProjects(projects: Project[], limit: number) {
  const client = projects.filter((p) => !isConceptProject(p) && (p.imageUrl || p.videoUrl));
  const concept = projects.filter((p) => isConceptProject(p) && (p.imageUrl || p.videoUrl));
  const picked: Project[] = [];
  const seenCategories = new Set<string>();
  for (const project of client) {
    const category = normaliseCategory(project.category);
    if (!seenCategories.has(category)) {
      seenCategories.add(category);
      picked.push(project);
    }
    if (picked.length >= limit) return picked;
  }
  for (const project of [...client, ...concept]) {
    if (!picked.includes(project)) picked.push(project);
    if (picked.length >= limit) break;
  }
  return picked;
}

function heroProofProjects(projects: Project[]) {
  const client = projects.filter((p) => !isConceptProject(p) && p.imageUrl);
  const wanted = ["publishing and books", "3d and motion", "brand and creative"];
  const picked: Project[] = [];
  for (const category of wanted) {
    const match = client.find((p) => normaliseCategory(p.category) === category && !picked.includes(p));
    if (match) picked.push(match);
  }
  for (const project of client) {
    if (picked.length >= 3) break;
    if (!picked.includes(project)) picked.push(project);
  }
  return picked.slice(0, 3);
}

export default function ServicesIndex() {
  const { settings } = useSettings();
  const [services, setServices] = useState<Service[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeService, setActiveService] = useState(0);
  const reveal = useReveal();

  useEffect(() => {
    async function load() {
      try {
        const [serviceData, projectData, testimonialData] = await Promise.all([
          getAllServices(),
          getAllProjects(),
          getAllTestimonials(),
        ]);
        setServices(serviceData);
        setProjects(projectData);
        setTestimonials(testimonialData);
      } catch (err) {
        console.error("Failed to load services page:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const visibleServices = services.filter((s) => settings.servicesEnabled[s.category] !== false);
  const heroProof = heroProofProjects(projects);
  const proofProjects = selectProofProjects(projects, 6);
  const guidanceSpan = `${(visibleServices.length + 1) % 2 === 0 ? "" : "md:col-span-2"} ${["lg:col-span-3", "lg:col-span-2", ""][(visibleServices.length + 1) % 3]}`;

  return (
    <main className="min-h-screen bg-navy text-pearl">
      <SiteNav activeLink="services" />

      {/* Hero with proof */}
      <section className="border-b border-gold/10 px-6 pb-16 pt-36 md:pb-24 md:pt-44">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div {...reveal.onMount()}>
            <p className="text-xs tracking-[0.2em] uppercase text-gold mb-6 font-[family-name:var(--font-montserrat)]">What we do</p>
            <h1 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-8">
              Every discipline,<br />
              <span className="text-gold italic">one studio.</span>
            </h1>
            <p className="text-champagne/90 text-[17px] md:text-[19px] max-w-[62ch] leading-[1.7]">
              Books, brand, web, AI media, marketing, apps, games and 3D, handled by eight specialists with one point of contact, so every part of your launch moves in the same direction.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <Link href="/contact" className="btn btn-primary">Request a quote</Link>
              <a href="#services-grid" className="link-underline text-gold text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] hover:text-pearl transition-colors">Explore services</a>
            </div>
            <p className="mt-8 text-sm leading-relaxed text-champagne/80">
              Book packages start at $450. 3D product animation starts at $695. Every other service is quoted by scope, with the final quote agreed before work begins.
            </p>
          </motion.div>
          {heroProof.length > 0 && (
            <motion.div {...reveal.mountImage()} className="grid grid-cols-3 items-end gap-4 md:gap-6" aria-label="Selected client work across disciplines">
              {heroProof.map((project, index) => (
                <a
                  key={project.id}
                  href={`/work/${project.slug || slugify(project.title)}`}
                  className={`group block border border-gold/20 bg-graphite p-2 transition duration-500 hover:-translate-y-2 hover:border-gold/60 ${index === 1 ? "mb-8" : ""}`}
                >
                  <span className="block aspect-[3/4] overflow-hidden bg-navy">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={project.imageUrl} alt={cleanServiceCopy(project.title)} className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.02]" />
                  </span>
                  <span className="block px-1 pb-1 pt-3 text-[10px] tracking-[0.18em] uppercase text-champagne/80 font-[family-name:var(--font-montserrat)]">
                    {serviceDisplayTitle(project.category)}
                  </span>
                </a>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Service cards, same presentation as the homepage */}
      <section id="services-grid" className="relative overflow-hidden border-t border-gold/10 px-6 py-20 md:py-28">
        <div className="mx-auto max-w-7xl">
          <motion.div {...reveal.props()} className="relative mb-16 text-center">
            <GhostWord>SERVICES</GhostWord>
            <div className="relative z-10">
              <p className="text-xs tracking-[0.2em] uppercase text-gold mb-6 font-[family-name:var(--font-montserrat)]">Seven core services</p>
              <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">
                Pick one discipline,<br />
                <span className="text-gold italic">or hand over the whole launch.</span>
              </h2>
            </div>
          </motion.div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-gold/10">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-navy p-8 md:p-10 space-y-4">
                  <div className="skeleton h-3 w-20 rounded" />
                  <div className="skeleton h-7 w-3/4 rounded" />
                  <div className="space-y-2">
                    <div className="skeleton h-3 w-full rounded" />
                    <div className="skeleton h-3 w-5/6 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : visibleServices.length === 0 ? (
            <div className="border border-gold/20 p-12 text-center max-w-2xl mx-auto">
              <p className="text-champagne/70 mb-2">No services listed yet.</p>
              <p className="text-taupe text-sm">The full offering is being written up. Check back soon.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-gold/10">
              {visibleServices.map((service, i) => {
                const depth = SERVICE_DEPTH[service.slug];
                return (
                  <ServiceCard
                    key={service.id}
                    service={{
                      tag: service.tag,
                      title: service.title,
                      shortDescription: service.shortDescription,
                      slug: service.slug,
                      outcome: depth?.outcome,
                      includes: depth?.includes || service.bullets.slice(0, 3).map((b) => cleanServiceCopy(b)),
                    }}
                    index={i}
                    active={activeService === i}
                    onActivate={() => setActiveService(i)}
                    detailed
                  />
                );
              })}
              <motion.div
                {...reveal.props(visibleServices.length)}
                className={`flex flex-col justify-center bg-navy p-8 md:p-10 ${guidanceSpan}`}
              >
                <p className="text-xs tracking-[0.2em] uppercase text-gold font-[family-name:var(--font-montserrat)]">Not sure where to start?</p>
                <h3 className="mt-4 font-[family-name:var(--font-playfair)] text-2xl text-pearl">Tell us what you are building.</h3>
                <p className="mt-3 max-w-[52ch] leading-relaxed text-champagne/90">
                  Most launches need more than one discipline. Share the goal and deadline, and we will recommend the right mix with a clear quote before any work begins.
                </p>
                <div className="mt-7">
                  <Link href="/contact" className="inline-flex items-center gap-3 border border-gold/30 rounded px-7 py-3.5 text-gold text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] transition-colors hover:bg-gold hover:text-navy">
                    Request a quote
                    <span aria-hidden="true">{"\u2192"}</span>
                  </Link>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </section>

      {/* Proof, selected client work */}
      {proofProjects.length > 0 && (
        <section className="border-t border-gold/10 px-6 py-20 md:py-28">
          <div className="mx-auto max-w-7xl">
            <motion.div {...reveal.props()} className="mb-14 text-center">
              <p className="text-xs tracking-[0.2em] uppercase text-gold mb-6 font-[family-name:var(--font-montserrat)]">Selected work</p>
              <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">
                Proof across <span className="text-gold italic">every discipline.</span>
              </h2>
              <p className="mx-auto mt-6 max-w-[62ch] leading-relaxed text-champagne/90">
                Real client work leads. Any concept sample is labelled plainly, so you always know what you are looking at.
              </p>
            </motion.div>
            <div className="grid gap-6 md:grid-cols-3">
              {proofProjects.map((project, i) => {
                const concept = isConceptProject(project);
                return (
                  <motion.a
                    key={project.id}
                    href={`/work/${project.slug || slugify(project.title)}`}
                    {...reveal.props(i)}
                    whileHover={reveal.cardHover()}
                    className="block h-full"
                  >
                    <div className="santom-card flex h-full flex-col overflow-hidden border border-gold/10 bg-graphite transition-colors duration-[500ms] hover:border-gold/60 group">
                      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-navy p-5">
                        {(project.videoUrl || project.imageUrl) && (
                          <ProjectMedia project={project} className="max-h-full w-auto max-w-full object-contain transition-transform duration-[500ms] group-hover:scale-[1.02] motion-reduce:group-hover:scale-100" />
                        )}
                        {concept && (
                          <span className="absolute left-4 top-4 border border-gold/60 bg-navy/90 px-3 py-1 text-[10px] tracking-[0.18em] uppercase text-gold font-[family-name:var(--font-montserrat)]">Concept work</span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-6 md:p-7">
                        <p className="text-xs tracking-[0.2em] uppercase text-gold mb-2 font-[family-name:var(--font-montserrat)]">
                          {concept ? "Original concept samples" : serviceDisplayTitle(project.category)}
                        </p>
                        <h3 className="font-[family-name:var(--font-playfair)] text-2xl text-pearl mb-2 leading-tight">{cleanServiceCopy(project.title)}</h3>
                        {project.description && (
                          <p className="text-taupe text-sm leading-relaxed line-clamp-2">{cleanServiceCopy(project.description)}</p>
                        )}
                      </div>
                    </div>
                  </motion.a>
                );
              })}
            </div>
            <div className="mt-12 text-center">
              <Link href="/work" className="link-underline text-gold text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] hover:text-pearl transition-colors">
                View all work
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="border-t border-gold/10 bg-graphite/30 px-6 py-20 md:py-28">
          <div className="mx-auto max-w-7xl">
            <motion.div {...reveal.props()} className="mb-12 text-center">
              <p className="text-xs tracking-[0.2em] uppercase text-gold mb-6 font-[family-name:var(--font-montserrat)]">In their words</p>
              <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">
                Kind words, <span className="text-gold italic">kept on the shelf.</span>
              </h2>
            </motion.div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t, i) => (
                <motion.div
                  key={t.id}
                  {...reveal.props(i)}
                  className="relative overflow-hidden border border-gold/20 bg-graphite/20 p-8 md:p-10"
                >
                  <span aria-hidden="true" className="pointer-events-none absolute right-6 top-4 select-none font-[family-name:var(--font-playfair)] leading-none text-gold/10" style={{ fontSize: "8rem" }}>&ldquo;</span>
                  <div className="relative">
                    <p className="text-gold text-[10px] tracking-[0.2em] uppercase font-[family-name:var(--font-montserrat)] mb-5">{cleanServiceCopy(t.category)}</p>
                    <p className="mb-8 font-[family-name:var(--font-playfair)] text-base italic leading-relaxed text-champagne md:text-lg">{t.quote}</p>
                    <div className="border-t border-gold/20 pt-5">
                      <p className="text-sm font-medium text-pearl">{t.clientName}</p>
                      <p className="mt-1 text-xs uppercase tracking-widest text-taupe font-[family-name:var(--font-montserrat)]">
                        {t.role}{t.role && t.company && " · "}{t.company}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Process */}
      <section className="border-t border-gold/10 px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <motion.div {...reveal.props()} className="mb-14 text-center">
            <p className="text-xs tracking-[0.2em] uppercase text-gold mb-6 font-[family-name:var(--font-montserrat)]">How it runs</p>
            <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">
              One brief. <span className="text-gold italic">One point of contact.</span>
            </h2>
          </motion.div>
          <ol className="grid gap-6 md:grid-cols-4">
            {PROCESS.map((step, i) => (
              <motion.li key={step.title} {...reveal.props(i)} className="border border-gold/20 bg-graphite/30 p-7">
                <p className="text-gold text-xs tracking-widest uppercase mb-5 font-[family-name:var(--font-montserrat)]">Step {i + 1} · {step.title}</p>
                <p className="leading-relaxed text-champagne/90">{step.body}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <SiteFooter compactCta />
    </main>
  );
}
