import type { Testimonial } from "@/lib/types";

// Honest service labels derived only from the words in each testimonial
// and the role stored with it. Generic praise keeps a neutral label.
//
// Order matters. Explicit screenplay or screenwriting words win first,
// because they name that service directly. Clear book publishing evidence
// comes next, so a generic word such as script inside a manuscript or
// formatting quote cannot pull a publishing testimonial into screenwriting.
const EXPLICIT_SCREENWRITING = ["screenplay", "screenwriting", "film script"];

const PUBLISHING_WORDS = [
  "manuscript",
  "formatting",
  "publishing",
  "publish",
  "author",
  "book",
  "cover",
  "editing",
  "editor",
  "proofreading",
  "proofread",
  "novel",
  "memoir",
  "workbook",
  "chapter",
  "kdp",
];

const RULES: Array<{ label: string; words: string[] }> = [
  { label: "3D and Motion", words: ["3d", "animation", "animated", "render", "product film", "motion"] },
  { label: "AI Content and Media", words: ["ai ", "artificial intelligence", "ai generated", "ai media"] },
  { label: "Web and App Development", words: ["website", "web site", "web app", "mobile app", "app development", "fintech platform", "platform"] },
  { label: "Brand and Creative", words: ["brand", "logo", "identity", "branding"] },
  { label: "Digital Marketing", words: ["marketing", "social media", "advertising", "campaign", "seo"] },
  // Generic script wording only counts once clearer evidence has had
  // its chance, so it never overrides book publishing proof.
  { label: "Writing and Screenwriting", words: ["script"] },
];

export function honestTestimonialLabel(testimonial: Testimonial): string {
  const text = ` ${testimonial.quote} ${testimonial.role} ${testimonial.company} `.toLowerCase();
  if (EXPLICIT_SCREENWRITING.some((word) => text.includes(word))) {
    return "Writing and Screenwriting";
  }
  if (PUBLISHING_WORDS.some((word) => text.includes(word))) {
    return "Publishing and Books";
  }
  for (const rule of RULES) {
    if (rule.words.some((word) => text.includes(word))) return rule.label;
  }
  return "Client Voice";
}
