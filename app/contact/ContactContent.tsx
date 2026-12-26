"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { submitInquiry } from "@/lib/inquiries";
import { getAllProjects } from "@/lib/portfolio";
import { getAllTestimonials } from "@/lib/testimonials";
import { useSettings } from "@/lib/settings-context";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ProjectMedia } from "@/components/ProjectMedia";
import type { Project, Testimonial } from "@/lib/types";

// Canonical service names match the footer and the service pages.
// Older quote links used two shorter names, so those values are mapped
// here and preselection keeps working from every existing link.
const SERVICES = [
  "Publishing and Books",
  "Brand and Creative",
  "Web and App Development",
  "AI Content and Media",
  "3D and Motion",
  "Digital Marketing",
  "Apps and Games",
  "Something else",
];

const SERVICE_ALIASES: Record<string, string> = {
  "Web and Apps": "Web and App Development",
  "AI Media": "AI Content and Media",
};

const BUDGET_RANGES = [
  "Not sure yet",
  "Under USD 450",
  "USD 450 to USD 950",
  "USD 950 to USD 2,000",
  "USD 2,000 to USD 5,000",
  "USD 5,000 or more",
];

const SERVICE_PROMPTS: Record<
  string,
  { summary: string; detailsLabel: string; details: string }
> = {
  "Publishing and Books": {
    summary:
      "Tell us about the book, who it is for, and where you are in the process. Genre, word count and your publishing goal all help.",
    detailsLabel: "Book details",
    details: "Genre, word count, trim size if known, and formats you need",
  },
  "3D and Motion": {
    summary:
      "Tell us about the product, where the film will run, and what a viewer should feel or do after watching.",
    detailsLabel: "Film details",
    details: "Product type, film length, sizes you need, and where it will run",
  },
  "Brand and Creative": {
    summary:
      "Tell us about the business, who it serves, and what the brand needs to help you win.",
    detailsLabel: "Brand details",
    details: "What exists today, and what pieces you need first",
  },
  "Web and App Development": {
    summary:
      "Tell us what the site or app must do, who will use it, and what success looks like in the first version.",
    detailsLabel: "Build details",
    details: "Pages or screens, key features, and anything already designed",
  },
  "AI Content and Media": {
    summary:
      "Tell us what content you need, how often, and where it will be published.",
    detailsLabel: "Content details",
    details: "Formats, volume, and examples of the look you like",
  },
  "Digital Marketing": {
    summary:
      "Tell us what you sell, who buys it, and what result you want the marketing to produce.",
    detailsLabel: "Campaign details",
    details: "Channels you use today, and what has worked so far",
  },
  "Apps and Games": {
    summary:
      "Tell us the idea in plain words, who it is for, and what the first playable or usable version must include.",
    detailsLabel: "Product details",
    details: "Platforms, core features, and any art or design already done",
  },
  "Something else": {
    summary:
      "Tell us what you are making, who it is for, and what success looks like.",
    detailsLabel: "Helpful details",
    details: "Anything that helps us quote clearly",
  },
};

const DEFAULT_PROMPT = {
  summary: "What are you making, who is it for, and what does success look like?",
  detailsLabel: "Helpful details",
  details: "Anything that helps us quote clearly",
};

// Client proof first, in the same spirit as the work page. Concept
// samples never stand in for client work on this page.
const PROOF_PRIORITY = [
  "unshakable",
  "building from scratch",
  "gotcha good",
  "elani",
  "rbf",
];

function isConceptProject(project: Project) {
  const text =
    `${project.id} ${project.slug || ""} ${project.title} ${project.client || ""}`.toLowerCase();
  return text.includes("concept");
}

function pickProof(projects: Project[]) {
  const clientWork = projects.filter(
    (project) =>
      !isConceptProject(project) && (project.imageUrl || project.videoUrl),
  );
  const picked: Project[] = [];
  for (const needle of PROOF_PRIORITY) {
    const match = clientWork.find(
      (project) =>
        project.title.toLowerCase().includes(needle) &&
        !picked.includes(project),
    );
    if (match) picked.push(match);
    if (picked.length === 4) break;
  }
  for (const project of clientWork) {
    if (picked.length === 4) break;
    if (!picked.includes(project)) picked.push(project);
  }
  return picked;
}

export function ContactContent() {
  const { settings } = useSettings();
  const [form, setForm] = useState({
    name: "",
    email: "",
    service: "",
    summary: "",
    details: "",
    targetDate: "",
    budget: "",
    budgetNote: "",
  });
  const [projects, setProjects] = useState<Project[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rawService = params.get("service") || "";
    const service = SERVICE_ALIASES[rawService] || rawService;
    const summary = params.get("summary") || "";
    const targetDate = params.get("targetDate") || "";
    if (service || summary || targetDate) {
      setForm((current) => ({
        ...current,
        service: SERVICES.includes(service) ? service : current.service,
        summary: summary || current.summary,
        targetDate: targetDate || current.targetDate,
      }));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getAllProjects().catch(() => [] as Project[]),
      getAllTestimonials().catch(() => [] as Testimonial[]),
    ]).then(([allProjects, voices]) => {
      if (cancelled) return;
      setProjects(pickProof(allProjects));
      setTestimonials(voices.slice(0, 3));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const prompt = useMemo(
    () => SERVICE_PROMPTS[form.service] || DEFAULT_PROMPT,
    [form.service],
  );
  const contactEmail = settings.contactEmail || "david@millenniaworks.com";
  const replyPromise =
    settings.responseTimePromise || "We respond within 24 hours.";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const inquiryId = await submitInquiry({
        name: form.name,
        email: form.email,
        projectType: form.service || undefined,
        message: [
          form.summary,
          form.details ? `${prompt.detailsLabel}: ${form.details}` : "",
          form.targetDate ? `Target date: ${form.targetDate}` : "",
          form.budget ? `Budget range: ${form.budget}` : "",
          form.budgetNote ? `Budget note: ${form.budgetNote}` : "",
        ]
          .filter(Boolean)
          .join("\n\n"),
      });
      // Alert David about the new enquiry. The enquiry is already saved,
      // so an alert problem must never tell the visitor the brief failed.
      try {
        await fetch("/api/inquiries/notify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ inquiryId }),
        });
      } catch {
        // The saved enquiry still stands. Nothing more to do here.
      }
      setSent(true);
      setForm({
        name: "",
        email: "",
        service: "",
        summary: "",
        details: "",
        targetDate: "",
        budget: "",
        budgetNote: "",
      });
    } catch (err) {
      console.error("Failed to submit inquiry:", err);
      setError(
        "Something went wrong while sending. Please email us directly and we will pick it up from there.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const fieldClass =
    "field w-full border border-gold/40 bg-white/[0.04] px-4 py-3 text-pearl placeholder:text-champagne/70 focus:border-gold";
  const labelClass =
    "mb-2 block text-xs uppercase tracking-widest text-champagne font-[family-name:var(--font-montserrat)]";
  const requiredMark = (
    <span aria-hidden="true" className="text-gold">
      {" *"}
    </span>
  );
  const optionalMark = (
    <span className="normal-case tracking-normal text-champagne/80">
      {" (optional)"}
    </span>
  );

  return (
    <main className="min-h-screen bg-navy text-pearl">
      <SiteNav activeLink="contact" />
      <section className="px-6 pb-20 pt-36 md:pb-24 md:pt-44">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 max-w-3xl">
            <p className="mb-6 text-xs uppercase tracking-[0.2em] text-gold font-[family-name:var(--font-montserrat)]">
              Request a quote
            </p>
            <h1 className="mb-6 font-[family-name:var(--font-playfair)] text-display font-normal">
              Tell us what you are{" "}
              <span className="italic text-gold">building.</span>
            </h1>
            <p className="text-lg leading-relaxed text-champagne">
              Share the brief in plain words. David Gbadebo, the founder,
              reads every brief and replies himself with scope, price and
              timeline. There is no obligation, and no payment is asked for
              at this stage.
            </p>
          </div>

          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {sent ? (
                <div className="border border-gold/30 bg-gold/5 p-10 text-center md:p-14">
                  <p className="mb-4 font-[family-name:var(--font-playfair)] text-3xl">
                    Thank you.
                  </p>
                  <p className="mx-auto mb-8 max-w-[52ch] leading-relaxed text-champagne">
                    Your brief is in. {replyPromise} David will reply with
                    next steps and any questions needed for a clear quote
                    covering scope, price and timeline.
                  </p>
                  <button
                    onClick={() => setSent(false)}
                    className="border-b border-gold pb-1 text-xs uppercase tracking-widest text-gold font-[family-name:var(--font-montserrat)]"
                  >
                    Send another brief
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={onSubmit}
                  className="space-y-5 border border-gold/25 p-6 md:p-8"
                >
                  <p className="text-sm text-champagne/90">
                    Fields marked with a gold star are required. Everything
                    else simply helps us quote more accurately.
                  </p>
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label htmlFor="name" className={labelClass}>
                        Name{requiredMark}
                      </label>
                      <input
                        id="name"
                        required
                        aria-required="true"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        className={fieldClass}
                        autoComplete="name"
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className={labelClass}>
                        Email{requiredMark}
                      </label>
                      <input
                        id="email"
                        type="email"
                        required
                        aria-required="true"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        className={fieldClass}
                        autoComplete="email"
                        placeholder="you@example.com"
                      />
                    </div>
                    <div>
                      <label htmlFor="service" className={labelClass}>
                        Service needed{requiredMark}
                      </label>
                      <select
                        id="service"
                        required
                        aria-required="true"
                        value={form.service}
                        onChange={(e) =>
                          setForm({ ...form, service: e.target.value })
                        }
                        className={`${fieldClass} [&>option]:bg-navy`}
                      >
                        <option value="">Select one</option>
                        {SERVICES.map((service) => (
                          <option key={service} value={service}>
                            {service}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="targetDate" className={labelClass}>
                        Target date{optionalMark}
                      </label>
                      <input
                        id="targetDate"
                        value={form.targetDate}
                        onChange={(e) =>
                          setForm({ ...form, targetDate: e.target.value })
                        }
                        className={fieldClass}
                        placeholder="Month and year is fine"
                      />
                    </div>
                    <div>
                      <label htmlFor="budget" className={labelClass}>
                        Budget range in USD{optionalMark}
                      </label>
                      <select
                        id="budget"
                        value={form.budget}
                        onChange={(e) =>
                          setForm({ ...form, budget: e.target.value })
                        }
                        className={`${fieldClass} [&>option]:bg-navy`}
                      >
                        <option value="">Select a range if you wish</option>
                        {BUDGET_RANGES.map((range) => (
                          <option key={range} value={range}>
                            {range}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="budgetNote" className={labelClass}>
                        Budget note{optionalMark}
                      </label>
                      <input
                        id="budgetNote"
                        value={form.budgetNote}
                        onChange={(e) =>
                          setForm({ ...form, budgetNote: e.target.value })
                        }
                        className={fieldClass}
                        placeholder="Anything we should know about the budget"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="details" className={labelClass}>
                      {prompt.detailsLabel}
                      {optionalMark}
                    </label>
                    <input
                      id="details"
                      value={form.details}
                      onChange={(e) =>
                        setForm({ ...form, details: e.target.value })
                      }
                      className={fieldClass}
                      placeholder={prompt.details}
                    />
                  </div>
                  <div>
                    <label htmlFor="summary" className={labelClass}>
                      Project summary{requiredMark}
                    </label>
                    <textarea
                      id="summary"
                      required
                      aria-required="true"
                      rows={6}
                      value={form.summary}
                      onChange={(e) =>
                        setForm({ ...form, summary: e.target.value })
                      }
                      className={`${fieldClass} resize-none`}
                      placeholder={prompt.summary}
                    />
                  </div>
                  {error && (
                    <p
                      role="alert"
                      className="border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200"
                    >
                      {error}
                    </p>
                  )}
                  <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn btn-primary"
                    >
                      {submitting ? "Sending" : "Request a quote"}
                    </button>
                    <a
                      href={`mailto:${contactEmail}`}
                      className="text-sm text-champagne underline decoration-gold/50 underline-offset-4 hover:text-gold"
                    >
                      Prefer email. Write to {contactEmail}.
                    </a>
                  </div>
                  <p className="text-sm leading-relaxed text-champagne/90">
                    {replyPromise} Your details are used only to reply to
                    this enquiry and prepare your quote.
                  </p>
                  {(settings.whatsappNumber || settings.bookingLink) && (
                    <div className="flex flex-wrap gap-3 pt-1">
                      {settings.whatsappNumber && (
                        <a
                          href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border border-gold/40 px-5 py-2.5 text-xs uppercase tracking-widest text-gold font-[family-name:var(--font-montserrat)] hover:bg-gold/10"
                        >
                          WhatsApp
                        </a>
                      )}
                      {settings.bookingLink && (
                        <a
                          href={settings.bookingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border border-gold/40 px-5 py-2.5 text-xs uppercase tracking-widest text-gold font-[family-name:var(--font-montserrat)] hover:bg-gold/10"
                        >
                          Book a call
                        </a>
                      )}
                    </div>
                  )}
                </form>
              )}
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <div className="border border-gold/25 p-6">
                <h2 className="mb-5 font-[family-name:var(--font-playfair)] text-2xl font-normal">
                  What happens next
                </h2>
                <ol className="space-y-4 leading-relaxed text-champagne">
                  <li>
                    <span className="text-gold">1.</span> David reads your
                    brief and replies himself. {replyPromise}
                  </li>
                  <li>
                    <span className="text-gold">2.</span> You receive a clear
                    quote covering scope, price and timeline, with any
                    questions answered plainly.
                  </li>
                  <li>
                    <span className="text-gold">3.</span> Work begins only
                    when you approve the quote. Asking costs nothing and
                    commits you to nothing.
                  </li>
                </ol>
                <p className="mt-5 border-t border-gold/15 pt-4 text-sm leading-relaxed text-champagne/90">
                  Based in Lagos, Nigeria. Working with clients in the
                  United States, the United Kingdom, Canada and Australia.
                </p>
              </div>

              <div className="border border-gold/25 p-6">
                <h2 className="mb-5 font-[family-name:var(--font-playfair)] text-2xl font-normal">
                  Plain starting points
                </h2>
                <div className="space-y-5 leading-relaxed text-champagne">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-gold font-[family-name:var(--font-montserrat)]">
                      Books from USD 450
                    </p>
                    <p className="mt-2">
                      Fuller book packages start at USD 450, covering the
                      agreed cover, interior and production scope in your
                      brief. Single stages such as proofreading, editing or
                      formatting are quoted by word count, page count and
                      timeline.
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-gold font-[family-name:var(--font-montserrat)]">
                      3D from USD 695
                    </p>
                    <p className="mt-2">
                      3D product animation starts at USD 695, with renders
                      and cuts for social, ads and launch pages. Scope and
                      delivery date are agreed in the quote before work
                      begins.
                    </p>
                  </div>
                  <p className="text-sm text-champagne/90">
                    Every other service is quoted by scope. All prices on
                    this page are in USD.
                  </p>
                </div>
              </div>
            </aside>
          </div>

          {projects.length > 0 && (
            <div className="mt-16">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="mb-3 text-xs uppercase tracking-[0.2em] text-gold font-[family-name:var(--font-montserrat)]">
                    Recent client work
                  </p>
                  <h2 className="font-[family-name:var(--font-playfair)] text-4xl font-normal">
                    Proof before{" "}
                    <span className="italic text-gold">you ask.</span>
                  </h2>
                </div>
                <Link
                  href="/work"
                  className="text-xs uppercase tracking-widest text-gold underline decoration-gold/50 underline-offset-4 font-[family-name:var(--font-montserrat)] hover:text-pearl"
                >
                  See all work
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {projects.map((project) => (
                  <Link
                    key={project.id || project.slug}
                    href={`/work/${project.slug}`}
                    className="group border border-gold/15 bg-graphite/30 p-4"
                  >
                    <div className="flex aspect-[4/5] items-center justify-center overflow-hidden bg-navy">
                      <ProjectMedia
                        project={project}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <p className="mt-4 font-[family-name:var(--font-playfair)] text-xl leading-snug group-hover:text-gold">
                      {project.title}
                    </p>
                    <p className="mt-1 text-sm text-champagne/90">
                      {[project.client, project.year]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {testimonials.length > 0 && (
            <div className="mt-16">
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-gold font-[family-name:var(--font-montserrat)]">
                Client voices
              </p>
              <h2 className="mb-8 font-[family-name:var(--font-playfair)] text-4xl font-normal">
                Kind words,{" "}
                <span className="italic text-gold">kept on the shelf.</span>
              </h2>
              <div className="grid gap-6 md:grid-cols-3">
                {testimonials.map((testimonial) => (
                  <figure
                    key={testimonial.id || testimonial.clientName}
                    className="border border-gold/15 bg-graphite/30 p-7"
                  >
                    <p className="mb-5 text-[11px] uppercase tracking-[0.18em] text-gold font-[family-name:var(--font-montserrat)]">
                      {testimonial.category}
                    </p>
                    <blockquote className="leading-[1.7] text-champagne">
                      &ldquo;{testimonial.quote}&rdquo;
                    </blockquote>
                    <figcaption className="mt-6 text-sm text-pearl">
                      {testimonial.clientName}
                      {(testimonial.role || testimonial.company) && (
                        <span className="block text-champagne/80">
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
          )}
        </div>
      </section>
      <SiteFooter compactCta hideCta />
    </main>
  );
}
