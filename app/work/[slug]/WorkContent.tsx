"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getProjectBySlug, getAllProjects } from "@/lib/portfolio";
import { slugify } from "@/lib/slug";
import { useReveal } from "@/lib/motion";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ProjectMedia } from "@/components/ProjectMedia";
import type { Project } from "@/lib/types";

function cleanCopy(value?: string) {
  if (!value) return "";
  return value
    .replace(/\s*[\u2014\u2013]\s*/g, ", ")
    .replace(/\s+-\s+/g, ", ")
    .replace(/,\s*,/g, ",")
    .trim();
}

function isConcept(project: Project) {
  const text = `${project.id || ""} ${project.slug || ""} ${project.title} ${project.client || ""}`.toLowerCase();
  return text.includes("concept");
}

export function WorkContent({ slug }: { slug: string }) {
  const [project, setProject]   = useState<Project | null>(null);
  const [related, setRelated]   = useState<Project[]>([]);
  const [loading, setLoading]   = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const reveal = useReveal();

  useEffect(() => {
    async function load() {
      try {
        const [match, all] = await Promise.all([getProjectBySlug(slug), getAllProjects()]);
        if (!match) { setNotFound(true); return; }
        setProject(match);
        setRelated(all.filter((p) => p.id !== match.id && (p.videoUrl || p.imageUrl)).sort((a, b) => Number(isConcept(a)) - Number(isConcept(b))).slice(0, 3));
      } catch (err) {
        console.error("Failed to load project:", err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  // Lightbox: lock body scroll and wire up keyboard nav (Esc / arrows).
  useEffect(() => {
    if (lightbox === null) return;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      const gallery = project?.galleryImageUrls;
      if (!gallery || gallery.length === 0) return;
      if (e.key === "Escape") setLightbox(null);
      else if (e.key === "ArrowLeft") setLightbox((v) => (v === null ? v : (v - 1 + gallery.length) % gallery.length));
      else if (e.key === "ArrowRight") setLightbox((v) => (v === null ? v : (v + 1) % gallery.length));
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, project]);

  return (
    <main className="min-h-screen bg-navy text-pearl">
      <SiteNav activeLink="work" />

      {loading ? (
        <div className="pt-44 md:pt-64 pb-26 md:pb-42 px-6">
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="skeleton h-3 w-24 rounded" />
            <div className="skeleton h-14 w-3/4 rounded" />
            <div className="skeleton h-3 w-48 rounded" />
            <div className="aspect-[16/9] skeleton mt-8" />
            <div className="max-w-2xl mt-12 space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={`skeleton h-4 rounded ${i % 4 === 3 ? "w-2/3" : "w-full"}`} />
              ))}
            </div>
          </div>
        </div>
      ) : notFound || !project ? (
        <section className="min-h-screen flex items-center justify-center px-6 pt-20">
          <div className="text-center max-w-md">
            <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">Not found</p>
            <h1 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-6">Project not found.</h1>
            <p className="text-champagne/70 mb-8">This project may have been moved or removed.</p>
            <a href="/#work" className="link-underline inline-block text-accent text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] hover:text-pearl transition-colors">← Back to work</a>
          </div>
        </section>
      ) : (
        <>
          {/* ── Hero ── */}
          <section className="pt-44 md:pt-64 pb-0 px-6">
            <div className="max-w-5xl mx-auto">
              <motion.div
                {...reveal.onMount()}
                className="mb-10"
              >
                <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">{cleanCopy(project.category)}{isConcept(project) ? " · Concept sample" : ""}</p>
                <h1 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-6">
                  {cleanCopy(project.title)}
                </h1>
                <div className="flex items-center gap-3 text-taupe text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] flex-wrap">
                  {project.client && <span>{project.client}</span>}
                  {project.client && project.year && <span>·</span>}
                  {project.year && <span>{project.year}</span>}
                </div>
              </motion.div>

              {(project.videoUrl || project.imageUrl) && (
                <motion.div
                  {...reveal.mountImage()}
                  className="aspect-[16/9] bg-graphite overflow-hidden border border-accent/10"
                >
                  <ProjectMedia project={project} eager className={project.category === "Publishing & Books" ? "h-full w-full object-contain p-8" : "h-full w-full object-cover"} />
                </motion.div>
              )}
            </div>
          </section>

          {/* ── Content ── */}
          <section className="py-26 md:py-42 px-6">
            <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-16">

              {/* Description */}
              <motion.div
                {...reveal.onMount(3)}
                className="md:col-span-2"
              >
                <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">About the project</p>
                <p className="text-champagne text-[17px] md:text-[19px] leading-[1.7] max-w-[65ch]">{cleanCopy(project.description)}</p>
                <div className="mt-12 grid gap-5 sm:grid-cols-3">
                  <div className="border border-accent/15 bg-graphite/30 p-6">
                    <p className="text-xs tracking-[0.2em] uppercase text-accent mb-3 font-[family-name:var(--font-montserrat)]">The need</p>
                    <p className="text-champagne/90 leading-relaxed">{isConcept(project) ? "A clear sample of range, created by Millennia Works. Concept work, not client work." : project.category === "Publishing & Books" ? "A book that looks credible to readers and ready for shelves and online stores." : project.category === "3D & Motion" ? "A product story that reads clearly on a product page, launch post or feed." : "Creative work that helps the right buyer understand the offer fast."}</p>
                  </div>
                  <div className="border border-accent/15 bg-graphite/30 p-6">
                    <p className="text-xs tracking-[0.2em] uppercase text-accent mb-3 font-[family-name:var(--font-montserrat)]">What we made</p>
                    <p className="text-champagne/90 leading-relaxed">{cleanCopy(project.description) || cleanCopy(project.title)}</p>
                  </div>
                  <div className="border border-accent/15 bg-graphite/30 p-6">
                    <p className="text-xs tracking-[0.2em] uppercase text-accent mb-3 font-[family-name:var(--font-montserrat)]">Next step</p>
                    <p className="text-champagne/90 leading-relaxed">Share a short brief and receive a clear scope, a plain price and the next step.</p>
                    <a href="/contact" className="mt-4 inline-block text-accent text-xs tracking-widest uppercase underline underline-offset-4 font-[family-name:var(--font-montserrat)] hover:text-pearl">Request a quote</a>
                  </div>
                </div>

                {(project.projectUrl || project.youtubeUrl) && (
                  <div className="mt-10 flex flex-wrap gap-4">
                    {project.projectUrl && (
                      <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                        View live project ↗
                      </a>
                    )}
                    {project.youtubeUrl && (
                      <a href={project.youtubeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                        Watch full film ↗
                      </a>
                    )}
                  </div>
                )}
              </motion.div>

              {/* Metadata sidebar */}
              <motion.aside
                {...reveal.onMount(4)}
                className="space-y-8 border-t md:border-t-0 md:border-l border-accent/10 pt-10 md:pt-0 md:pl-10"
              >
                {project.client && (
                  <div>
                    <p className="text-[10px] tracking-widest uppercase text-taupe mb-2 font-[family-name:var(--font-montserrat)]">Client</p>
                    <p className="text-pearl text-sm">{project.client}</p>
                  </div>
                )}
                {project.year && (
                  <div>
                    <p className="text-[10px] tracking-widest uppercase text-taupe mb-2 font-[family-name:var(--font-montserrat)]">Year</p>
                    <p className="text-pearl text-sm">{project.year}</p>
                  </div>
                )}
                <div>
                  <p className="text-[10px] tracking-widest uppercase text-taupe mb-2 font-[family-name:var(--font-montserrat)]">Discipline</p>
                  <p className="text-pearl text-sm">{cleanCopy(project.category)}{isConcept(project) ? " · Concept sample" : ""}</p>
                </div>
              </motion.aside>
            </div>
          </section>

          {/* ── Gallery ── */}
          {project.galleryImageUrls && project.galleryImageUrls.length > 0 && (
            <section className="py-26 md:py-42 px-6 border-t border-accent/10">
              <div className="max-w-5xl mx-auto">
                <motion.div
                  {...reveal.props()}
                  className="mb-10"
                >
                  <p className="text-xs tracking-[0.2em] uppercase text-accent mb-2 font-[family-name:var(--font-montserrat)]">Gallery</p>
                  <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">A closer <span className="text-accent italic">look.</span></h2>
                </motion.div>

                <div className="grid sm:grid-cols-2 gap-4 md:gap-6">
                  {project.galleryImageUrls.map((url, i) => (
                    <motion.button
                      type="button"
                      key={url}
                      onClick={() => setLightbox(i)}
                      {...reveal.props(i % 2)}
                      className="group block aspect-[4/3] bg-graphite overflow-hidden border border-accent/10 hover:border-accent/40 transition-colors duration-[500ms] cursor-zoom-in"
                    >
                      <motion.div {...reveal.imageSettle()} className="w-full h-full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`${project.title} — image ${i + 1}`}
                          loading="lazy"
                          className={project.category === "Publishing & Books" ? "w-full h-full object-contain p-4 group-hover:scale-[1.02] transition-transform duration-[500ms] motion-reduce:group-hover:scale-100" : "w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-[500ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:group-hover:scale-100"}
                        />
                      </motion.div>
                    </motion.button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ── More work ── */}
          {related.length > 0 && (
            <section className="py-26 md:py-42 px-6 border-t border-accent/10">
              <div className="max-w-5xl mx-auto">
                <motion.div
                  {...reveal.props()}
                  className="mb-10"
                >
                  <p className="text-xs tracking-[0.2em] uppercase text-accent mb-2 font-[family-name:var(--font-montserrat)]">More work</p>
                  <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">Other projects.</h2>
                </motion.div>

                <div className="grid md:grid-cols-3 gap-6">
                  {related.map((p, i) => (
                    <motion.a
                      key={p.id}
                      href={`/work/${p.slug || slugify(p.title)}`}
                      {...reveal.props(i)}
                      whileHover={reveal.cardHover()}
                      className="group aspect-[4/3] bg-graphite border border-accent/10 relative overflow-hidden hover:border-accent/40 transition-colors duration-[500ms]"
                    >
                      <motion.div {...reveal.imageSettle()} className="absolute inset-0">
                        <ProjectMedia project={p} className={p.category === "Publishing & Books" ? "h-full w-full object-contain p-6 opacity-80 transition-transform duration-[500ms] group-hover:scale-[1.02] motion-reduce:group-hover:scale-100" : "h-full w-full object-cover opacity-60 transition-[transform,opacity] duration-[500ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] group-hover:opacity-80 motion-reduce:group-hover:scale-100"} />
                      </motion.div>
                      <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-6">
                        <p className="text-xs tracking-[0.2em] uppercase text-accent mb-1.5 font-[family-name:var(--font-montserrat)]">{p.category}</p>
                        <h3 className="font-[family-name:var(--font-playfair)] text-xl text-pearl leading-tight mb-1">{p.title}</h3>
                        {p.description && <p className="text-taupe text-sm leading-relaxed line-clamp-1">{p.description}</p>}
                      </div>
                    </motion.a>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ── CTA ── */}
          <section className="py-26 md:py-42 px-6 border-t border-accent/10">
            <motion.div
              {...reveal.props()}
              className="max-w-2xl mx-auto text-center"
            >
              <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">Start a project</p>
              <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-10">
                Want results<br /><span className="text-accent italic">like this?</span>
              </h2>
              <a
                href="/contact"
                className="btn btn-primary"
              >
                Let&apos;s talk
              </a>
            </motion.div>
          </section>

          {/* ── Lightbox ── */}
          <AnimatePresence>
            {lightbox !== null && project.galleryImageUrls && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={() => setLightbox(null)}
                className="fixed inset-0 z-50 bg-navy/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-10"
              >
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  aria-label="Close"
                  className="absolute top-5 right-6 text-pearl/70 hover:text-accent text-4xl leading-none transition-colors"
                >
                  ×
                </button>

                {project.galleryImageUrls.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const n = project.galleryImageUrls!.length;
                      setLightbox((v) => (v === null ? v : (v - 1 + n) % n));
                    }}
                    aria-label="Previous image"
                    className="absolute left-3 sm:left-8 text-pearl/70 hover:text-accent text-5xl leading-none px-2 transition-colors"
                  >
                    ‹
                  </button>
                )}

                <motion.img
                  key={lightbox}
                  src={project.galleryImageUrls[lightbox]}
                  alt={`${project.title} — image ${lightbox + 1}`}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  onClick={(e) => e.stopPropagation()}
                  className="max-w-full max-h-[85vh] object-contain border border-accent/20"
                />

                {project.galleryImageUrls.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const n = project.galleryImageUrls!.length;
                      setLightbox((v) => (v === null ? v : (v + 1) % n));
                    }}
                    aria-label="Next image"
                    className="absolute right-3 sm:right-8 text-pearl/70 hover:text-accent text-5xl leading-none px-2 transition-colors"
                  >
                    ›
                  </button>
                )}

                <span className="absolute bottom-5 left-1/2 -translate-x-1/2 text-taupe text-xs tracking-widest font-[family-name:var(--font-montserrat)]">
                  {lightbox + 1} / {project.galleryImageUrls.length}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      <SiteFooter />
    </main>
  );
}
