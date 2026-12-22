"use client";

import { useEffect, useState } from "react";
import { submitInquiry } from "@/lib/inquiries";
import { useSettings } from "@/lib/settings-context";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";

const SERVICES = [
  "Publishing and Books",
  "Brand and Creative",
  "Web and Apps",
  "AI Media",
  "3D and Motion",
  "Digital Marketing",
  "Apps and Games",
  "Something else",
];

export function ContactContent() {
  const { settings } = useSettings();
  const [form, setForm] = useState({
    name: "",
    email: "",
    service: "",
    summary: "",
    targetDate: "",
    budget: "",
  });
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const service = params.get("service") || "";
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

  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await submitInquiry({
        name: form.name,
        email: form.email,
        projectType: form.service || undefined,
        message: [
          form.summary,
          form.targetDate ? `Target date: ${form.targetDate}` : "",
          form.budget ? `Budget range: ${form.budget}` : "",
        ].filter(Boolean).join("\n\n"),
      });
      setSent(true);
      setForm({ name: "", email: "", service: "", summary: "", targetDate: "", budget: "" });
    } catch (err) {
      console.error("Failed to submit inquiry:", err);
      setError("Something went wrong. Please email us directly.");
    } finally {
      setSubmitting(false);
    }
  }

  const fieldClass = "field w-full bg-transparent border border-gold/30 text-pearl px-4 py-3";
  const labelClass = "block text-xs tracking-widest uppercase text-champagne/90 mb-2 font-[family-name:var(--font-montserrat)]";

  return (
    <main className="min-h-screen bg-navy text-pearl">
      <SiteNav activeLink="contact" />
      <section className="pt-40 md:pt-52 pb-24 md:pb-32 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs tracking-[0.2em] uppercase text-gold mb-6 font-[family-name:var(--font-montserrat)]">Request a quote</p>
            <h1 className="font-[family-name:var(--font-playfair)] text-display font-normal mb-8">
              Tell us what you are <span className="text-gold italic">building.</span>
            </h1>
            <p className="text-champagne/90 text-lg leading-relaxed">
              Share the brief in plain words. Book cover and interior formatting packages start at $450. 3D product animation starts at $695. Final quote follows scope and timeline.
            </p>
          </div>

          {sent ? (
            <div className="border border-gold/30 bg-gold/5 p-10 md:p-14 text-center">
              <p className="font-[family-name:var(--font-playfair)] text-3xl mb-4">Thank you.</p>
              <p className="text-champagne/90 mb-8">Your brief is in. We will reply with next steps and any questions we need for a clear quote.</p>
              <button onClick={() => setSent(false)} className="text-gold text-xs tracking-widest uppercase font-[family-name:var(--font-montserrat)] border-b border-gold pb-1">
                Send another brief
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="border border-gold/20 p-6 md:p-8 space-y-5">
              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name" className={labelClass}>Name</label>
                  <input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={fieldClass} autoComplete="name" />
                </div>
                <div>
                  <label htmlFor="email" className={labelClass}>Email</label>
                  <input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={fieldClass} autoComplete="email" />
                </div>
                <div>
                  <label htmlFor="service" className={labelClass}>Service needed</label>
                  <select id="service" required value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} className={`${fieldClass} [&>option]:bg-navy`}>
                    <option value="">Select one</option>
                    {SERVICES.map((service) => <option key={service} value={service}>{service}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="targetDate" className={labelClass}>Target date</label>
                  <input id="targetDate" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} className={fieldClass} placeholder="Month and year is fine" />
                </div>
              </div>
              <div>
                <label htmlFor="budget" className={labelClass}>Budget range</label>
                <input id="budget" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className={fieldClass} placeholder="Optional" />
              </div>
              <div>
                <label htmlFor="summary" className={labelClass}>Project summary</label>
                <textarea id="summary" required rows={6} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className={`${fieldClass} resize-none`} placeholder="What are you making, who is it for, and what does success look like?" />
              </div>
              {error && <p className="border border-red-400/30 bg-red-400/10 text-red-300 text-sm px-4 py-3">{error}</p>}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? "Sending" : "Request a quote"}
                </button>
                <a href={`mailto:${settings.contactEmail || "david@millenniaworks.com"}`} className="text-champagne/90 text-sm hover:text-gold">
                  Prefer email. Write to {settings.contactEmail || "david@millenniaworks.com"}.
                </a>
              </div>
            </form>
          )}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
