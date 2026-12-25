"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { getAllProjects } from "@/lib/portfolio";
import { getAllTestimonials } from "@/lib/testimonials";
import { slugify } from "@/lib/slug";
import { useReveal } from "@/lib/motion";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ProjectMedia } from "@/components/ProjectMedia";
import type { Project, Testimonial } from "@/lib/types";

// Display copy follows David writing rule. CMS titles and descriptions
// sometimes carry dashes, so clean them at render time while the stored
// records stay untouched. Client testimonial words are shown as written.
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

function isYocan(project: Project) {
  return project.title.toLowerCase().includes("yocan");
}

// Some stored 3D descriptions follow one template. Present the same
// supported facts in plainer words at render time, records untouched.
function displayDescription(project: Project) {
  const text = cleanCopy(project.description);
  if (/created by Millennia Works with a looping portfolio cut/i.test(text)) {
    const subject = cleanCopy(project.title).replace(/\s*3D.*$/i, "").trim();
    return `${subject} shown in a short looping 3D film, built so the product reads clearly at a glance.`;
  }
  return text;
}

const CLIENT_PRIORITY = [
  "unshakable",
  "building from scratch",
  "gotcha good",
  "elani",
  "fortune",
  "letters to nobody",
  "got him saved",
  "return to genesis",
  "baisu",
  "bestial marmalade",
  "omgn",
  "itos",
  "rbf",
];

function sortProjects(projects: Project[]) {
  return [...projects].sort((a, b) => {
    const conceptDelta = Number(isConcept(a)) - Number(isConcept(b));
    if (conceptDelta !== 0) return conceptDelta;
    const rank = (project: Project) => {
      const index = CLIENT_PRIORITY.findIndex((name) =>
        project.title.toLowerCase().includes(name),
      );
      return index === -1 ? CLIENT_PRIORITY.length : index;
    };
    return rank(a) - rank(b) || (a.order ?? 0) - (b.order ?? 0);
  });
}

const FILTERS = [
  { key: "all", label: "All work" },
  { key: "Publishing & Books", label: "Publishing and Books" },
  { key: "3D & Motion", label: "3D and Motion" },
  { key: "AI Content & Media", label: "AI Content and Media" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

function useLine(project: Project) {
  if (isConcept(project)) return "Concept sample, created to show range. Not client work.";
  if (project.category === "Publishing & Books")
    return "Made for readers, shelves and online book stores.";
  if (project.category === "3D & Motion")
    return "Made for product pages, launches and social feeds.";
  if (project.category === "AI Content & Media")
    return "Made for feeds that need a strong first frame.";
  return "Made to help the right buyer understand the offer fast.";
}

function projectHref(project: Project) {
  return `/work/${project.slug || slugify(project.title)}`;
}

function CardMedia({ project, eager = false }: { project: Project; eager?: boolean }) {
  const isBook = project.category === "Publishing & Books";
  return (
    <div className="relative aspect-[4/3] overflow-hidden bg-graphite">
      <ProjectMedia
        project={project}
        eager={eager}
        className={
          isBook
            ? "h-full w-full object-contain p-6 transition-transform duration-[500ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
            : "h-full w-full object-cover transition-transform duration-[500ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        }
      />
      {isConcept(project) && (
        <span className="absolute left-4 top-4 border border-gold/50 bg-navy/90 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-gold font-[family-name:var(--font-montserrat)]">
          Concept sample
        </span>
      )}
    </div>
  );
}


function YocanRangeCard({ projects, lead }: { projects: Project[]; lead: Project }) {
  return (
    <article className="group border border-gold/10 bg-graphite/40 transition-colors duration-[500ms] hover:border-gold/40">
      <a href={projectHref(lead)} className="block">
        <CardMedia project={lead} />
      </a>
      <div className="p-6 md:p-7">
        <p className="mb-2 text-xs uppercase tracking-[0.2em] text-gold font-[family-name:var(--font-montserrat)]">
          3D and Motion · Product range
        </p>
        <h3 className="mb-2 font-[family-name:var(--font-playfair)] text-2xl leading-tight text-pearl">
          Yocan product film range
        </h3>
        <p className="text-sm leading-relaxed text-taupe">
          {projects.length} individual product films gathered in one place, so
          the range reads as one body of work. Each film keeps its own project
          page below.
        </p>
        <ul className="mt-5 space-y-2">
          {projects.map((project) => (
            <li key={project.id || project.slug}>
              <a
                href={projectHref(project)}
                className="text-sm text-champagne underline decoration-gold/40 underline-offset-4 transition-colors hover:text-gold"
              >
                {cleanCopy(project.title)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export default function WorkIndex() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKey>("all");
  const reveal = useReveal();

  useEffect(() => {
    async function load() {
      try {
        const [data, voices] = await Promise.all([
          getAllProjects(),
          getAllTestimonials().catch(() => [] as Testimonial[]),
        ]);
        setProjects(sortProjects(data));
        setTestimonials(voices.slice(0, 3));
      } catch (err) {
        console.error("Failed to load projects:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    map.set("all", projects.length);
    for (const project of projects) {
      map.set(project.category, (map.get(project.category) || 0) + 1);
    }
    return map;
  }, [projects]);

  const featured = useMemo(
    () => projects.find((project) => !isConcept(project)) || projects[0],
    [projects],
  );

  const visible = useMemo(() => {
    const filtered =
      filter === "all"
        ? projects
        : projects.filter((project) => project.category === filter);
    // The featured client piece already leads the page, so keep it out of
    // the grid only on the unfiltered view where it would repeat at once.
    return filter === "all" && featured
      ? filtered.filter((project) => project.id !== featured.id)
      : filtered;
  }, [projects, filter, featured]);

  const yocanProjects = useMemo(
    () => visible.filter((project) => isYocan(project) && !isConcept(project)),
    [visible],
  );
  const gridProjects = useMemo(
    () =>
      yocanProjects.length > 1
        ? visible.filter((project) => !isYocan(project))
        : visible,
    [visible, yocanProjects],
  );
  const showYocanRange = yocanProjects.length > 1;
  const yocanLead = yocanProjects[0];

  function chooseFilter(key: FilterKey) {
    setFilter(key);
    document
      .getElementById("work-grid")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main className="min-h-screen bg-navy text-pearl">
      <SiteNav activeLink="work" />

      {/* Hero with a clear promise, proof cues and a next step */}
      <section className="border-b border-gold/10 px-6 pb-20 pt-40 md:pb-28 md:pt-56">
        <motion.div {...reveal.onMount()} className="mx-auto max-w-5xl text-center">
          <p className="mb-6 text-xs uppercase tracking-[0.2em] text-gold font-[family-name:var(--font-montserrat)]">
            Selected work
          </p>
          <h1 className="mb-8 font-[family-name:var(--font-playfair)] text-display font-normal">
            Proof for authors, coaches,
            <br />
            publishers and <span className="italic text-gold">product brands.</span>
          </h1>
          <p className="mx-auto max-w-[68ch] text-[17px] leading-[1.7] text-champagne/90 md:text-[19px]">
            Books that look ready for readers. Product films that make the offer
            clear in seconds. Brand, web, AI media and 3D from one studio, so
            your launch feels joined up from first glance to final file.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
            <a href="/contact" className="btn btn-primary">
              Request a quote
            </a>
            <a
              href="#work-grid"
              className="link-underline text-xs uppercase tracking-widest text-gold font-[family-name:var(--font-montserrat)] transition-colors hover:text-pearl"
            >
              Browse the work
            </a>
          </div>
          <p className="mt-10 text-sm leading-relaxed text-champagne/80">
            Based in Lagos. Working with clients in the United States, the
            United Kingdom, Canada and Australia.
          </p>
          {!loading && projects.length > 0 && (
            <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 sm:grid-cols-4 divide-x divide-gold/15 border-y border-gold/15 py-6">
              <div className="px-3">
                <p className="font-[family-name:var(--font-playfair)] text-3xl text-pearl md:text-4xl">
                  {projects.length}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-taupe font-[family-name:var(--font-montserrat)]">
                  Projects shown
                </p>
              </div>
              <div className="px-3">
                <p className="font-[family-name:var(--font-playfair)] text-3xl text-pearl md:text-4xl">
                  {counts.get("Publishing & Books") || 0}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-taupe font-[family-name:var(--font-montserrat)]">
                  Book projects
                </p>
              </div>
              <div className="px-3">
                <p className="font-[family-name:var(--font-playfair)] text-3xl text-pearl md:text-4xl">
                  {counts.get("3D & Motion") || 0}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-taupe font-[family-name:var(--font-montserrat)]">
                  3D and motion
                </p>
              </div>
              <div className="px-3">
                <p className="font-[family-name:var(--font-playfair)] text-3xl text-pearl md:text-4xl">
                  {counts.get("AI Content & Media") || 0}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-taupe font-[family-name:var(--font-montserrat)]">
                  AI content
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </section>

      {/* Featured client proof, contained and readable */}
      {!loading && featured && (
        <section className="border-b border-gold/10 px-6 py-16 md:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
            <motion.a
              href={projectHref(featured)}
              {...reveal.onMount()}
              className="group block border border-gold/20 bg-graphite p-4 transition-colors duration-500 hover:border-gold/50"
            >
              <span className="block aspect-[4/3] overflow-hidden bg-navy">
                <ProjectMedia
                  project={featured}
                  eager
                  className={
                    featured.category === "Publishing & Books"
                      ? "h-full w-full object-contain p-6"
                      : "h-full w-full object-cover"
                  }
                />
              </span>
            </motion.a>
            <motion.div {...reveal.onMount(2)}>
              <p className="mb-4 text-xs uppercase tracking-[0.2em] text-gold font-[family-name:var(--font-montserrat)]">
                Featured client work · {cleanCopy(featured.category)}
              </p>
              <h2 className="mb-5 font-[family-name:var(--font-playfair)] text-4xl leading-[1.05] text-pearl md:text-6xl">
                {cleanCopy(featured.title)}
              </h2>
              {featured.description && (
                <p className="max-w-[60ch] text-[17px] leading-[1.7] text-champagne/90">
                  {displayDescription(featured)}
                </p>
              )}
              <p className="mt-5 text-sm text-taupe">{useLine(featured)}</p>
              <div className="mt-8 flex flex-wrap gap-5">
                <a href={projectHref(featured)} className="btn btn-primary">
                  View this project
                </a>
                <a
                  href="/contact"
                  className="link-underline self-center text-xs uppercase tracking-widest text-gold font-[family-name:var(--font-montserrat)] transition-colors hover:text-pearl"
                >
                  Start yours
                </a>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Filters and grid */}
      <section id="work-grid" className="scroll-mt-28 px-6 py-16 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-gold font-[family-name:var(--font-montserrat)]">
                Find your kind of project
              </p>
              <h2 className="font-[family-name:var(--font-playfair)] text-4xl font-normal md:text-5xl">
                Start with the work <span className="italic text-gold">closest to yours.</span>
              </h2>
            </div>
            <p className="max-w-[42ch] text-sm leading-relaxed text-champagne/80">
              Client work comes first. Concept samples sit later in the grid and
              are labelled plainly, so you always know what you are looking at.
            </p>
          </div>

          <div className="mb-10 flex flex-wrap gap-3" role="group" aria-label="Filter projects">
            {FILTERS.map((item) => {
              const active = filter === item.key;
              const count = counts.get(item.key) || 0;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFilter(item.key)}
                  aria-pressed={active}
                  className={`border px-5 py-3 text-xs uppercase tracking-widest transition-colors duration-300 font-[family-name:var(--font-montserrat)] ${
                    active
                      ? "border-gold bg-gold text-navy"
                      : "border-gold/30 text-champagne hover:border-gold hover:text-pearl"
                  }`}
                >
                  {item.label}
                  {!loading && <span className="ml-2 opacity-70">{count}</span>}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton aspect-[4/3]" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="mx-auto max-w-2xl border border-gold/20 p-12 text-center">
              <p className="mb-2 text-champagne/80">No projects in this view yet.</p>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="text-xs uppercase tracking-widest text-gold underline underline-offset-4 font-[family-name:var(--font-montserrat)]"
              >
                View all work
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...gridProjects.filter((project) => !isConcept(project)), ...gridProjects.filter((project) => isConcept(project))].map((project, index) => (
                <Fragment key={project.id || project.slug}>
                  {showYocanRange && yocanLead && isConcept(project) &&
                    index === gridProjects.filter((item) => !isConcept(item)).length && (
                      <YocanRangeCard projects={yocanProjects} lead={yocanLead} />
                    )}
                  <motion.a
                    href={projectHref(project)}
                    {...reveal.props(index % 6)}
                    whileHover={reveal.cardHover()}
                    className="group block border border-gold/10 bg-graphite/40 transition-colors duration-[500ms] hover:border-gold/40"
                  >
                    <CardMedia project={project} />
                    <div className="p-6 md:p-7">
                      <p className="mb-2 text-xs uppercase tracking-[0.2em] text-gold font-[family-name:var(--font-montserrat)]">
                        {cleanCopy(project.category)}
                      </p>
                      <h3 className="mb-2 font-[family-name:var(--font-playfair)] text-2xl leading-tight text-pearl">
                        {cleanCopy(project.title)}
                      </h3>
                      {project.client && !isConcept(project) && (
                        <p className="mb-2 text-sm text-champagne/80">
                          For {cleanCopy(project.client)}
                          {project.year ? ` · ${project.year}` : ""}
                        </p>
                      )}
                      {project.description && (
                        <p className="line-clamp-2 text-sm leading-relaxed text-taupe">
                          {displayDescription(project)}
                        </p>
                      )}
                      <p className="mt-4 text-sm text-champagne/90">{useLine(project)}</p>
                      <p className="mt-5 text-xs uppercase tracking-widest text-gold font-[family-name:var(--font-montserrat)]">
                        View project
                      </p>
                    </div>
                  </motion.a>

                  {index === 5 && (
                    <div
                      key="mid-cta"
                      className="flex flex-col justify-center border border-gold/40 bg-gold/10 p-8 md:p-10"
                    >
                      <p className="mb-3 text-xs uppercase tracking-[0.2em] text-gold font-[family-name:var(--font-montserrat)]">
                        Seeing your project here
                      </p>
                      <h3 className="mb-4 font-[family-name:var(--font-playfair)] text-3xl leading-tight text-pearl">
                        Tell us what you are building.
                      </h3>
                      <p className="mb-7 leading-relaxed text-champagne/90">
                        A short brief is enough to start. You will get a clear
                        scope, a plain price and the next step.
                      </p>
                      <a href="/contact" className="btn btn-primary self-start">
                        Request a quote
                      </a>
                    </div>
                  )}
                </Fragment>
              ))}

              {showYocanRange && yocanLead &&
                !gridProjects.some((project) => isConcept(project)) && (
                  <YocanRangeCard projects={yocanProjects} lead={yocanLead} />
                )}
            </div>
          )}

          <div className="mt-12 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => chooseFilter("Publishing & Books")}
              className="border border-gold/30 px-5 py-3 text-xs uppercase tracking-widest text-champagne transition-colors hover:border-gold hover:text-pearl font-[family-name:var(--font-montserrat)]"
            >
              I am writing a book
            </button>
            <button
              type="button"
              onClick={() => chooseFilter("3D & Motion")}
              className="border border-gold/30 px-5 py-3 text-xs uppercase tracking-widest text-champagne transition-colors hover:border-gold hover:text-pearl font-[family-name:var(--font-montserrat)]"
            >
              I sell a product
            </button>
            <a
              href="/services"
              className="border border-gold/30 px-5 py-3 text-xs uppercase tracking-widest text-champagne transition-colors hover:border-gold hover:text-pearl font-[family-name:var(--font-montserrat)]"
            >
              See every service
            </a>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="border-t border-gold/10 px-6 py-16 md:py-24">
          <div className="mx-auto max-w-7xl">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-gold font-[family-name:var(--font-montserrat)]">
              Client voices
            </p>
            <h2 className="mb-12 font-[family-name:var(--font-playfair)] text-4xl font-normal md:text-5xl">
              Kind words, <span className="italic text-gold">kept on the shelf.</span>
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.map((testimonial) => (
                <figure
                  key={testimonial.id || testimonial.clientName}
                  className="border border-gold/15 bg-graphite/30 p-7"
                >
                  <p className="mb-5 text-[11px] uppercase tracking-[0.18em] text-gold font-[family-name:var(--font-montserrat)]">
                    {cleanCopy(testimonial.category)}
                  </p>
                  <blockquote className="leading-[1.7] text-champagne">
                    “{testimonial.quote}”
                  </blockquote>
                  <figcaption className="mt-6 text-sm text-pearl">
                    {testimonial.clientName}
                    {(testimonial.role || testimonial.company) && (
                      <span className="block text-taupe">
                        {[testimonial.role, testimonial.company]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pricing cues and process */}
      <section className="border-t border-gold/10 px-6 py-16 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-gold font-[family-name:var(--font-montserrat)]">
                Plain starting points
              </p>
              <h2 className="mb-6 font-[family-name:var(--font-playfair)] text-4xl font-normal md:text-5xl">
                Know the shape <span className="italic text-gold">before you ask.</span>
              </h2>
              <p className="max-w-[58ch] leading-[1.7] text-champagne/90">
                Fuller book packages start at $450, covering the agreed cover,
                interior and production scope in the brief. 3D product projects
                start at $695. Single services and narrower entry work are
                quoted plainly by scope, so the final price follows your brief,
                not a guess.
              </p>
              <a href="/contact" className="btn btn-primary mt-8 inline-block">
                Request a quote
              </a>
            </div>
            <ol className="grid gap-5 sm:grid-cols-2">
              {[
                ["Brief", "You share the book, product or launch goal. We agree scope, files and timeline in plain words."],
                ["Design", "You see the creative direction early, while changes are still easy and useful."],
                ["Production", "We build the cover, pages, film or site assets with care at every size."],
                ["Launch", "You receive organised final files and calm support through release."],
              ].map(([title, body], index) => (
                <li key={title} className="border border-gold/15 bg-graphite/30 p-7">
                  <p className="mb-4 text-xs uppercase tracking-[0.2em] text-gold font-[family-name:var(--font-montserrat)]">
                    Step {index + 1}
                  </p>
                  <h3 className="mb-3 font-[family-name:var(--font-playfair)] text-2xl text-pearl">
                    {title}
                  </h3>
                  <p className="leading-relaxed text-champagne/90">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
