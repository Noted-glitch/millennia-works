"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { getServiceBySlug } from "@/lib/services";
import { getAllProjects } from "@/lib/portfolio";
import { slugify } from "@/lib/slug";
import { getAllTestimonials } from "@/lib/testimonials";
import { getPublishedPosts } from "@/lib/blog";
import { useReveal } from "@/lib/motion";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ProjectMedia } from "@/components/ProjectMedia";
import type { Service, Project, Testimonial, BlogPost } from "@/lib/types";

function formatDate(ms?: number) {
  if (!ms) return "";
  return new Date(ms).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}


// Quote routes preselect the discipline in the contact form, following
// the Publishing pattern. Values must match the contact form options.
const QUOTE_SERVICE_BY_SLUG: Record<string, string> = {
  "publishing-books": "Publishing and Books",
  "brand-creative": "Brand and Creative",
  "web-app-development": "Web and App Development",
  "ai-content-media": "AI Content and Media",
  "digital-marketing": "Digital Marketing",
  "apps-games": "Apps and Games",
  "3d-motion": "3D and Motion",
};

// Display copy on this page follows David writing rule. CMS titles and
// descriptions sometimes carry dashes, so clean them at render time while
// the stored records stay untouched.
function cleanCopy(value?: string) {
  if (!value) return "";
  return value
    .replace(/\s*[\u2014\u2013]\s*/g, ", ")
    .replace(/\s+-\s+/g, ", ")
    .replace(/Full-service/g, "Full service")
    .replace(/full-service/g, "full service")
    .replace(/,\s*,/g, ",")
    .trim();
}

function normaliseCategory(value?: string) {
  return (value || "").toLowerCase().replace(/&/g, "and").replace(/\s+/g, " ").trim();
}

function isConceptProject(project: Project) {
  const text = `${project.id} ${project.slug || ""} ${project.title} ${project.client || ""}`.toLowerCase();
  return text.includes("concept");
}

const PUBLISHING_PRIORITY = ["unshakable", "building from scratch", "gotcha good", "fortune", "letters to nobody", "got him saved", "return to genesis", "screenplay"];

function sortPublishingProjects(projects: Project[]) {
  return [...projects].sort((a, b) => {
    const conceptDelta = Number(isConceptProject(a)) - Number(isConceptProject(b));
    if (conceptDelta !== 0) return conceptDelta;
    const rank = (project: Project) => {
      const index = PUBLISHING_PRIORITY.findIndex((name) => project.title.toLowerCase().includes(name));
      return index === -1 ? PUBLISHING_PRIORITY.length : index;
    };
    return rank(a) - rank(b) || (a.order ?? 0) - (b.order ?? 0);
  });
}

const BOOK_SERVICES = [
  { title: "Beta reading", body: "A clear reader report on story, structure, pacing and the moments where attention drops.", path: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" },
  { title: "Proofreading", body: "A careful final pass for grammar, punctuation, consistency and the small errors readers notice.", path: "M5 12l4 4L19 6" },
  { title: "Editing", body: "Sentence level clarity and structure that protect your voice while the manuscript gets stronger.", path: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" },
  { title: "Cover design", body: "Genre clear covers built to read at thumbnail size and hold their own beside larger houses.", path: "M4 4h16v16H4zM4 15l5-5 4 4 3-3 4 4" },
  { title: "Interior formatting", body: "Clean chapter openers, steady rhythm and print ready pages for paperback and ebook.", path: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h4" },
  { title: "Workbook design", body: "Prompts with real room to write, checklists and weekly plans readers actually use.", path: "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3" },
  { title: "KDP and IngramSpark", body: "Publishing setup support, release files and calm guidance through upload and launch checks.", path: "M12 19V6M6 11l6-6 6 6M5 21h14" },
];

export function ServiceContent({ slug }: { slug: string }) {
  const [service, setService] = useState<Service | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const reveal = useReveal();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const svc = await getServiceBySlug(slug);
        if (cancelled) return;
        if (!svc) {
          setNotFound(true);
          setLoading(false);
          return;
        }
        setService(svc);
        const [allProjects, allTestimonials, allPosts] = await Promise.all([
          getAllProjects(),
          getAllTestimonials(),
          getPublishedPosts(),
        ]);
        if (cancelled) return;
        const category = normaliseCategory(svc.category);
        const matchingProjects = allProjects.filter((p) => normaliseCategory(p.category) === category);
        setProjects(slug === "publishing-books" ? sortPublishingProjects(matchingProjects) : matchingProjects);
        setTestimonials(allTestimonials.filter((t) => normaliseCategory(t.category) === category));
        setPosts(allPosts.filter((p) => normaliseCategory(p.category) === category));
      } catch (err) {
        console.error("Failed to load service page:", err);
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [slug]);

  const isPublishing = slug === "publishing-books";
  const quoteService = QUOTE_SERVICE_BY_SLUG[slug];
  const quoteHref = quoteService ? `/contact?service=${encodeURIComponent(quoteService)}` : "/contact";
  const heroCovers = projects.filter((project) => !isConceptProject(project) && project.imageUrl).slice(0, 3);

  return (
    <main className="min-h-screen bg-navy text-pearl">
      <SiteNav activeLink={isPublishing ? "publishing" : "services"} quoteHref={quoteHref} />

      {loading ? (
        <div className="pt-44 md:pt-64 pb-26 md:pb-42 px-6">
          <div className="max-w-4xl mx-auto text-center space-y-5">
            <div className="skeleton h-3 w-32 mx-auto rounded" />
            <div className="skeleton h-16 w-3/4 mx-auto rounded" />
            <div className="space-y-2 max-w-xl mx-auto">
              <div className="skeleton h-4 w-full rounded" />
              <div className="skeleton h-4 w-5/6 rounded" />
            </div>
          </div>
        </div>
      ) : notFound || !service ? (
        <section className="min-h-screen flex items-center justify-center px-6 pt-20">
          <div className="text-center max-w-md">
            <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">Not found</p>
            <h1 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-6">Service not found.</h1>
            <p className="text-champagne/90 mb-8">This service may have been moved or removed.</p>
            <a href="/services" className="link-underline inline-block text-accent text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] hover:text-pearl transition-colors">← All services</a>
          </div>
        </section>
      ) : (
        <>
          {isPublishing ? (
            <section className="px-6 pb-16 pt-36 md:pb-24 md:pt-44 border-b border-accent/10">
              <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
                <motion.div {...reveal.onMount()}>
                  <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">{service.tag} · Publishing and Books</p>
                  <h1 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-8">Publishing <span className="text-accent italic">and Books</span></h1>
                  <p className="text-champagne/90 text-[17px] md:text-[19px] max-w-[62ch] leading-[1.7]">
                    From manuscript to shelf ready files, one studio handles the full journey. Beta reading, proofreading, editing, cover design, interior formatting, workbook design and publishing support for indie authors, small publishers, coaches and consultants.
                  </p>
                  <div className="mt-10 flex flex-wrap items-center gap-5">
                    <a href={quoteHref} className="btn btn-primary">Request a quote</a>
                    <a href="#publishing-work" className="link-underline text-accent text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] hover:text-pearl transition-colors">See client books</a>
                  </div>
                  <p className="mt-8 text-sm leading-relaxed text-champagne/80">Fuller book packages start at $450. Single services are quoted by scope, word count and timeline.</p>
                </motion.div>
                {heroCovers.length > 0 && (
                  <motion.div {...reveal.mountImage()} className="grid grid-cols-3 items-end gap-4 md:gap-6" aria-label="Recent client book covers">
                    {heroCovers.map((project, index) => (
                      <a key={project.id} href={`/work/${project.slug || slugify(project.title)}`} className={`group block border border-accent/20 bg-graphite p-2 transition duration-500 hover:-translate-y-2 hover:border-accent/60 ${index === 1 ? "mb-8" : ""}`}>
                        <span className="block aspect-[2/3] overflow-hidden bg-navy">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={project.imageUrl} alt={`${cleanCopy(project.title)} cover`} className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.02]" />
                        </span>
                      </a>
                    ))}
                  </motion.div>
                )}
              </div>
            </section>
          ) : (
            <section className="pt-44 pb-26 md:pt-64 md:pb-42 px-6 border-b border-accent/10">
            <motion.div
              {...reveal.onMount()}
              className="max-w-4xl mx-auto text-center"
            >
              <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">{service.tag} · {service.category}</p>
              <h1 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-10">{cleanCopy(service.title)}</h1>
              <p className="text-champagne/80 text-[17px] md:text-[19px] max-w-[65ch] mx-auto leading-[1.7]">{cleanCopy(service.longDescription)}</p>
            </motion.div>
            </section>

          )}

          {isPublishing && (
            <section className="border-t border-accent/10 px-6 py-16 md:py-24">
              <div className="mx-auto max-w-7xl">
                <motion.div {...reveal.props()} className="mb-12 max-w-3xl">
                  <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">Every book service</p>
                  <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">Expert at practically <span className="text-accent italic">everything book related.</span></h2>
                  <p className="mt-7 text-lg leading-relaxed text-champagne/90">Buy one stage on its own, or hand over the whole manuscript and receive organised release files ready for readers.</p>
                </motion.div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {BOOK_SERVICES.map((item, index) => (
                    <motion.article key={item.title} {...reveal.props(index)} className="group border border-accent/15 bg-graphite/30 p-7 transition duration-500 hover:-translate-y-1.5 hover:border-accent/60">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-6 h-10 w-10 text-gold transition-transform duration-300 group-hover:-translate-y-1"><path d={item.path} /></svg>
                      <h3 className="font-[family-name:var(--font-playfair)] text-2xl text-pearl">{item.title}</h3>
                      <p className="mt-3 leading-relaxed text-champagne/90">{item.body}</p>
                    </motion.article>
                  ))}
                  <motion.article {...reveal.props(BOOK_SERVICES.length)} className="border border-gold/50 bg-gold/10 p-7 transition duration-500 hover:-translate-y-1.5">
                    <p className="text-xs tracking-[0.2em] uppercase text-accent font-[family-name:var(--font-montserrat)]">Packages from $450</p>
                    <h3 className="mt-4 font-[family-name:var(--font-playfair)] text-2xl text-pearl">The fuller package</h3>
                    <p className="mt-3 leading-relaxed text-champagne/90">The $450 website anchor covers a fuller package scope, with cover, interior and production files agreed in the brief. Narrower entry work is quoted plainly by scope.</p>
                    <a href={quoteHref} className="mt-6 inline-block text-accent text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] underline underline-offset-4 hover:text-pearl">Request a quote</a>
                  </motion.article>
                </div>
              </div>
            </section>
          )}

          {!isPublishing && service.coverImageUrl && (
            <section className="px-6 py-16 md:py-26">
              <div className="max-w-5xl mx-auto">
                <motion.div {...reveal.mountImage()} className="aspect-[16/9] bg-graphite overflow-hidden border border-accent/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={service.coverImageUrl} alt={cleanCopy(service.title)} className="w-full h-full object-cover" />
                </motion.div>
              </div>
            </section>
          )}

          {service.bullets.length > 0 && (
            <section className="py-26 md:py-42 px-6 border-t border-accent/10">
              <div className="max-w-4xl mx-auto">
                <motion.div
                  {...reveal.props()}
                  className="text-center mb-16"
                >
                  <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">What&apos;s included</p>
                  <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">Inside this <span className="text-accent italic">engagement.</span></h2>
                </motion.div>
                <ul className="grid md:grid-cols-2 gap-x-8 gap-y-4 max-w-3xl mx-auto">
                  {service.bullets.map((b, i) => (
                    <motion.li
                      key={i}
                      {...reveal.props(i)}
                      className="flex items-start gap-3 text-champagne text-base leading-relaxed"
                    >
                      <span aria-hidden="true" className="w-4 h-px bg-accent/60 mt-3 shrink-0" />
                      <span>{cleanCopy(b)}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {(slug === "publishing-books" || slug === "3d-motion") && (
            <section className={`${isPublishing ? "py-16 md:py-24" : "py-26 md:py-36"} px-6 border-t border-accent/10 bg-graphite/30`}>
              <div className="max-w-6xl mx-auto">
                <div className="text-center mb-14">
                  <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">Process and pricing</p>
                  <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">
                    {slug === "publishing-books" ? <>From manuscript to <span className="text-accent italic">shelf ready files.</span></> : <>From product file to <span className="text-accent italic">scroll stopping film.</span></>}
                  </h2>
                  <p className="text-champagne/90 text-lg mt-8">
                    {isPublishing ? "Fuller book packages start at $450, covering the agreed cover, interior and production scope in your brief. Single stages such as proofreading, editing or formatting are quoted by word count, page count and timeline." : "3D product animation starts at $695. Final quote follows a short brief, with scope and delivery date agreed before work begins."}
                  </p>
                </div>
                <ol className="grid md:grid-cols-4 gap-6">
                  {(slug === "publishing-books"
                    ? ["Share your manuscript, audience, trim size and launch goal.", "We confirm the right stages, from beta reading and editing to cover and interior design.", "Review sample pages and cover directions, then refine the chosen route together.", "Receive organised print and digital release files, with publishing setup support where agreed."]
                    : ["Share product files, references and where the film will run.", "Review early frames for angle, light and movement.", "Refine materials, pacing and final product details.", "Receive release files sized for social, ads and launch pages."]
                  ).map((step, i) => (
                    <li key={step} className="border border-accent/20 p-7 bg-navy/60">
                      <p className="text-accent text-xs tracking-widest uppercase mb-5 font-[family-name:var(--font-montserrat)]">Step {i + 1}</p>
                      <p className="text-champagne/90 leading-relaxed">{step}</p>
                    </li>
                  ))}
                </ol>
                <div className="text-center mt-12">
                  <a href={quoteHref} className="btn btn-primary">Request a quote</a>
                </div>
              </div>
            </section>
          )}

          {projects.length > 0 && (
            <section id={isPublishing ? "publishing-work" : undefined} className={`${isPublishing ? "py-16 md:py-24" : "py-26 md:py-42"} px-6 border-t border-accent/10`}>
              <div className="max-w-7xl mx-auto">
                <motion.div
                  {...reveal.props()}
                  className="text-center mb-16"
                >
                  <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">{isPublishing ? "Client books first" : "All work"}</p>
                  <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">{isPublishing ? <>Books we have <span className="text-accent italic">helped launch.</span></> : <>In this <span className="text-accent italic">discipline.</span></>}</h2>
                </motion.div>
                <div className="grid md:grid-cols-3 gap-6">
                  {projects.map((p, i) => {
                    const concept = isConceptProject(p);
                    const card = isPublishing ? (
                      <div className="santom-card flex h-full flex-col bg-graphite border border-accent/10 overflow-hidden hover:border-accent/60 transition-colors duration-[500ms] cursor-pointer group">
                        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-navy p-5">
                          {(p.videoUrl || p.imageUrl) && (
                            <ProjectMedia project={p} className="max-h-full w-auto max-w-full object-contain transition-transform duration-[500ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02] motion-reduce:group-hover:scale-100" />
                          )}
                          {concept && <span className="absolute left-4 top-4 border border-gold/60 bg-navy/90 px-3 py-1 text-[10px] tracking-[0.18em] uppercase text-gold font-[family-name:var(--font-montserrat)]">Concept work</span>}
                        </div>
                        <div className="flex flex-1 flex-col p-6 md:p-7">
                          <p className="text-xs tracking-[0.2em] uppercase text-accent mb-2 font-[family-name:var(--font-montserrat)]">{concept ? "Original concept samples" : "Publishing and Books"}</p>
                          <h3 className="font-[family-name:var(--font-playfair)] text-2xl text-pearl mb-2 leading-tight">{cleanCopy(p.title)}</h3>
                          {p.description && <p className="text-taupe text-sm leading-relaxed line-clamp-2">{cleanCopy(p.description)}</p>}
                        </div>
                      </div>
                    ) : (
                      <div className="santom-card aspect-[4/3] bg-graphite border border-accent/10 relative overflow-hidden hover:border-accent/60 transition-colors duration-[500ms] cursor-pointer group">
                        {(p.videoUrl || p.imageUrl) && (
                          <motion.div {...reveal.imageSettle()} className="absolute inset-0">
                            <ProjectMedia project={p} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-[1.03] transition-[transform,opacity] duration-[500ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:group-hover:scale-100" />
                          </motion.div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/50 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                          <p className="text-xs tracking-[0.2em] uppercase text-accent mb-2 font-[family-name:var(--font-montserrat)]">{cleanCopy(p.category)}</p>
                          <h3 className="font-[family-name:var(--font-playfair)] text-2xl text-pearl mb-1.5 leading-tight">{cleanCopy(p.title)}</h3>
                          {p.description && <p className="text-taupe text-sm leading-relaxed line-clamp-1">{cleanCopy(p.description)}</p>}
                        </div>
                      </div>
                    );
                    return (
                      <motion.a
                        key={p.id}
                        href={`/work/${p.slug || slugify(p.title)}`}
                        {...reveal.props(i)}
                        whileHover={reveal.cardHover()}
                        className="block h-full"
                      >
                        {card}
                      </motion.a>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {testimonials.length > 0 && (
            <section className={`${isPublishing ? "py-16 md:py-24" : "py-26 md:py-42"} px-6 border-t border-accent/10 bg-graphite/30`}>
              <div className={`${isPublishing ? "max-w-7xl" : "max-w-5xl"} mx-auto`}>
                <motion.div
                  {...reveal.props()}
                  className="text-center mb-12"
                >
                  <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">In their words</p>
                  <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">{isPublishing ? <>Trusted by <span className="text-accent italic">authors and publishers.</span></> : <>Trusted by <span className="text-accent italic">founders.</span></>}</h2>
                </motion.div>
                <div className={`grid gap-6 ${isPublishing ? "md:grid-cols-3" : "md:grid-cols-2 gap-10"}`}>
                  {testimonials.map((t, i) => (
                    <motion.div
                      key={t.id}
                      {...reveal.props(i)}
                      className="relative bg-graphite/20 border border-accent/20 p-8 md:p-10 overflow-hidden"
                    >
                      <span className="absolute top-4 right-6 text-accent/10 font-[family-name:var(--font-playfair)] leading-none select-none pointer-events-none" style={{ fontSize: "8rem" }}>&ldquo;</span>
                      <div className="relative">
                        <p className="text-accent text-[10px] tracking-[0.2em] uppercase font-[family-name:var(--font-montserrat)] mb-5">{cleanCopy(t.category)}</p>
                        <p className="text-champagne text-base md:text-lg leading-relaxed italic font-[family-name:var(--font-playfair)] mb-8">{t.quote}</p>
                        <div className="border-t border-accent/20 pt-5">
                          <p className="text-pearl text-sm font-medium">{t.clientName}</p>
                          <p className="text-taupe text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] mt-1">{t.role}{t.role && t.company && " · "}{t.company}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {posts.length > 0 && (
            <section className={`${isPublishing ? "py-16 md:py-24" : "py-26 md:py-42"} px-6 border-t border-accent/10`}>
              <div className={`${isPublishing && posts.length === 1 ? "max-w-5xl" : "max-w-7xl"} mx-auto`}>
                <motion.div
                  {...reveal.props()}
                  className="text-center mb-16"
                >
                  <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">Field notes</p>
                  <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">Further <span className="text-accent italic">reading.</span></h2>
                </motion.div>
                <div className={`grid gap-6 ${isPublishing && posts.length === 1 ? "md:grid-cols-2" : "md:grid-cols-3 gap-10"}`}>
                  {posts.map((p, i) => (
                    <motion.a
                      key={p.id}
                      href={`/blog/${p.slug}`}
                      {...reveal.props(i)}
                      whileHover={reveal.cardHover()}
                      className="group flex flex-col border border-accent/10 hover:border-accent/40 transition-colors duration-[500ms]"
                    >
                      {p.coverImageUrl ? (
                        <div className="aspect-[16/10] bg-graphite overflow-hidden">
                          <motion.div {...reveal.imageSettle()} className="w-full h-full">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={p.coverImageUrl} alt={cleanCopy(p.title)} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-[1.03] transition-[transform,opacity] duration-[500ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:group-hover:scale-100" />
                          </motion.div>
                        </div>
                      ) : (
                        <div className="aspect-[16/10] bg-graphite" />
                      )}
                      <div className="p-6 flex-1 flex flex-col">
                        <h3 className="font-[family-name:var(--font-playfair)] text-xl mb-3 group-hover:text-accent transition-colors leading-tight">{cleanCopy(p.title)}</h3>
                        <p className="text-champagne/90 text-sm leading-relaxed mb-4 line-clamp-3">{cleanCopy(p.excerpt)}</p>
                        <p className="text-taupe text-[10px] tracking-widest uppercase font-[family-name:var(--font-montserrat)] mt-auto">{formatDate(p.publishedAt)}</p>
                      </div>
                    </motion.a>
                  ))}
                  {isPublishing && posts.length === 1 && (
                    <div className="flex flex-col justify-center border border-gold/30 bg-gold/5 p-8 md:p-10">
                      <p className="text-xs tracking-[0.2em] uppercase text-accent font-[family-name:var(--font-montserrat)]">More field notes</p>
                      <h3 className="mt-4 font-[family-name:var(--font-playfair)] text-3xl text-pearl">Read the thinking behind the work.</h3>
                      <p className="mt-4 leading-relaxed text-champagne/90">Cover strategy, author brand, product film and launch quality, written plainly for people building something worth remembering.</p>
                      <Link href="/blog" className="mt-7 inline-block text-accent text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] underline underline-offset-4 hover:text-pearl">View all articles</Link>
                    </div>
                  )}
                </div>
                {(!isPublishing || posts.length !== 1) && (
                  <div className="mt-12 text-center">
                    <Link href="/blog" className="link-underline text-accent text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] hover:text-pearl transition-colors">View all articles</Link>
                  </div>
                )}
              </div>
            </section>
          )}

          {!isPublishing && (
          <section className="py-26 md:py-42 px-6 border-t border-accent/10">
            <motion.div
              {...reveal.props()}
              className="max-w-3xl mx-auto text-center"
            >
              <p className="text-xs tracking-[0.2em] uppercase text-accent mb-6 font-[family-name:var(--font-montserrat)]">Let&apos;s build</p>
              <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-10">
                Ready for <span className="text-accent italic">{cleanCopy(service.title).replace(/\s*&\s*/g, " and ").toLowerCase()}?</span>
              </h2>
              <a href={quoteHref} className="btn btn-primary">Request a quote</a>
            </motion.div>
          </section>
          )}
        </>
      )}

      <SiteFooter quoteHref={quoteHref} compactCta={isPublishing} />
    </main>
  );
}
