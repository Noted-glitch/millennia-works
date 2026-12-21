import type { Testimonial } from "@/lib/types";

// Honest service labels derived only from the words in each testimonial
// and the role stored with it. Generic praise keeps a neutral label.
const RULES: Array<{ label: string; words: string[] }> = [
  { label: "Writing and Screenwriting", words: ["screenplay", "screenwriting", "script", "film script"] },
  { label: "3D and Motion", words: ["3d", "animation", "animated", "render", "product film", "motion"] },
  { label: "AI Content and Media", words: ["ai ", "artificial intelligence", "ai generated", "ai media"] },
  { label: "Web and App Development", words: ["website", "web site", "web app", "mobile app", "app development", "fintech platform", "platform"] },
  { label: "Brand and Creative", words: ["brand", "logo", "identity", "branding"] },
  { label: "Digital Marketing", words: ["marketing", "social media", "advertising", "campaign", "seo"] },
  { label: "Publishing and Books", words: ["book", "author", "publish", "manuscript", "cover", "editing", "editor", "proofread", "novel", "memoir", "workbook", "formatting", "kdp", "chapter"] },
];

export function honestTestimonialLabel(testimonial: Testimonial): string {
  const text = ` ${testimonial.quote} ${testimonial.role} ${testimonial.company} `.toLowerCase();
  for (const rule of RULES) {
    if (rule.words.some((word) => text.includes(word))) return rule.label;
  }
  return "Client Voice";
}
