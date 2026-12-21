"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { getAllProjects, getFeaturedProjects } from "@/lib/portfolio";
import { getAllTestimonials } from "@/lib/testimonials";
import { getFeaturedServices } from "@/lib/services";
import { submitInquiry } from "@/lib/inquiries";
import { useSettings } from "@/lib/settings-context";
import { PROJECT_CATEGORIES, type Project, type Testimonial, type Service } from "@/lib/types";
import { slugify } from "@/lib/slug";
import { useReveal } from "@/lib/motion";
import Select from "@/components/Select";
import { HeroMedia } from "@/components/HeroMedia";
import { GhostWord } from "@/components/GhostWord";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ProjectMedia } from "@/components/ProjectMedia";

const servicePlaceholders = [
  { tag: "01", title: "Brand & Creative", shortDescription: "Identity, design, and the visual language that makes a brand recognizable." },
  { tag: "02", title: "AI Content & Media", shortDescription: "AI-generated personas, imagery, and media, built for consistency and scale." },
  { tag: "03", title: "Publishing & Books", shortDescription: "Cover design, interior layout, and full production for print and digital." },
  { tag: "04", title: "Web & App Development", shortDescription: "Sites and applications built to perform and to last." },
  { tag: "05", title: "Digital Marketing", shortDescription: "Reaching the right audience and turning attention into growth." },
  { tag: "06", title: "Apps & Games", shortDescription: "Interactive products from concept to launch." },
];

// "The Studio" credibility strip — team depth first, single-contact simplicity last.
const HERO_OUTCOMES = [
  "publish with confidence.",
  "launch products people remember.",
  "build brands that sell.",
];

const STUDIO_STATS = [
  { figure: "8", label: "Specialists" },
  { figure: "7", label: "Core services" },
  { figure: "36", label: "Portfolio projects" },
  { figure: "1", label: "Point of contact" },
];


function ServiceIcon({ title }: { title: string }) {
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

const QUOTE_PATHS = [
  {
    id: "authors",
    title: "Authors and publishers",
    body: "Covers, interiors and workbooks that look ready for the shelf.",
    service: "Publishing and Books",
    starting: "Book cover and interior formatting packages start at $450.",
    projects: ["Cover and interior package", "Cover design only", "Interior formatting", "Editing and proofreading", "Full publishing support"],
  },
  {
    id: "founders",
    title: "Founders and brands",
    body: "Identity, websites and launch visuals with one point of contact.",
    service: "Brand and Creative",
    starting: "Final quote follows a short brief, with scope agreed before work begins.",
    projects: ["Brand identity", "Website design and build", "AI media and content", "Launch campaign visuals", "Something else"],
  },
  {
    id: "products",
    title: "Product brands",
    body: "3D animation and renders that make the product the hero.",
    service: "3D and Motion",
    starting: "3D product animation starts at $695.",
    projects: ["3D product animation", "3D renders", "Social and ad cuts", "Launch film", "Something else"],
  },
] as const;

const QUOTE_TIMELINES = ["As soon as possible", "Within one month", "One to three months", "Still planning"];
const PROOF_TICKER = ["Book cover design", "Interior formatting", "Editing and proofreading", "3D product animation", "Brand identity", "Websites", "AI media", "36 portfolio projects", "One point of contact", "From Idea To Empire"];
const JOURNEY = [
  { title: "Brief", body: "You share the goal, the audience and the deadline in plain words." },
  { title: "Design", body: "You review clear directions early, before detail locks in." },
  { title: "Production", body: "Specialists build the work together, with one point of contact." },
  { title: "Launch", body: "You receive organised files ready for shelf, site, social and ads." },
];

function ProofTicker() {
  const row = (hidden: boolean) => (
    <div aria-hidden={hidden || undefined} className="proof-ticker-row">
      {PROOF_TICKER.map((item) => (
        <span key={item} className="flex items-center gap-8 whitespace-nowrap">
          <span>{item}</span>
          <span aria-hidden="true" className="text-gold">◆</span>
        </span>
      ))}
    </div>
  );
  return (
    <section aria-label="Millennia Works proof points" className="proof-ticker border-y border-gold/15 py-5" tabIndex={0}>
      <div className="proof-ticker-track">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}

function QuotePathPicker() {
  const [step, setStep] = useState(0);
  const [pathId, setPathId] = useState<string>("");
  const [project, setProject] = useState("");
  const [timeline, setTimeline] = useState("");
  const path = QUOTE_PATHS.find((item) => item.id === pathId);
  const summary = path && project && timeline
    ? `I am in the ${path.title.toLowerCase()} group. I need ${project.toLowerCase()}. Timeline: ${timeline.toLowerCase()}. Please send a clear quote and next steps.`
    : "";
  const contactHref = path
    ? `/contact?service=${encodeURIComponent(path.service)}&summary=${encodeURIComponent(summary)}&targetDate=${encodeURIComponent(timeline)}`
    : "/contact";
  const optionClass = (selected: boolean) =>
    `min-h-14 w-full border p-5 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold ${selected ? "border-gold bg-gold text-navy" : "border-gold/25 bg-graphite/30 text-pearl hover:border-gold/70"}`;

  return (
    <section aria-label="Start your quote" className="border-t border-gold/10 px-6 py-20 md:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <p className="mb-5 text-xs tracking-[0.2em] uppercase text-gold font-[family-name:var(--font-montserrat)]">Start your quote</p>
          <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">Three choices. <span className="text-gold italic">One clear brief.</span></h2>
          <p className="mx-auto mt-7 max-w-[62ch] text-[17px] leading-[1.7] text-champagne">Pick your path, the project and the timeline. We carry your answers into the quote form, so you never start from a blank page.</p>
        </div>

        <div className="border border-gold/20 bg-[#111126] p-6 shadow-2xl shadow-black/30 md:p-10">
          <div className="mb-8 flex items-center justify-between gap-4">
            <p aria-live="polite" className="text-xs tracking-[0.2em] uppercase text-champagne font-[family-name:var(--font-montserrat)]">Step {Math.min(step + 1, 3)} of 3</p>
            <div aria-hidden="true" className="h-px flex-1 bg-gold/15"><div className="h-px bg-gold transition-all duration-500" style={{ width: `${((Math.min(step, 2) + 1) / 3) * 100}%` }} /></div>
          </div>

          {step === 0 && (
            <fieldset>
              <legend className="mb-6 font-[family-name:var(--font-playfair)] text-3xl">Who are we building for?</legend>
              <div className="grid gap-4 md:grid-cols-3">
                {QUOTE_PATHS.map((item) => (
                  <button key={item.id} type="button" aria-pressed={pathId === item.id} onClick={() => { setPathId(item.id); setProject(""); setStep(1); }} className={optionClass(pathId === item.id)}>
                    <span className="block font-[family-name:var(--font-playfair)] text-2xl">{item.title}</span>
                    <span className={`mt-3 block text-sm leading-relaxed ${pathId === item.id ? "text-navy/80" : "text-champagne/90"}`}>{item.body}</span>
                    <span className={`mt-5 block text-xs tracking-[0.14em] uppercase ${pathId === item.id ? "text-navy" : "text-gold"}`}>{item.starting}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 1 && path && (
            <fieldset>
              <legend className="mb-6 font-[family-name:var(--font-playfair)] text-3xl">What do you need first?</legend>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {path.projects.map((item) => (
                  <button key={item} type="button" aria-pressed={project === item} onClick={() => { setProject(item); setStep(2); }} className={optionClass(project === item)}>
                    <span className="font-[family-name:var(--font-playfair)] text-xl">{item}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 2 && path && (
            <fieldset>
              <legend className="mb-6 font-[family-name:var(--font-playfair)] text-3xl">When should it land?</legend>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {QUOTE_TIMELINES.map((item) => (
                  <button key={item} type="button" aria-pressed={timeline === item} onClick={() => setTimeline(item)} className={optionClass(timeline === item)}>
                    <span className="font-[family-name:var(--font-playfair)] text-xl">{item}</span>
                  </button>
                ))}
              </div>
              {timeline && (
                <div aria-live="polite" className="mt-8 border border-gold/25 bg-gold/5 p-6">
                  <p className="text-xs tracking-[0.2em] uppercase text-gold font-[family-name:var(--font-montserrat)]">Your brief so far</p>
                  <p className="mt-4 text-lg leading-relaxed text-champagne">{summary}</p>
                  <p className="mt-3 text-sm text-champagne/90">{path.starting} Final quote follows scope and timeline.</p>
                  <a href={contactHref} className="btn btn-primary mt-7">Continue to quote form</a>
                </div>
              )}
            </fieldset>
          )}

          <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
            <button type="button" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))} className="min-h-11 text-xs tracking-[0.18em] uppercase text-champagne underline underline-offset-4 disabled:cursor-not-allowed disabled:opacity-40">Back</button>
            <p className="text-sm text-champagne/80">Prefer the plain form? <a href="/contact" className="text-gold underline underline-offset-4">Open it here.</a></p>
          </div>
        </div>
      </div>
    </section>
  );
}

function JourneyLine() {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 45%"] });
  const scaleX = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  return (
    <section ref={ref} aria-label="From idea to empire journey" className="border-t border-gold/10 px-6 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 text-center">
          <p className="mb-5 text-xs tracking-[0.2em] uppercase text-gold font-[family-name:var(--font-montserrat)]">From Idea To Empire</p>
          <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">One journey. <span className="text-gold italic">No loose ends.</span></h2>
        </div>
        <div className="relative">
          <div aria-hidden="true" className="absolute left-0 right-0 top-[7px] hidden h-px bg-gold/15 md:block" />
          <motion.div aria-hidden="true" className="absolute left-0 right-0 top-[7px] hidden h-px origin-left bg-gold shadow-[0_0_18px_rgba(212,175,55,0.65)] md:block" style={{ scaleX: reduceMotion ? 1 : scaleX }} />
          <ol className="grid gap-10 md:grid-cols-4 md:gap-6">
            {JOURNEY.map((stage, index) => (
              <li key={stage.title} className="relative pl-10 md:pl-0 md:pt-12">
                <span aria-hidden="true" className="absolute left-0 top-0 flex h-4 w-4 rotate-45 border border-gold bg-navy md:left-0"><span className="m-auto h-1.5 w-1.5 bg-gold" /></span>
                <p className="text-xs tracking-[0.2em] uppercase text-gold font-[family-name:var(--font-montserrat)]">0{index + 1}</p>
                <h3 className="mt-3 font-[family-name:var(--font-playfair)] text-3xl">{stage.title}</h3>
                <p className="mt-4 leading-relaxed text-champagne/90">{stage.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}



function TestimonialShelf({ testimonials, loading }: { testimonials: Testimonial[]; loading: boolean }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  function updateEdges() {
    const track = trackRef.current;
    if (!track) return;
    setAtStart(track.scrollLeft <= 4);
    setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 4);
  }

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [testimonials.length, loading]);

  function scrollShelf(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.min(track.clientWidth * 0.85, 460), behavior: reduceMotion ? "auto" : "smooth" });
  }

  const buttonClass = "flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 text-gold transition hover:border-gold hover:bg-gold hover:text-navy disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-gold";

  return (
    <section aria-label="Client testimonials" className="border-t border-gold/10 bg-graphite/30 py-24 md:py-36">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-2xl">
            <p className="mb-5 text-xs tracking-[0.2em] uppercase text-gold font-[family-name:var(--font-montserrat)]">In their words</p>
            <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">Kind words, <span className="text-gold italic">kept on the shelf.</span></h2>
            <p className="mt-6 max-w-[58ch] text-[17px] leading-[1.7] text-champagne">Real notes from clients across books, brand, web, AI media and 3D. Move through the shelf at your own pace.</p>
          </div>
          <div className="flex items-center gap-4">
            {!loading && testimonials.length > 0 && (
              <p className="text-xs tracking-[0.18em] uppercase text-champagne/80 font-[family-name:var(--font-montserrat)]">{testimonials.length} client {testimonials.length === 1 ? "voice" : "voices"}</p>
            )}
            <div className="flex gap-3">
              <button type="button" aria-label="Previous testimonials" disabled={loading || atStart} onClick={() => scrollShelf(-1)} className={buttonClass}><span aria-hidden="true">←</span></button>
              <button type="button" aria-label="Next testimonials" disabled={loading || atEnd} onClick={() => scrollShelf(1)} className={buttonClass}><span aria-hidden="true">→</span></button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mx-auto grid max-w-7xl gap-6 px-6 md:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-4 border border-gold/10 bg-navy/60 p-8">
              <div className="skeleton h-8 w-8 rounded" />
              <div className="skeleton h-4 w-full rounded" />
              <div className="skeleton h-4 w-full rounded" />
              <div className="skeleton h-4 w-3/4 rounded" />
              <div className="skeleton h-3 w-32 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div
          ref={trackRef}
          onScroll={updateEdges}
          tabIndex={0}
          aria-label="Scrollable shelf of client testimonials"
          className="testimonial-shelf flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 pt-2"
        >
          {testimonials.map((t) => (
            <figure
              key={t.id || `${t.clientName}-${t.order}`}
              className="relative flex w-[min(86vw,26rem)] shrink-0 snap-start flex-col overflow-hidden border border-gold/20 bg-navy/70 p-8 shadow-xl shadow-black/20 transition duration-300 hover:-translate-y-1 hover:border-gold/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:p-10"
            >
              <span aria-hidden="true" className="pointer-events-none absolute right-6 top-3 select-none font-[family-name:var(--font-playfair)] text-[7rem] leading-none text-gold/10">&ldquo;</span>
              <div className="relative flex flex-1 flex-col">
                {t.category && <p className="mb-7 text-[11px] tracking-[0.2em] uppercase text-gold font-[family-name:var(--font-montserrat)]">{t.category}</p>}
                <blockquote className="flex-1 font-[family-name:var(--font-playfair)] text-lg italic leading-relaxed text-champagne md:text-xl">{t.quote}</blockquote>
                <figcaption className="mt-9 flex items-center gap-4 border-t border-gold/20 pt-6">
                  {t.photoUrl && (
                    <span className="block h-12 w-12 shrink-0 overflow-hidden rounded-full bg-graphite">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={t.photoUrl} alt="" className="h-full w-full object-cover" />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block break-words text-sm font-medium text-pearl">{t.clientName}</span>
                    {(t.role || t.company) && (
                      <span className="mt-1 block break-words text-[11px] leading-relaxed tracking-[0.14em] uppercase text-taupe font-[family-name:var(--font-montserrat)]">{t.role}{t.role && t.company && " · "}{t.company}</span>
                    )}
                  </span>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}

export default function Home() {
  const { settings } = useSettings();
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [featuredTestimonials, setFeaturedTestimonials] = useState<Testimonial[]>([]);
  const [testimonialsLoading, setTestimonialsLoading] = useState(true);
  const [services, setServices] = useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [workExpanded, setWorkExpanded] = useState(false);
  const [workFilter, setWorkFilter] = useState("All");
  const [proofTab, setProofTab] = useState(0);
  const [proofPaused, setProofPaused] = useState(false);
  const [compare, setCompare] = useState(52);
  const [activeService, setActiveService] = useState(0);
  const workControlsRef = useRef<HTMLDivElement>(null);
  const compareRef = useRef<HTMLDivElement>(null);
  const compareDragging = useRef(false);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const [projects, everyProject] = await Promise.all([getFeaturedProjects(), getAllProjects().catch(() => [])]);
        setFeaturedProjects(projects);
        setAllProjects(everyProject.length ? everyProject : projects);
      } catch (err) {
        console.error("Failed to load featured projects:", err);
      } finally {
        setProjectsLoading(false);
      }
    }
    loadFeatured();
  }, []);

  useEffect(() => {
    async function loadTestimonials() {
      try {
        const testimonials = await getAllTestimonials();
        setFeaturedTestimonials(testimonials);
      } catch (err) {
        console.error("Failed to load testimonials:", err);
      } finally {
        setTestimonialsLoading(false);
      }
    }
    loadTestimonials();
  }, []);

  useEffect(() => {
    async function loadServices() {
      try {
        const data = await getFeaturedServices();
        setServices(data);
      } catch (err) {
        console.error("Failed to load services:", err);
      } finally {
        setServicesLoading(false);
      }
    }
    loadServices();
  }, []);

  const [inquiryForm, setInquiryForm] = useState({ name: "", email: "", company: "", projectType: "", message: "" });
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryError, setInquiryError] = useState("");

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    setInquirySubmitting(true);
    setInquiryError("");
    try {
      await submitInquiry({
        name: inquiryForm.name,
        email: inquiryForm.email,
        message: inquiryForm.message,
        company: inquiryForm.company || undefined,
        projectType: inquiryForm.projectType || undefined,
      });
      setInquirySent(true);
      setInquiryForm({ name: "", email: "", company: "", projectType: "", message: "" });
    } catch (err) {
      console.error("Failed to submit inquiry:", err);
      setInquiryError("Something went wrong. Please email us directly.");
    } finally {
      setInquirySubmitting(false);
    }
  }

  const reveal = useReveal();
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion || proofPaused) return;
    const timer = window.setInterval(() => setProofTab((i) => (i + 1) % 3), 4200);
    return () => window.clearInterval(timer);
  }, [reduceMotion, proofPaused]);

  const workCategories = ["All", ...Array.from(new Set(allProjects.map((project) => project.category).filter(Boolean)))];
  const filteredProjects = workFilter === "All" ? allProjects : allProjects.filter((project) => project.category === workFilter);
  const visibleProjects = workExpanded ? filteredProjects : featuredProjects.slice(0, 6);
  const visibleServices = services.filter((s) => settings.servicesEnabled[s.category] !== false);
  // The CTA tile spans whatever cells remain in the last row so the hairline grid always closes cleanly.
  const ctaTileSpan = `${visibleServices.length % 2 === 0 ? "md:col-span-2" : ""} ${["lg:col-span-3", "lg:col-span-2", ""][visibleServices.length % 3]}`;

  return (
    <main className="min-h-screen bg-navy text-pearl">
      <SiteNav activeLink="home" />

      <section className="relative overflow-hidden px-6 pt-32 pb-16 md:pt-40 md:pb-20">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-24 h-[34rem] w-[34rem] rounded-full bg-gold/10 blur-3xl" />
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <motion.p {...reveal.onMount(0)} className="mb-7 text-xs tracking-[0.25em] uppercase text-gold font-[family-name:var(--font-montserrat)]">Books, Brand, AI Media, Web and 3D</motion.p>
            <h1 className="font-[family-name:var(--font-playfair)] text-[clamp(3rem,6vw,5.6rem)] leading-[1.02] font-normal tracking-tight">
              One studio to{" "}
              <span className="relative block min-h-[2.1em] text-gold italic sm:min-h-[1.05em]">
                <span className="sr-only">publish with confidence, launch products people remember, and build brands that sell.</span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={proofTab} aria-hidden="true" initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -14 }} transition={{ duration: 0.45, ease: "easeOut" }} className="block">
                    {HERO_OUTCOMES[proofTab]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </h1>
            <motion.p {...reveal.onMount(2)} className="mt-8 max-w-[58ch] text-[17px] leading-[1.7] text-champagne md:text-[19px]">
              Millennia Works helps authors, founders and product brands look established from the first impression, with book design, brand identity, websites, AI media and 3D product animation under one roof.
            </motion.p>
            <motion.div {...reveal.onMount(3)} className="mt-10 flex flex-wrap gap-4">
              <a href="/contact" className="btn btn-primary">Request a quote</a>
              <a href="/work" className="btn btn-secondary">See recent work</a>
            </motion.div>
            <ul className="mt-9 space-y-3 text-sm text-champagne/90">
              {["One point of contact from brief to launch", "Book packages from $450 and 3D animation from $695", "Based in Lagos, serving clients across four countries"].map((item) => (
                <li key={item} className="flex gap-3"><span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-navy">✓</span>{item}</li>
              ))}
            </ul>
          </div>
          <motion.div {...reveal.onMount(2)} className="w-full">
            <div className="overflow-hidden rounded-[2rem] border border-gold/25 bg-[#111126] p-5 shadow-2xl shadow-black/40 sm:p-7" onMouseEnter={() => setProofPaused(true)} onMouseLeave={() => setProofPaused(false)} onFocus={() => setProofPaused(true)} onBlur={() => setProofPaused(false)}>
              <div className="flex items-center justify-between gap-4 border-b border-gold/15 pb-5">
                <p className="text-[11px] tracking-[0.25em] uppercase text-gold font-[family-name:var(--font-montserrat)]">Selected work</p>
                <p className="text-[11px] tracking-[0.2em] uppercase text-champagne/70 font-[family-name:var(--font-montserrat)]">From Idea To Empire</p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Proof by discipline" onMouseEnter={() => setProofPaused(true)} onMouseLeave={() => setProofPaused(false)} onFocus={() => setProofPaused(true)} onBlur={() => setProofPaused(false)}>
                {["Books", "3D Motion", "Brand and Web"].map((label, index) => (
                  <button key={label} type="button" role="tab" aria-selected={proofTab === index} onClick={() => setProofTab(index)} className={`min-h-11 rounded-full border px-4 text-[11px] tracking-[0.16em] uppercase transition ${proofTab === index ? "border-gold bg-gold text-navy" : "border-gold/30 text-champagne hover:border-gold hover:text-gold"}`}>{label}</button>
                ))}
              </div>
              <p aria-live="polite" className="mt-4 font-[family-name:var(--font-playfair)] text-xl text-pearl">{["Covers and interiors designed as one shelf ready set.", "Product films that turn features into hero moments.", "Identity and websites speaking one clear language."][proofTab]}</p>
              <div aria-hidden="true" className="mt-3 h-px bg-gold/15"><div className="h-px bg-gold transition-all duration-700" style={{ width: `${((proofTab + 1) / 3) * 100}%` }} /></div>
              <div key={proofTab} className="mt-6 min-h-[24rem] sm:min-h-[27rem]">
                {proofTab === 0 && (
                  <div className="grid grid-cols-3 gap-3 sm:gap-4" aria-label="Book cover design examples">
                    {[
                      { title: "UNSHAKABLE", imageUrl: "https://cdn.millenniaworks.com/portfolio/1797775901913-slide-01.webp", href: "/work/unshakable-book-design" },
                      { title: "Building From Scratch", imageUrl: "https://cdn.millenniaworks.com/portfolio/1797775922192-slide-01.webp", href: "/work/building-from-scratch" },
                      { title: "Gotcha Good", imageUrl: "https://cdn.millenniaworks.com/portfolio/1797775999628-slide-01.webp", href: "/work/gotcha-good-fiction-book-cover-and-interior" },
                    ].map((cover) => (
                      <a key={cover.title} href={cover.href} className="group relative block aspect-[3/4.4] min-w-0 overflow-hidden rounded-lg border border-white/20 bg-graphite shadow-lg shadow-black/30" aria-label={`View ${cover.title} in the Millennia Works portfolio`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={cover.imageUrl} alt={`${cover.title} book cover design by Millennia Works`} loading="eager" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100" />
                      </a>
                    ))}
                  </div>
                )}
                {proofTab === 1 && (
                  <div className="space-y-4">
                    <div className="relative aspect-video overflow-hidden rounded-2xl border border-gold/20 bg-black">
                      {reduceMotion ? (
                        <a href="https://www.youtube.com/watch?v=aYeYJbZlLWo" target="_blank" rel="noreferrer" className="block h-full w-full" aria-label="Watch Baisu shoe 3D product animation on YouTube">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="https://i.ytimg.com/vi/aYeYJbZlLWo/hqdefault.jpg" alt="Baisu shoe in a 3D product animation by Millennia Works" className="h-full w-full object-cover" />
                        </a>
                      ) : (
                        <iframe src="https://www.youtube-nocookie.com/embed/aYeYJbZlLWo?autoplay=1&mute=1&loop=1&playlist=aYeYJbZlLWo&controls=0&modestbranding=1&rel=0&playsinline=1" title="Baisu shoe 3D product animation by Millennia Works" allow="autoplay; encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" className="pointer-events-none absolute inset-0 h-full w-full scale-[1.02]" />
                      )}
                    </div>
                    <a href="https://www.youtube.com/watch?v=1DtLaFb1VfQ" target="_blank" rel="noreferrer" className="group relative block aspect-[16/7] overflow-hidden rounded-2xl border border-gold/20 bg-black" aria-label="Watch Yocan Black Range 3D product animation on YouTube">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="https://i.ytimg.com/vi/1DtLaFb1VfQ/hqdefault.jpg" alt="Yocan Black Range devices in a 3D product animation by Millennia Works" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      <span aria-hidden="true" className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-gold text-sm text-navy">▶</span>
                    </a>
                  </div>
                )}
                {proofTab === 2 && (
                  <div className="space-y-4">
                    <a href="/work" className="block overflow-hidden rounded-2xl border border-gold/20 bg-black" aria-label="View brand and web work by Millennia Works">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/brand/og-fallback.png" alt="Millennia Works brand identity and website design" className="aspect-video w-full object-cover" />
                    </a>
                    <div className="flex items-center justify-between gap-5 rounded-2xl bg-gold p-5 text-navy">
                      <p className="font-[family-name:var(--font-playfair)] text-3xl leading-none">Books, brand, AI, web and 3D.</p>
                      <a href="/work" className="shrink-0 text-xs font-semibold tracking-[0.18em] uppercase underline underline-offset-4">View work</a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
        <div className="relative z-10 mx-auto mt-16 grid max-w-7xl grid-cols-2 gap-6 border-y border-gold/20 py-7 text-center md:grid-cols-4">
          {STUDIO_STATS.map((stat) => (
            <div key={stat.label}><p className="font-[family-name:var(--font-playfair)] text-4xl text-gold">{stat.figure}</p><p className="mt-2 text-[11px] tracking-[0.2em] uppercase text-champagne/90 font-[family-name:var(--font-montserrat)]">{stat.label}</p></div>
          ))}
        </div>
      </section>

      <ProofTicker />

      <section aria-label="Before and after proof" className="border-t border-gold/10 px-6 py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="mb-5 text-xs tracking-[0.2em] uppercase text-gold font-[family-name:var(--font-montserrat)]">See the difference</p>
            <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">Draft in. <span className="text-gold italic">Shelf ready out.</span></h2>
            <p className="mt-7 max-w-[58ch] text-[17px] leading-[1.7] text-champagne">Drag the handle. Editing, cover hierarchy, interior rhythm and launch files are handled as one connected job, not separate handoffs.</p>
            <ul className="mt-8 space-y-3 text-sm text-champagne/90">
              {["Hierarchy a reader feels at a glance", "Shelf contrast that earns the click", "Print and ebook files ready to launch"].map((item) => <li key={item} className="flex gap-3"><span aria-hidden="true" className="text-gold">◆</span>{item}</li>)}
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-[2rem] border border-gold/25 bg-[#111126] shadow-2xl shadow-black/40">
            <div ref={compareRef} role="presentation" className="relative aspect-[4/3] cursor-ew-resize touch-none select-none" onPointerDown={(e)=>{compareDragging.current=true; e.currentTarget.setPointerCapture(e.pointerId); const r=e.currentTarget.getBoundingClientRect(); setCompare(Math.min(92,Math.max(8,((e.clientX-r.left)/r.width)*100)));}} onPointerMove={(e)=>{if(!compareDragging.current) return; const r=e.currentTarget.getBoundingClientRect(); setCompare(Math.min(92,Math.max(8,((e.clientX-r.left)/r.width)*100)));}} onPointerUp={()=>{compareDragging.current=false;}} onPointerCancel={()=>{compareDragging.current=false;}}>
              <div className="absolute inset-0 bg-[#111126] p-4 sm:p-6"><img src="https://cdn.millenniaworks.com/portfolio/1797775901913-slide-01.webp" alt="Finished UNSHAKABLE book cover design" draggable={false} className="mx-auto h-full w-auto max-w-full object-contain" /></div>
              <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - compare}% 0 0)` }}>
                <div className="absolute inset-0 bg-[#e8e0d0] p-8 text-[#2c2c2c] sm:p-12">
                  <p className="text-[11px] tracking-[0.25em] uppercase">Manuscript draft</p>
                  <p className="mt-8 font-[family-name:var(--font-playfair)] text-4xl leading-tight">Chapter One</p>
                  <div className="mt-8 space-y-3" aria-hidden="true">{[92,100,84,96,72,100,88,60].map((w,i)=><div key={i} className="h-2 rounded bg-[#2c2c2c]/25" style={{width:`${w}%`}} />)}</div>
                  <p className="mt-8 max-w-sm text-sm leading-relaxed text-[#2c2c2c]/70">Good words, waiting for structure, contrast and a cover that can sell them.</p>
                </div>
              </div>
              <div aria-hidden="true" className="absolute inset-y-0 w-px bg-gold shadow-[0_0_24px_rgba(212,175,55,0.8)]" style={{ left: `${compare}%` }}><span className="absolute top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold font-bold text-navy">↔</span></div>
              <span className="absolute left-5 top-5 rounded-full bg-navy/85 px-4 py-2 text-[10px] tracking-[0.2em] uppercase text-pearl">Before</span>
              <span className="absolute right-5 top-5 rounded-full bg-gold px-4 py-2 text-[10px] tracking-[0.2em] uppercase text-navy">After</span>
            </div>
            <label className="block border-t border-gold/15 p-5 text-xs tracking-[0.16em] uppercase text-champagne">Compare the transformation
              <input aria-label="Compare manuscript draft with finished book cover" type="range" min="8" max="92" value={compare} onChange={(e)=>setCompare(Number(e.target.value))} className="compare-range mt-4 w-full" />
            </label>
          </div>
        </div>
      </section>

      <section aria-label="Choose your path" className="py-20 md:py-28 px-6 border-t border-gold/10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs tracking-[0.2em] uppercase text-gold mb-5 font-[family-name:var(--font-montserrat)]">Choose your path</p>
            <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">Proof first. <span className="text-gold italic">Then a clear quote.</span></h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: "Authors and publishers", body: "Covers, interiors and workbooks that look ready for the shelf. Book cover and interior formatting packages start at $450.", href: "/publishing-books", label: "Explore publishing" },
              { title: "Founders and brands", body: "Identity, websites and launch visuals with one point of contact, so every customer touchpoint feels like one business.", href: "/services", label: "Explore brand and web" },
              { title: "Product brands", body: "3D animation and renders that make the product the hero. 3D product animation starts at $695.", href: "/3d-motion", label: "Explore 3D and motion" },
            ].map((card, i) => (
              <motion.a key={card.title} href={card.href} {...reveal.props(i)} whileHover={reveal.cardHover()} className="block border border-gold/20 bg-graphite/30 p-8 hover:border-gold/50 transition-colors">
                <h3 className="font-[family-name:var(--font-playfair)] text-3xl mb-4">{card.title}</h3>
                <p className="text-champagne/90 leading-relaxed mb-8">{card.body}</p>
                <span className="text-gold text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)]">{card.label} →</span>
              </motion.a>
            ))}
          </div>
          <p className="text-center text-champagne/90 mt-10">Final quote follows a short brief. <a href="/contact" className="text-gold underline underline-offset-4">Tell us what you are building.</a></p>
        </div>
      </section>

      <QuotePathPicker />

      <section id="positioning" className="py-26 md:py-42 px-6 border-t border-gold/10">
        <motion.div
          {...reveal.props()}
          className="max-w-3xl mx-auto text-center"
        >
          <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-10">
            One team. <span className="text-gold italic">Every discipline.</span>
          </h2>
          <p className="text-champagne/80 text-[17px] md:text-[19px] leading-[1.7] max-w-[65ch] mx-auto">
            Most projects don&apos;t fit neatly into one skill set. A book needs a cover, an interior, and a launch. A brand needs an identity, a website, and content that carries it. Millennia Works brings the specialists for each of those under one roof — so you brief one team, not five freelancers, and everything moves in the same direction.
          </p>
        </motion.div>
      </section>

      <section id="services" className="relative overflow-hidden py-26 md:py-42 px-6 border-t border-gold/10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            {...reveal.props()}
            className="relative text-center mb-16"
          >
            <GhostWord>SERVICES</GhostWord>
            <div className="relative z-10">
              <p className="text-xs tracking-[0.2em] uppercase text-gold mb-6 font-[family-name:var(--font-montserrat)]">What we do</p>
              <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal">
                Every discipline,<br />
                <span className="text-gold italic">one studio.</span>
              </h2>
            </div>
          </motion.div>

          {servicesLoading ? (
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
          ) : services.length === 0 ? (
            <>
<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-gold/10">
              {servicePlaceholders.map((service, i) => (
                <motion.div
                  key={service.tag}
                  {...reveal.props(i)}
                  onMouseEnter={() => setActiveService(i)} onFocus={() => setActiveService(i)} tabIndex={0}
                  className={`santom-card bg-navy p-8 md:p-10 hover:bg-graphite transition-colors group ${activeService === i ? "outline outline-1 outline-gold/70" : ""}`}
                >
                  <ServiceIcon title={service.title} /><p className="text-gold text-xs tracking-widest mb-6 font-[family-name:var(--font-montserrat)]">{service.tag}</p>
                  <h3 className="font-[family-name:var(--font-playfair)] text-2xl mb-4 group-hover:text-gold transition-colors">{service.title}</h3>
                  <p className="text-champagne/80 text-sm leading-relaxed">{service.shortDescription}</p>
                </motion.div>
              ))}
            </div>
            </>
          ) : (
            <>
<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-gold/10">
              {visibleServices.map((service, i) => (
                <motion.a
                  key={service.id}
                  href={`/${service.slug}`}
                  {...reveal.props(i)}
                  onMouseEnter={() => setActiveService(i)} onFocus={() => setActiveService(i)} className={`santom-card bg-navy p-8 md:p-10 hover:bg-graphite transition-colors group cursor-pointer block ${activeService === i ? "outline outline-1 outline-gold/70" : ""}`}
                >
                  <ServiceIcon title={service.title} /><p className="text-gold text-xs tracking-widest mb-6 font-[family-name:var(--font-montserrat)]">{service.tag}</p>
                  <h3 className="font-[family-name:var(--font-playfair)] text-2xl mb-4 group-hover:text-gold transition-colors">{service.title}</h3>
                  <p className="text-champagne/80 text-sm leading-relaxed mb-4">{service.shortDescription}</p>
                  <p className="text-gold text-[10px] tracking-widest uppercase font-[family-name:var(--font-montserrat)] opacity-0 group-hover:opacity-100 transition-opacity">Explore →</p>
                </motion.a>
              ))}
              <motion.a
                href="/services"
                {...reveal.props(visibleServices.length)}
                className={`bg-navy p-8 md:p-10 flex items-center justify-center group cursor-pointer ${ctaTileSpan}`}
              >
                <span className="inline-flex items-center gap-3 border border-gold/30 rounded px-7 py-3.5 text-gold text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] group-hover:bg-gold group-hover:text-navy transition-colors">
                  View all services
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </span>
              </motion.a>
            </div>
            </>
          )}
        </div>
      </section>

      {(projectsLoading || featuredProjects.length > 0) && (
      <section id="work" className="relative overflow-hidden py-26 md:py-42 px-6 border-t border-gold/10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            {...reveal.props()}
            className="relative text-center mb-16"
          >
            <GhostWord>WORK</GhostWord>
            <div className="relative z-10">
              <p className="text-xs tracking-[0.2em] uppercase text-gold mb-6 font-[family-name:var(--font-montserrat)]">Selected work</p>
              <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-6">
                Selected work.
              </h2>
              <p className="text-champagne/80 text-[17px] md:text-[19px] leading-[1.7]">Real projects, delivered end to end.</p>
            </div>
          </motion.div>

          {!projectsLoading && featuredProjects.length > 0 && (
            <div ref={workControlsRef} className="mb-10 scroll-mt-28 text-center">
              {workExpanded && (
                <div className="mb-8 flex flex-wrap justify-center gap-2" aria-label="Filter portfolio">
                  {workCategories.map((category) => (
                    <button key={category} type="button" aria-pressed={workFilter === category} onClick={() => { const top = workControlsRef.current?.getBoundingClientRect().top; setWorkFilter(category); requestAnimationFrame(() => { if (top !== undefined && workControlsRef.current) window.scrollBy({ top: workControlsRef.current.getBoundingClientRect().top - top }); }); }} className={`min-h-11 rounded-full border px-4 text-[11px] tracking-[0.14em] uppercase transition ${workFilter === category ? "border-gold bg-gold text-navy" : "border-gold/30 text-champagne hover:border-gold hover:text-gold"}`}>{category}</button>
                  ))}
                </div>
              )}
              <p aria-live="polite" className="mb-5 text-sm text-champagne/80">{workExpanded ? `Showing ${filteredProjects.length} projects` : `Showing ${visibleProjects.length} featured projects from ${allProjects.length || featuredProjects.length}`}</p>
              <button type="button" onClick={() => { const top = workControlsRef.current?.getBoundingClientRect().top; setWorkExpanded((value) => !value); setWorkFilter("All"); requestAnimationFrame(() => { if (top !== undefined && workControlsRef.current) window.scrollBy({ top: workControlsRef.current.getBoundingClientRect().top - top }); }); }} className="btn btn-secondary" aria-expanded={workExpanded}>
                {workExpanded ? "Show fewer" : "View all work"} →
              </button>
            </div>
          )}
          {projectsLoading ? (
  <div className="grid md:grid-cols-3 gap-6">
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="aspect-[4/3] skeleton rounded" />
    ))}
  </div>
) : (
  <div className="grid md:grid-cols-3 gap-6">
    {visibleProjects.map((p, i) => {
      return (
        <motion.a
          key={p.id}
          href={`/work/${p.slug || slugify(p.title)}`}
          {...reveal.props(i)}
          whileHover={reveal.cardHover()}
          className="santom-card aspect-[4/3] bg-graphite border border-gold/10 relative overflow-hidden hover:border-gold/60 transition-colors duration-[500ms] cursor-pointer group block"
        >
          <motion.div {...reveal.imageSettle()} className="absolute inset-0">
            <ProjectMedia project={p} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-[1.03] transition-[transform,opacity] duration-[500ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:group-hover:scale-100" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/50 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
            <p className="text-xs tracking-[0.2em] uppercase text-gold mb-2 font-[family-name:var(--font-montserrat)]">{p.category}</p>
            <h3 className="font-[family-name:var(--font-playfair)] text-2xl text-pearl mb-1.5 leading-tight">{p.title}</h3>
            {p.description && <p className="text-taupe text-sm leading-relaxed line-clamp-1">{p.description}</p>}
          </div>
        </motion.a>
      );
    })}
  </div>
)}
        </div>
      </section>
      )}

      <section id="why" className="py-26 md:py-42 px-6 border-t border-gold/10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div {...reveal.props()}>
            <p className="text-xs tracking-[0.2em] uppercase text-gold mb-6 font-[family-name:var(--font-montserrat)]">Why one team</p>
            <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-10">
              Why a studio, not a<br />
              <span className="text-gold italic">scatter of freelancers.</span>
            </h2>
            <p className="text-champagne/80 text-[17px] md:text-[19px] leading-[1.7] max-w-[65ch] mx-auto">
              Hiring separate specialists means managing separate people, timelines, and standards — and hoping they add up to something coherent. With Millennia Works, the specialists already work together. The person designing your cover talks to the person formatting your interior. The brand designer and the developer share one vision. You get the depth of a full team with the simplicity of a single point of contact.
            </p>
            <ul className="mx-auto mt-12 grid max-w-3xl gap-4 text-left sm:grid-cols-2">
              {["Cover and interior designed as one set", "Brand and website speaking the same language", "Product visuals ready for social and ads", "One brief, one timeline, one point of contact"].map((item) => (
                <li key={item} className="flex gap-3 border border-gold/20 bg-graphite/30 p-5 text-champagne"><span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-bold text-navy">✓</span>{item}</li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      <JourneyLine />

      {/* The Studio credibility strip */}
      <section id="studio" className="relative overflow-hidden py-26 md:py-42 px-6 border-t border-gold/10">
        <div className="relative max-w-6xl mx-auto">
          <GhostWord>STUDIO</GhostWord>
          <motion.p {...reveal.props()} className="relative z-10 text-xs tracking-[0.2em] uppercase text-gold mb-16 text-center font-[family-name:var(--font-montserrat)]">The studio</motion.p>
          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-14 md:gap-x-0 md:gap-y-0 md:divide-x md:divide-gold/15">
            {STUDIO_STATS.map((s, i) => (
              <motion.div key={s.label} {...reveal.props(i)} className="text-center px-4 md:px-8">
                <p className="font-[family-name:var(--font-playfair)] text-6xl md:text-7xl text-gold leading-none mb-5">{s.figure}</p>
                <p className="text-[11px] md:text-xs tracking-[0.2em] uppercase text-taupe font-[family-name:var(--font-montserrat)]">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="py-26 md:py-42 px-6 border-t border-gold/10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div {...reveal.props()}>
            <p className="text-xs tracking-[0.2em] uppercase text-gold mb-6 font-[family-name:var(--font-montserrat)]">{settings.aboutEyebrow}</p>
            <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-10">
              {settings.aboutTitle}
            </h2>
            <p className="text-champagne/80 text-[17px] md:text-[19px] leading-[1.7] mb-10 max-w-[65ch] mx-auto">
              {settings.aboutBody}
            </p>
            <a href="/contact" className="link-underline inline-block text-gold text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] hover:text-pearl transition-colors">Request a quote →</a>
          </motion.div>
        </div>
      </section>

      {(testimonialsLoading || featuredTestimonials.length > 0) && (
        <TestimonialShelf testimonials={featuredTestimonials} loading={testimonialsLoading} />
      )}

      <section id="contact" className="py-26 md:py-42 px-6 border-t border-gold/10">
        <motion.div
          {...reveal.props()}
          className="max-w-2xl mx-auto"
        >
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.2em] uppercase text-gold mb-6 font-[family-name:var(--font-montserrat)]">Let&apos;s build</p>
            <h2 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-10">
              {settings.contactCtaHeadline}
            </h2>
            <p className="text-champagne/80 text-[17px] md:text-[19px] leading-[1.7] max-w-[65ch] mx-auto">
              {settings.contactCtaSubhead} {settings.responseTimePromise}
            </p>
          </div>

          <AnimatePresence mode="wait">
          {inquirySent ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="border border-gold/30 bg-gold/5 p-10 md:p-14 text-center"
            >
              <motion.div
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ delay: 0.15, duration: 0.5 }}
                className="w-12 h-px bg-gold/60 mx-auto mb-6"
              />
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.5 }}
                className="font-[family-name:var(--font-playfair)] text-3xl text-pearl mb-3"
              >Thank you.</motion.p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="text-champagne/70 text-base mb-8"
              >Got it — {settings.responseTimePromise.toLowerCase()}</motion.p>
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55, duration: 0.4 }}
                onClick={() => setInquirySent(false)}
                className="text-gold text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] border-b border-gold pb-1 hover:text-pearl hover:border-pearl transition-colors"
              >Send another</motion.button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleInquirySubmit}
              className="border border-gold/20 p-6 md:p-8 space-y-5"
            >
              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-taupe mb-2 font-[family-name:var(--font-montserrat)]">Name *</label>
                  <input type="text" required value={inquiryForm.name} onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })} className="field w-full bg-transparent border border-gold/30 text-pearl px-4 py-3" />
                </div>

                <div>
                  <label className="block text-xs tracking-widest uppercase text-taupe mb-2 font-[family-name:var(--font-montserrat)]">Email *</label>
                  <input type="email" required value={inquiryForm.email} onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })} className="field w-full bg-transparent border border-gold/30 text-pearl px-4 py-3" />
                </div>

                <div>
                  <label className="block text-xs tracking-widest uppercase text-taupe mb-2 font-[family-name:var(--font-montserrat)]">Company</label>
                  <input type="text" value={inquiryForm.company} onChange={(e) => setInquiryForm({ ...inquiryForm, company: e.target.value })} className="field w-full bg-transparent border border-gold/30 text-pearl px-4 py-3" />
                </div>

                <div>
                  <label className="block text-xs tracking-widest uppercase text-taupe mb-2 font-[family-name:var(--font-montserrat)]">Project type</label>
                  <Select
                    value={inquiryForm.projectType}
                    onChange={(v) => setInquiryForm({ ...inquiryForm, projectType: v })}
                    options={PROJECT_CATEGORIES.map((c) => ({ value: c, label: c }))}
                    placeholder="Select one..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs tracking-widest uppercase text-taupe mb-2 font-[family-name:var(--font-montserrat)]">Message *</label>
                <textarea required rows={5} value={inquiryForm.message} onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })} className="field w-full bg-transparent border border-gold/30 text-pearl px-4 py-3 resize-none" placeholder="Tell us about what you're building..." />
              </div>

              {inquiryError && (
                <p className="border border-red-400/30 bg-red-400/10 text-red-400 text-sm px-4 py-3">{inquiryError}</p>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                <button type="submit" disabled={inquirySubmitting} className="btn btn-primary">
                  {inquirySubmitting ? "Sending..." : settings.contactCtaButtonLabel}
                </button>
                <a href={`mailto:${settings.contactEmail}`} className="text-taupe text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] hover:text-gold transition-colors">or email {settings.contactEmail}</a>
              </div>
            </motion.form>
          )}
          </AnimatePresence>

          {(settings.whatsappNumber || settings.bookingLink) && !inquirySent && (
            <div className="flex justify-center gap-3 flex-wrap mt-6">
              {settings.whatsappNumber && (
                <a href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer" className="border border-gold/30 text-gold text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] px-5 py-2.5 rounded hover:bg-gold/10 transition-colors">WhatsApp →</a>
              )}
              {settings.bookingLink && (
                <a href={settings.bookingLink} target="_blank" rel="noopener noreferrer" className="border border-gold/30 text-gold text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] px-5 py-2.5 rounded hover:bg-gold/10 transition-colors">Book a call →</a>
              )}
            </div>
          )}
        </motion.div>
      </section>

      <SiteFooter />
    </main>
  );
}