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

// Some stored 3D descriptions follow one template. Present the same
// supported facts in plainer words at render time, records untouched.
function displayDescription(project: Project) {
  const text = cleanCopy(project.description);
  if (/created by Millennia Works with a looping portfolio cut/i.test(text)) {
    const subject = cleanCopy(project.title).replace(/\s*3D.*$/i, "").trim();
    return `${subject} shown in a short looping 3D film, built so the product reads clearly at a glance on a product page, launch post or feed.`;
  }
  return text;
}

function storyParagraphs(project: Project) {
  const text = displayDescription(project);
  if (!text) return [];
  const sentences = text.match(/[^.!?]+[.!?]+["']?|\S[^.!?]*$/g) || [text];
  const paragraphs: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) {
    paragraphs.push(sentences.slice(i, i + 2).join(" ").trim());
  }
  return paragraphs.filter(Boolean);
}

// Deliverables are read from words already present in the stored title
// and description, so nothing is claimed that the record does not support.
const DELIVERABLE_SIGNALS: Array<[RegExp, string]> = [
  [/cover/i, "Cover design"],
  [/spine/i, "Spine design"],
  [/back cover/i, "Back cover"],
  [/interior/i, "Interior design"],
  [/format/i, "Interior formatting"],
  [/proofread/i, "Proofreading"],
  [/edit/i, "Editing"],
  [/beta read/i, "Beta reading"],
  [/illustrat/i, "Illustration"],
  [/workbook|journal/i, "Workbook design"],
  [/kdp|amazon/i, "Amazon KDP files"],
  [/ingramspark/i, "IngramSpark files"],
  [/print.ready|print ready/i, "Print ready files"],
  [/ebook|epub/i, "Ebook files"],
  [/3d|animation|motion/i, "3D animation"],
  [/product film|film/i, "Product film"],
  [/lighting/i, "Studio lighting"],
  [/material/i, "Material detail"],
  [/loop/i, "Looping cut"],
  [/brand|identity|logo/i, "Brand design"],
  [/web|site|app/i, "Web design"],
  [/social|feed/i, "Social ready assets"],
  [/launch/i, "Launch assets"],
  [/screenplay|script/i, "Script formatting"],
];

function deliverables(project: Project) {
  const haystack = `${project.title} ${project.description} ${project.category}`;
  const found: string[] = [];
  for (const [pattern, label] of DELIVERABLE_SIGNALS) {
    if (pattern.test(haystack) && !found.includes(label)) found.push(label);
  }
  return found.slice(0, 8);
}

function needLine(project: Project) {
  if (isConcept(project))
    return "A clear sample of range, created by Millennia Works. Concept work, not client work.";
  if (project.category === "Publishing & Books")
    return "A book that looks credible to readers and ready for shelves and online stores.";
  if (project.category === "3D & Motion")
    return "A product story that reads clearly on a product page, launch post or feed.";
  if (project.category === "AI Content & Media")
    return "A strong first frame that earns attention in a busy feed.";
  return "Creative work that helps the right buyer understand the offer fast.";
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

          {/* ── Editorial case story ── */}
          <section className="px-6 py-16 md:py-24">
            <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-12 lg:gap-16">
              {/* Wide readable story column */}
              <motion.div {...reveal.onMount(3)} className="lg:col-span-8">
                <p className="mb-6 text-xs uppercase tracking-[0.2em] text-accent font-[family-name:var(--font-montserrat)]">
                  {isConcept(project) ? "About this concept" : "About the project"}
                </p>
                <p className="mb-10 border-l-2 border-accent/60 pl-6 font-[family-name:var(--font-playfair)] text-2xl italic leading-snug text-pearl md:text-[28px]">
                  {needLine(project)}
                </p>
                {(() => {
                  const paragraphs = storyParagraphs(project);
                  const gallery = project.galleryImageUrls || [];
                  const leadImage = gallery[0];
                  const splitAt = Math.max(1, Math.ceil(paragraphs.length / 2));
                  const first = paragraphs.slice(0, splitAt);
                  const rest = paragraphs.slice(splitAt);
                  return (
                    <>
                      <div className="space-y-6">
                        {first.map((paragraph, i) => (
                          <p key={i} className="max-w-[68ch] text-[17px] leading-[1.8] text-champagne md:text-[19px]">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                      {leadImage && (
                        <button
                          type="button"
                          onClick={() => setLightbox(0)}
                          className="group mt-12 block w-full cursor-zoom-in overflow-hidden border border-accent/15 bg-graphite"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={leadImage}
                            alt={`${cleanCopy(project.title)}, project image`}
                            loading="lazy"
                            className={
                              project.category === "Publishing & Books"
                                ? "max-h-[640px] w-full object-contain p-6 transition-transform duration-[500ms] group-hover:scale-[1.01] motion-reduce:group-hover:scale-100"
                                : "aspect-[16/10] w-full object-cover transition-transform duration-[500ms] group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
                            }
                          />
                        </button>
                      )}
                      {rest.length > 0 && (
                        <div className="mt-12 space-y-6">
                          {rest.map((paragraph, i) => (
                            <p key={i} className="max-w-[68ch] text-[17px] leading-[1.8] text-champagne md:text-[19px]">
                              {paragraph}
                            </p>
                          ))}
                        </div>
                      )}
                    </>
                  );
                })()}
                {(project.projectUrl || project.youtubeUrl) && (
                  <div className="mt-12 flex flex-wrap gap-4">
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

              {/* Quiet meta and deliverables sidebar */}
              <motion.aside
                {...reveal.onMount(4)}
                className="space-y-10 border-t border-accent/10 pt-10 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0"
              >
                <div className="space-y-6">
                  {project.client && !isConcept(project) && (
                    <div>
                      <p className="mb-2 text-[10px] uppercase tracking-widest text-taupe font-[family-name:var(--font-montserrat)]">Client</p>
                      <p className="text-sm text-pearl">{cleanCopy(project.client)}</p>
                    </div>
                  )}
                  {project.year && (
                    <div>
                      <p className="mb-2 text-[10px] uppercase tracking-widest text-taupe font-[family-name:var(--font-montserrat)]">Year</p>
                      <p className="text-sm text-pearl">{project.year}</p>
                    </div>
                  )}
                  <div>
                    <p className="mb-2 text-[10px] uppercase tracking-widest text-taupe font-[family-name:var(--font-montserrat)]">Discipline</p>
                    <p className="text-sm text-pearl">
                      {cleanCopy(project.category)}
                      {isConcept(project) ? " · Concept sample" : ""}
                    </p>
                  </div>
                </div>
                {deliverables(project).length > 0 && (
                  <div>
                    <p className="mb-4 text-[10px] uppercase tracking-widest text-taupe font-[family-name:var(--font-montserrat)]">
                      What was made
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {deliverables(project).map((item) => (
                        <li
                          key={item}
                          className="border border-accent/30 px-3 py-1.5 text-xs text-champagne font-[family-name:var(--font-montserrat)]"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="border border-accent/15 bg-graphite/30 p-6">
                  <p className="mb-3 font-[family-name:var(--font-playfair)] text-xl leading-snug text-pearl">
                    Planning something similar?
                  </p>
                  <p className="mb-5 text-sm leading-relaxed text-champagne/90">
                    Share a short brief and receive a clear scope, a plain price
                    and the next step.
                  </p>
                  <a href="/contact" className="text-xs uppercase tracking-widest text-accent underline underline-offset-4 font-[family-name:var(--font-montserrat)] hover:text-pearl">
                    Request a quote
                  </a>
                </div>
              </motion.aside>
            </div>
          </section>

          {/* ── Remaining gallery ── */}
          {project.galleryImageUrls && project.galleryImageUrls.length > 1 && (
            <section className="border-t border-accent/10 px-6 py-16 md:py-24">
              <div className="mx-auto max-w-6xl">
                <motion.div {...reveal.props()} className="mb-10">
                  <p className="mb-2 text-xs uppercase tracking-[0.2em] text-accent font-[family-name:var(--font-montserrat)]">Gallery</p>
                  <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">
                    A closer <span className="italic text-accent">look.</span>
                  </h2>
                </motion.div>
                <div className="grid gap-4 sm:grid-cols-2 md:gap-6">
                  {project.galleryImageUrls.slice(1).map((url, i) => (
                    <motion.button
                      type="button"
                      key={url}
                      onClick={() => setLightbox(i + 1)}
                      {...reveal.props(i % 2)}
                      className="group block aspect-[4/3] cursor-zoom-in overflow-hidden border border-accent/10 bg-graphite transition-colors duration-[500ms] hover:border-accent/40"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`${cleanCopy(project.title)}, image ${i + 2}`}
                        loading="lazy"
                        className={
                          project.category === "Publishing & Books"
                            ? "h-full w-full object-contain p-4 transition-transform duration-[500ms] group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
                            : "h-full w-full object-cover transition-transform duration-[500ms] group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                        }
                      />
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
                        <h3 className="font-[family-name:var(--font-playfair)] text-xl text-pearl leading-tight mb-1">{cleanCopy(p.title)}</h3>
                        {p.description && <p className="text-taupe text-sm leading-relaxed line-clamp-1">{displayDescription(p)}</p>}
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
                Want a project<br /><span className="text-accent italic">like this?</span>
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
